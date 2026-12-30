import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {
  compareCapstoneValues,
  buildCapstoneSandboxDocument,
  CAPSTONE_FRAME_SANDBOX,
  prepareCapstoneSource,
  runCapstoneTests,
} from '../src/lib/capstoneRunner.ts';

test('JSON results compare by value, ignoring object key order but preserving array order and types', () => {
  assert.equal(compareCapstoneValues({ x: [0, false, null], y: 'a' }, { y: 'a', x: [0, false, null] }), true);
  assert.equal(compareCapstoneValues(null, null), true);
  assert.equal(compareCapstoneValues(false, false), true);
  assert.equal(compareCapstoneValues(0, 0), true);
  assert.equal(compareCapstoneValues([1, 2], [2, 1]), false);
  assert.equal(compareCapstoneValues(0, false), false);
  assert.equal(compareCapstoneValues('0', 0), false);
  assert.equal(compareCapstoneValues({ x: null }, {}), false);
  assert.equal(compareCapstoneValues({ x: null }, { x: undefined }), false);
  assert.equal(compareCapstoneValues(Number.NaN, Number.NaN), false);
});

test('sandbox document has one fixed script and blocks external resources and connections', () => {
  assert.equal(CAPSTONE_FRAME_SANDBOX, 'allow-scripts');
  const doc = buildCapstoneSandboxDocument();
  assert.equal((doc.match(/<script>/g) ?? []).length, 1);
  assert.equal((doc.match(/<\/script>/g) ?? []).length, 1);
  assert.match(doc, /default-src 'none'/);
  assert.match(doc, /connect-src 'none'/);
  assert.match(doc, /worker-src blob:/);
  assert.match(doc, /form-action 'none'/);
  assert.match(doc, /frame-src 'none'/);
  assert.match(doc, /new Worker/);
  assert.match(doc, /event\.source !== parent/);
  assert.match(doc, /worker\.terminate\(\)/);
  assert.ok(!/allow-same-origin/.test(CAPSTONE_FRAME_SANDBOX));
});

test('fixed iframe and worker bootstrap scripts parse as JavaScript', () => {
  const doc = buildCapstoneSandboxDocument();
  const markupScript = doc.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(markupScript);
  // Parsing these fixed scripts does not evaluate learner source or start a worker.
  assert.doesNotThrow(() => new vm.Script(markupScript));
  const workerLiteral = markupScript.match(/const script = (.*);\n/)?.[1];
  assert.ok(workerLiteral);
  const workerSource = JSON.parse(workerLiteral);
  assert.doesNotThrow(() => new vm.Script(workerSource));
});

test('JavaScript source is carried unchanged, including a literal closing script tag', async () => {
  const source = 'function solve() { return "</script>"; }';
  assert.deepEqual(await prepareCapstoneSource(source, 'javascript'), { source });
  assert.ok(!buildCapstoneSandboxDocument().includes(source));
});

test('TypeScript strips types, rejects imports and reports syntax errors without executing code', async () => {
  const result = await prepareCapstoneSource('function solve(n: number): number { return n + 1; }', 'typescript');
  assert.match(result.source ?? '', /function solve\(n\)/);
  assert.doesNotMatch(result.source ?? '', /: number/);
  assert.match((await prepareCapstoneSource('import { x } from "x"; function solve() {}', 'typescript')).error ?? '', /imports/i);
  assert.match((await prepareCapstoneSource('function solve() { return import("x"); }', 'typescript')).error ?? '', /imports/i);
  assert.match((await prepareCapstoneSource('function solve(: number {', 'typescript')).error ?? '', /TypeScript/i);
});

test('non-browser runtime explicitly refuses to execute even a valid submission', async () => {
  const result = await runCapstoneTests('function solve() { throw new Error("must never be evaluated here"); }', 'javascript', [
    { label: 'Zero', input: 'none', expectedOutput: '0', args: [], expectedValue: 0 },
    { label: 'False', input: 'none', expectedOutput: 'false', args: [], expectedValue: false },
  ]);
  assert.equal(result.length, 2);
  assert.ok(result.every(entry => !entry.passed && /browser/i.test(entry.error ?? '')));
});

