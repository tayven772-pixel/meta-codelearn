import { runCapstoneTests, type CapstoneRunMode } from './capstoneRunner';

/** Run fixed console examples in the existing isolated, time-limited worker. */
export async function runWorkedExample(source: string, mode: CapstoneRunMode): Promise<string> {
  // Only the example is wrapped, not the exercise or its answer.
  const wrapped = `function solve() {
    const __output = [];
    const console = { log: (...args) => {
      __output.push(args.map(v => typeof v === "object" && v !== null ? JSON.stringify(v) : String(v)).join(" "));
      if (__output.join("\\n").length > 16000) throw new Error("Example output is too large.");
    } };
    ${source}
    return __output.join("\\n");
  }`;
  const [result] = await runCapstoneTests(wrapped, mode, [{ label: 'Worked example', input: '', expectedOutput: '', args: [], expectedValue: '' }]);
  if (result.error || result.actual === undefined) throw new Error(result.error || 'The example returned no result.');
  const output: unknown = JSON.parse(result.actual);
  if (typeof output !== 'string') throw new Error('The example did not return text.');
  return output;
}

export function workedExampleDocument(source: string, lessonId: string): string {
  // A pair of CSS-only teaching fragments need sample elements to visualize.
  const fixture = lessonId === 'media-queries' ? '<div class="cards"><article>Card A</article><article>Card B</article></div>' :
    lessonId === 'custom-properties' ? '<div class="card">Example card</div>' : '';
  const head = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; script-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'"><meta name="viewport" content="width=device-width,initial-scale=1">';
  // Preserve standalone document examples while ensuring the policy is first.
  if (/^\s*<!doctype html>/i.test(source) && /<head>/i.test(source)) {
    return source.replace(/<head>/i, '<head>' + head);
  }
  return '<!doctype html><html><head>' + head + '</head><body>' + source + fixture + '</body></html>';
}
