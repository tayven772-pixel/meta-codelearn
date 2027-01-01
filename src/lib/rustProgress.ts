// Experimental branch only: the real course UI uses this tiny Rust/WASM core.
type RustProgressEngine = {
  completed_count(n: number, lessons: number, quizzes: number): number;
  course_complete(n: number, lessons: number, quizzes: number, capstone: number): number;
  next_lesson(n: number, lessons: number, quizzes: number): number;
  recommend(n: number, lessons: number, quizzes: number, skill: number, intermediate: number, advanced: number): number;
};

let engine: RustProgressEngine | undefined;
let initialization: Promise<boolean> | undefined;

export function rustProgressEngine() { return engine; }

export function initializeRustProgress(): Promise<boolean> {
  if (initialization) return initialization;
  initialization = (async () => {
    if (typeof WebAssembly === 'undefined') return false;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);
    try {
      const response = await fetch('/rust-preview/engine.wasm', { signal: controller.signal, credentials: 'same-origin' });
      if (!response.ok) return false;
      const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
      const candidate = instance.exports as unknown as RustProgressEngine;
      // Reject a missing or incompatible binary, instead of presenting a false Rust badge.
      if (typeof candidate.completed_count !== 'function' ||
          typeof candidate.course_complete !== 'function' ||
          typeof candidate.next_lesson !== 'function' ||
          typeof candidate.recommend !== 'function' ||
          candidate.completed_count(3, 7, 5) !== 2 ||
          candidate.course_complete(3, 7, 7, 1) !== 1 ||
          candidate.next_lesson(3, 7, 5) !== 1 ||
          candidate.recommend(3, 0, 0, 2, 2, 4) !== 2) return false;
      engine = candidate;
      return true;
    } catch {
      // Offline, blocked, incompatible or missing WASM: use the unchanged JS implementation.
      return false;
    } finally {
      clearTimeout(timeout);
    }
  })();
  return initialization;
}
