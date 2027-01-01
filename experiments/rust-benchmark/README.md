# Meta CodeLearn: Rust course-progress experiment

This opt-in benchmark compares the real, unmodified TypeScript courseSummary and recommendedCourseLesson functions against a direct Rust port. It does not replace the React frontend, authentication, databases, billing, hosting, or any production site behavior.

64 deterministic synthetic learners cover empty and complete progress, different coding levels, partial completions and mismatched checkpoint states across all 12 courses (180 lessons). An exact row-by-row diff checks completed count, total, final assessment passed, whole-course complete, next lesson and recommendation. The Rust algorithm mirrors the current linear key matching and separate iteration passes; neither side uses an algorithmic shortcut. Two isolated release-mode processes execute identical batches, hash all results, warm up three batches, and report nine timed samples of eight batches each and median. Node transpilation and Rust compilation, fixture load and disk I/O are excluded. Checksums must match.

Run from repository root with Node 22, installed TypeScript and rustc:

```sh
node experiments/rust-benchmark/node.cjs fixture /tmp/meta-rust-bench
rustc --edition=2021 -C opt-level=3 experiments/rust-benchmark/main.rs -o /tmp/meta-rust-bench/bench
/tmp/meta-rust-bench/bench /tmp/meta-rust-bench/fixture.tsv /tmp/meta-rust-bench/expected.tsv /tmp/meta-rust-bench/actual.tsv
diff -u /tmp/meta-rust-bench/{expected,actual}.tsv
node experiments/rust-benchmark/node.cjs bench
```

The branch-specific CI workflow prints CPU, tool versions and memory, checks output identity, hashes, and median ratio. Results are synthetic CPU microbenchmark evidence only. The current site computes this progress in browser JavaScript, so comparing native Rust with server-side Node does not prove an advantage in browser WebAssembly or measured Vercel page load. No paid runtime, secrets, user data, or production merge is required.

## Clickable web preview

The static prototype at `public/rust-preview/index.html` uses actual course titles, lessons and descriptions. Browser progress, next lesson and tier recommendations are returned by the Rust WASM exports; sample progress is intentionally ephemeral, and no production authentication/API is involved. Compile with:

```sh
rustup target add wasm32-unknown-unknown
rustc --edition=2021 --target wasm32-unknown-unknown --crate-type cdylib -C opt-level=z -C panic=abort experiments/rust-benchmark/preview.rs -o public/rust-preview/engine.wasm
python3 -m http.server -d public 8080
```

Open http://localhost:8080/rust-preview/. The branch workflow checks browser WASM against all 768 TypeScript rows, validates catalog freshness, and uploads just the verified `engine.wasm`. The source does not claim that browser WASM is faster than JavaScript: the native benchmark and interactive demonstration are distinct experiments.
