import type { CapstoneCase, JSONValue } from '../data/courses/types';

export type CapstoneRunMode = 'javascript' | 'typescript';
export type CapstoneTestResult = { label: string; passed: boolean; actual?: string; error?: string };

const MAX_SOURCE_LENGTH = 64_000;
const WORKER_TIMEOUT_MS = 2_500;
const FRAME_TIMEOUT_MS = 6_000;
const MAX_RESULT_LENGTH = 24_000;
export const CAPSTONE_FRAME_SANDBOX = 'allow-scripts';

// A unique opaque origin prevents the sandbox from accessing the app's
// documents, cookies or storage. No external resource or network connection
// is allowed. The isolated worker inherits this policy from its blob creator.
// unsafe-eval applies ONLY inside this opaque iframe/worker; never to Meta.
const SANDBOX_CSP = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; child-src blob:; connect-src 'none'; img-src 'none'; media-src 'none'; font-src 'none'; style-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";

export function compareCapstoneValues(actual: unknown, expected: unknown): boolean {
  if (actual === null || expected === null) return actual === null && expected === null;
  if (typeof actual !== typeof expected) return false;
  if (typeof actual === 'number' && typeof expected === 'number') {
    return Number.isFinite(actual) && Number.isFinite(expected) && actual === expected;
  }
  if (typeof actual === 'string' || typeof actual === 'boolean') return actual === expected;
  if (typeof actual !== 'object' || typeof expected !== 'object') return false;
  if (Array.isArray(actual) || Array.isArray(expected)) {
    return Array.isArray(actual) && Array.isArray(expected) && actual.length === expected.length
      && Array.from({ length: actual.length }, (_, index) => index)
        .every(index => compareCapstoneValues(actual[index], expected[index]));
  }
  const plainObject = (value: object) => {
    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  };
  if (!plainObject(actual) || !plainObject(expected)) return false;
  const a = actual as Record<string, unknown>;
  const b = expected as Record<string, unknown>;
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  return aKeys.length === bKeys.length && aKeys.every(key =>
    Object.prototype.hasOwnProperty.call(b, key) && compareCapstoneValues(a[key], b[key]),
  );
}

/** Transpile source to runnable JavaScript without ever executing it here. */
export async function prepareCapstoneSource(source: string, mode: CapstoneRunMode): Promise<{ source?: string; error?: string }> {
  if (!source.trim()) return { error: 'Write your solve function before running the tests.' };
  if (source.length > MAX_SOURCE_LENGTH) return { error: 'Your code is too large for this playground. Keep it under 64,000 characters.' };
  if (mode === 'javascript') return { source };

  try {
    const compiler = await import('typescript');
    // Bundlers may expose this CommonJS compiler via its default namespace.
    const ts = typeof compiler.transpileModule === 'function' ? compiler : compiler.default;
    const parsed = ts.createSourceFile('solution.ts', source, ts.ScriptTarget.ES2020, true, ts.ScriptKind.TS);
    let imports = ts.isExternalModule(parsed);
    const visit = (node: import('typescript').Node) => {
      if (ts.isImportTypeNode(node) || ts.isImportEqualsDeclaration(node)
          || (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword)
          || (ts.isMetaProperty(node) && node.keywordToken === ts.SyntaxKind.ImportKeyword)) {
        imports = true;
      }
      ts.forEachChild(node, visit);
    };
    visit(parsed);
    if (imports) return { error: 'This playground uses one standalone solve function. Imports and exports are not allowed.' };

    const result = ts.transpileModule(source, {
      fileName: 'solution.ts',
      compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
      reportDiagnostics: true,
    });
    const errors = result.diagnostics?.filter(d => d.category === ts.DiagnosticCategory.Error) ?? [];
    if (errors.length) {
      const diagnostic = errors[0];
      const location = diagnostic.file && diagnostic.start !== undefined
        ? diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start)
        : undefined;
      const suffix = location ? ` (line ${location.line + 1}, column ${location.character + 1})` : '';
      return { error: `TypeScript syntax: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ')}${suffix}` };
    }
    return { source: result.outputText };
  } catch {
    return { error: 'The TypeScript compiler could not be loaded. Try running the tests again.' };
  }
}

