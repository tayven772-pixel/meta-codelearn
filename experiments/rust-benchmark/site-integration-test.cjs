'use strict';
// Test the actual app-facing functions, not a separate demo computation.
const fs = require('node:fs'), path = require('node:path');
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const root = path.resolve(__dirname, '../..');
const req = createRequire(path.join(root, 'package.json'));
const ts = req('typescript');
require.extensions['.ts'] = (mod, file) => mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, file);
const { courses } = req('./src/data/courses/index.ts');
const { courseSummary, recommendedCourseLesson } = req('./src/lib/courseProgress.ts');
const { initializeRustProgress, rustProgressEngine } = req('./src/lib/rustProgress.ts');
const rows = fs.readFileSync(process.argv[2], 'utf8').trimEnd().split('\n');
const expected = fs.readFileSync(process.argv[3], 'utf8');
const skills = ['beginner', 'intermediate', 'pro'];
const learners = rows.filter(r => r.startsWith('P\t')).map(r => {
  const [, id, tier, done, quiz] = r.split('\t');
  return { id, skillLevel: skills[Number(tier)], completedLessonIds: done.split(',').filter(Boolean), completedQuizLessonIds: quiz.split(',').filter(Boolean) };
});
function workload() {
  return learners.flatMap(p => courses.map(c => {
    const s = courseSummary(p, c), r = recommendedCourseLesson(p, c);
    return [p.id, c.languageId, s.completed, s.total, +s.finalPassed, +s.complete, s.nextLesson?.id || '-', r?.id || '-'].join('\t');
  })).join('\n') + '\n';
}
(async () => {
  // The fallback must match the original source before any engine is loaded.
  assert.equal(rustProgressEngine(), undefined);
  assert.equal(workload(), expected);
  const fallback = process.argv.includes('--fallback');
  const bytes = fs.readFileSync(path.join(root, 'public/rust-preview/engine.wasm'));
  global.fetch = async (url) => {
    assert.equal(url, '/rust-preview/engine.wasm');
    return fallback ? { ok: false } : { ok: true, arrayBuffer: async () => bytes };
  };
  const instantiate = WebAssembly.instantiate.bind(WebAssembly), calls = {};
  WebAssembly.instantiate = async (...args) => {
    const result = await instantiate(...args);
    const exports = Object.fromEntries(Object.entries(result.instance.exports).map(([name, value]) => [
      name, typeof value === 'function' ? (...args) => {
        calls[name] = (calls[name] || 0) + 1;
        return value(...args);
      } : value,
    ]));
    return { instance: { exports } };
  };
  assert.equal(await initializeRustProgress(), !fallback);
  const startupCalls = { ...calls };
  assert.equal(workload(), expected);
  for (const fn of ['completed_count', 'course_complete', 'next_lesson', 'recommend']) {
    assert.equal((calls[fn] || 0) - (startupCalls[fn] || 0), fallback ? 0 : learners.length * courses.length, fn);
  }
  console.log(fallback ? 'Missing WASM falls back correctly' : 'Actual site functions use all four Rust exports', 'for', learners.length * courses.length, 'exact result rows.');
})().catch(error => { console.error(error); process.exitCode = 1; });