function mockBrowser(t, { respond, timeout = 250 }) {
  const oldWindow = globalThis.window;
  const oldDocument = globalThis.document;
  const listeners = new Map();
  const frameListeners = new Map();
  const attributes = new Map();
  const state = { removed: false, sent: undefined, attributes };
  const dispatch = event => {
    for (const listener of listeners.get('message') ?? []) listener(event);
  };
  const frame = {
    style: {},
    setAttribute(key, value) { attributes.set(key, value); },
    addEventListener(kind, listener) { frameListeners.set(kind, listener); },
    removeEventListener(kind) { frameListeners.delete(kind); },
    remove() { state.removed = true; },
    contentWindow: {
      postMessage(message) {
        state.sent = message;
        respond?.(message, (data, { source = frame.contentWindow, origin = 'null' } = {}) =>
          dispatch({ data, source, origin }));
      },
    },
  };
  globalThis.window = {
    crypto: globalThis.crypto,
    setTimeout: fn => setTimeout(fn, timeout),
    clearTimeout,
    addEventListener(kind, listener) {
      if (!listeners.has(kind)) listeners.set(kind, new Set());
      listeners.get(kind).add(listener);
    },
    removeEventListener(kind, listener) { listeners.get(kind)?.delete(listener); },
  };
  globalThis.document = {
    createElement(tag) {
      assert.equal(tag, 'iframe');
      return frame;
    },
    body: {
      appendChild() { queueMicrotask(() => frameListeners.get('load')?.()); },
    },
  };
  t.after(() => {
    if (oldWindow === undefined) delete globalThis.window;
    else globalThis.window = oldWindow;
    if (oldDocument === undefined) delete globalThis.document;
    else globalThis.document = oldDocument;
  });
  return state;
}

test('parent rejects forged messages, passes false/zero/null and cleans up the sandbox', async t => {
  const state = mockBrowser(t, {
    respond(message, dispatch) {
      assert.equal(message.kind, 'capstone:run');
      assert.match(message.nonce, /^[a-f0-9]{32}$/);
      assert.deepEqual(message.cases, [{ args: [] }, { args: [2] }, { args: [''] }]);
      const bogus = { kind: 'capstone:result', nonce: message.nonce, index: 0, actual: 'true' };
      dispatch({ ...bogus, nonce: 'not-the-nonce' });
      dispatch(bogus, { source: {} });
      dispatch(bogus, { origin: 'https://example.com' });
      dispatch({ kind: 'capstone:result', nonce: message.nonce, index: 0, actual: 'false' });
      dispatch({ kind: 'capstone:result', nonce: message.nonce, index: 1, actual: '0' });
      dispatch({ kind: 'capstone:result', nonce: message.nonce, index: 2, actual: 'null' });
      dispatch({ kind: 'capstone:done', nonce: message.nonce });
    },
  });
  const source = 'function solve() { return "</script>"; }';
  const results = await runCapstoneTests(source, 'javascript', [
    { label: 'false', input: '[]', expectedOutput: 'false', args: [], expectedValue: false },
    { label: 'zero', input: '[2]', expectedOutput: '0', args: [2], expectedValue: 0 },
    { label: 'null', input: '[""]', expectedOutput: 'null', args: [''], expectedValue: null },
    { label: 'invalid case', input: '', expectedOutput: '' },
  ]);
  assert.equal(state.sent.source, source);
  assert.equal(state.attributes.get('sandbox'), 'allow-scripts');
  assert.deepEqual(results.slice(0, 3), [
    { label: 'false', passed: true, actual: 'false' },
    { label: 'zero', passed: true, actual: '0' },
    { label: 'null', passed: true, actual: 'null' },
  ]);
  assert.match(results[3].error, /missing/);
  assert.equal(state.removed, true);
});

test('unresponsive sandbox returns timeout failures and is removed, without losing prior results', async t => {
  const state = mockBrowser(t, {
    timeout: 15,
    respond(message, dispatch) {
      dispatch({ kind: 'capstone:result', nonce: message.nonce, index: 0, actual: '{"a":1}' });
      // Simulate a worker that stalls on the second case.
    },
  });
  const result = await runCapstoneTests('function solve() {}', 'javascript', [
    { label: 'first', input: '[]', expectedOutput: '{a:1}', args: [], expectedValue: { a: 1 } },
    { label: 'second', input: '[]', expectedOutput: 'null', args: [], expectedValue: null },
  ]);
  assert.equal(result[0].passed, true);
  assert.equal(result[1].passed, false);
  assert.match(result[1].error, /timed out/);
  assert.equal(state.removed, true);
});