// This script is a fixed template. No submitted code or test case is inserted
// into HTML. All untrusted input is transferred to the disposable worker via
// structured-cloned postMessage, and its Function constructor lives ONLY here.
const WORKER_SOURCE = String.raw`
(() => {
  const send = self.postMessage.bind(self);
  const NativeFunction = Function;
  const stringify = JSON.stringify.bind(JSON);
  const isArray = Array.isArray.bind(Array);
  const objectKeys = Object.keys.bind(Object);
  const objectPrototype = Object.prototype;
  const getPrototype = Object.getPrototypeOf.bind(Object);
  const createObject = Object.create.bind(Object);
  const setPrototype = Object.setPrototypeOf.bind(Object);
  const finite = Number.isFinite.bind(Number);
  const apply = Reflect.apply.bind(Reflect);

  function errorText(error) {
    try { return String(error && error.message ? error.message : error).slice(0, 500); }
    catch { return 'Unknown error'; }
  }

  function toJSONText(value) {
    const seen = new Set();
    let nodes = 0;
    let chars = 0;
    function copy(item, depth) {
      if (++nodes > 12000 || depth > 45) throw new Error('Return value is too large or deeply nested.');
      if (item === null || typeof item === 'boolean') return item;
      if (typeof item === 'number' && finite(item)) return item;
      if (typeof item === 'string') {
        chars += item.length;
        if (chars > 24000) throw new Error('Return value is too large.');
        return item;
      }
      if (!item || typeof item !== 'object') throw new Error('Return a JSON value (string, number, boolean, null, array or object).');
      if (seen.has(item)) throw new Error('Return a JSON value without circular references.');
      if (!isArray(item) && getPrototype(item) !== objectPrototype && getPrototype(item) !== null) {
        throw new Error('Return a plain JSON value, not a Promise, class instance, Map or Set.');
      }
      if (typeof item.then === 'function') throw new Error('solve must return synchronously, not return a Promise.');
      seen.add(item);
      let result;
      if (isArray(item)) {
        if (item.length > 12000) throw new Error('Return array is too large.');
        result = [];
        for (let i = 0; i < item.length; i++) result[i] = copy(item[i], depth + 1);
        // Prevent learner code from changing serialization via Array.prototype.toJSON.
        setPrototype(result, null);
      } else {
        result = createObject(null);
        for (const key of objectKeys(item)) {
          chars += key.length;
          if (chars > 24000) throw new Error('Return value is too large.');
          result[key] = copy(item[key], depth + 1);
        }
      }
      seen.delete(item);
      return result;
    }
    const actual = stringify(copy(value, 0));
    if (actual.length > 24000) throw new Error('Return value is too large.');
    return actual;
  }

  self.addEventListener('message', event => {
    const request = event.data;
    if (!request || request.kind !== 'run' || typeof request.token !== 'string' || !isArray(request.cases)) return;
    const token = request.token;
    let solveFunction;
    try {
      solveFunction = NativeFunction('"use strict";\n' + request.source + '\n;return typeof solve === "function" ? solve : null;')();
      if (typeof solveFunction !== 'function') throw new Error('Define a function named solve.');
    } catch (error) {
      send({ kind: 'fatal', token, error: errorText(error) });
      return;
    }
    for (let index = 0; index < request.cases.length; index++) {
      const test = request.cases[index];
      try {
        const value = apply(solveFunction, undefined, test.args);
        const actual = toJSONText(value);
        send({ kind: 'result', token, index, actual });
      } catch (error) {
        send({ kind: 'result', token, index, error: errorText(error) });
      }
    }
    send({ kind: 'done', token });
  }, { once: true });
})();
`;

export function buildCapstoneSandboxDocument(): string {
  // Escape '<' in the fixed bootstrap defensively before embedding it in the
  // inline script. Learner text never becomes part of this document.
  const workerText = JSON.stringify(WORKER_SOURCE).replace(/</g, '\\u003c');
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${SANDBOX_CSP}"></head><body><script>
(() => {
  const script = ${workerText};
  let started = false;
  let worker = null;
  let url = null;
  let timer = null;
  function cleanup() {
    if (timer !== null) clearTimeout(timer);
    if (worker !== null) worker.terminate();
    if (url !== null) URL.revokeObjectURL(url);
    worker = null;
    url = null;
    timer = null;
  }
  addEventListener('pagehide', cleanup, { once: true });
  addEventListener('message', event => {
    // Only the embedding Meta page may initiate one run in a fresh frame.
    if (event.source !== parent || started) return;
    const data = event.data;
    if (!data || data.kind !== 'capstone:run' || typeof data.nonce !== 'string'
        || typeof data.source !== 'string' || !Array.isArray(data.cases)) return;
    started = true;
    const nonce = data.nonce;
    const token = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('');
    const emit = (message) => parent.postMessage({ ...message, nonce }, '*');
    try {
      url = URL.createObjectURL(new Blob([script], { type: 'text/javascript' }));
      worker = new Worker(url);
      worker.addEventListener('message', event => {
        const message = event.data;
        if (!message || message.token !== token) return;
        if (message.kind === 'result' && Number.isInteger(message.index)
            && message.index >= 0 && message.index < data.cases.length) {
          emit({ kind: 'capstone:result', index: message.index, actual: message.actual, error: message.error });
        } else if (message.kind === 'done') {
          emit({ kind: 'capstone:done' });
          cleanup();
        } else if (message.kind === 'fatal') {
          emit({ kind: 'capstone:failure', error: message.error });
          cleanup();
        }
      });
      worker.addEventListener('error', event => {
        emit({ kind: 'capstone:failure', error: event.message || 'The isolated worker failed.' });
        cleanup();
      });
      timer = setTimeout(() => {
        emit({ kind: 'capstone:failure', error: 'Code timed out. Check for endless loops or excessive work.' });
        cleanup();
      }, ${WORKER_TIMEOUT_MS});
      worker.postMessage({ kind: 'run', token, source: data.source, cases: data.cases });
    } catch {
      emit({ kind: 'capstone:failure', error: 'This browser could not start the isolated code runner.' });
      cleanup();
    }
  });
})();
</script></body></html>`;
}

function failed(cases: CapstoneCase[], error: string): CapstoneTestResult[] {
  return cases.map(test => ({ label: test.label, passed: false, error }));
}

/**
 * Execute only in a sandboxed, opaque-origin browser worker. Neither this
 * app's window nor the server ever evaluates learner source.
 */
export async function runCapstoneTests(
  source: string, mode: CapstoneRunMode, cases: CapstoneCase[],
): Promise<CapstoneTestResult[]> {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !window.crypto?.getRandomValues) {
    return failed(cases, 'The isolated code runner is available only in the browser.');
  }
  const prepared = await prepareCapstoneSource(source, mode);
  if (prepared.error || prepared.source === undefined) {
    return failed(cases, prepared.error ?? 'The source could not be prepared.');
  }

  const results: (CapstoneTestResult | undefined)[] = cases.map(test =>
    Array.isArray(test.args) && test.expectedValue !== undefined
      ? undefined
      : { label: test.label, passed: false, error: 'This test case is missing its executable input or expected value.' },
  );
  const validCases = cases.flatMap((test, index) =>
    results[index] ? [] : [{ index, args: test.args as JSONValue[] }],
  );
  if (!validCases.length) return results as CapstoneTestResult[];

  return new Promise(resolve => {
    const frame = document.createElement('iframe');
    const nonce = Array.from(window.crypto.getRandomValues(new Uint8Array(16)), value => value.toString(16).padStart(2, '0')).join('');
    frame.setAttribute('sandbox', CAPSTONE_FRAME_SANDBOX);
    frame.setAttribute('aria-hidden', 'true');
    frame.setAttribute('title', 'Isolated code runner');
    frame.referrerPolicy = 'no-referrer';
    frame.tabIndex = -1;
    frame.hidden = true;
    frame.style.display = 'none';
    frame.srcdoc = buildCapstoneSandboxDocument();

    let settled = false;
    let timer = 0;
    let started = false;
    const finish = (error?: string) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.removeEventListener('message', onMessage);
      frame.removeEventListener('load', start);
      frame.remove();
      resolve(cases.map((test, index) => results[index] ?? {
        label: test.label,
        passed: false,
        error: error ?? 'The isolated runner did not return a result for this case.',
      }));
    };
    const start = () => {
      if (started || settled) return;
      started = true;
      if (!frame.contentWindow) return finish('This browser could not start the isolated code runner.');
      frame.contentWindow.postMessage({
        kind: 'capstone:run', nonce, source: prepared.source,
        cases: validCases.map(test => ({ args: test.args })),
      }, '*');
    };
    const onMessage = (event: MessageEvent) => {
      // Sandboxed srcdoc has an opaque origin, reported as the string "null";
      // authenticate the sender window and random per-run nonce too.
      if (event.source !== frame.contentWindow || event.origin !== 'null') return;
      const message = event.data;
      if (!message || message.nonce !== nonce) return;
      if (message.kind === 'capstone:done') return finish();
      if (message.kind === 'capstone:failure') {
        return finish(typeof message.error === 'string' ? message.error.slice(0, 500) : 'The isolated code runner failed.');
      }
      if (message.kind !== 'capstone:result' || !Number.isInteger(message.index)
          || message.index < 0 || message.index >= validCases.length) return;
      const index = validCases[message.index].index;
      if (results[index]) return;
      const test = cases[index];
      if (typeof message.error === 'string') {
        results[index] = { label: test.label, passed: false, error: message.error.slice(0, 500) };
      } else if (typeof message.actual === 'string' && message.actual.length <= MAX_RESULT_LENGTH) {
        try {
          const actual = JSON.parse(message.actual) as JSONValue;
          results[index] = {
            label: test.label,
            passed: compareCapstoneValues(actual, test.expectedValue),
            actual: message.actual,
          };
        } catch {
          results[index] = { label: test.label, passed: false, error: 'The code did not return valid JSON.' };
        }
      } else {
        results[index] = { label: test.label, passed: false, error: 'The code did not return a supported result.' };
      }
    };

    window.addEventListener('message', onMessage);
    frame.addEventListener('load', start, { once: true });
    timer = window.setTimeout(() => finish('The isolated code runner timed out or was blocked by your browser.'), FRAME_TIMEOUT_MS);
    try {
      document.body.appendChild(frame);
    } catch {
      finish('The browser could not create the isolated code runner.');
    }
  });
}
