# Independent Language Courses Implementation Plan

**Goal:** Build 12 independent, progressively harder courses and cumulative final playground challenges.

**Architecture:** Separate typed curriculum files, shared data registry and account-scoped progress selectors, new catalog/lesson/capstone routes. Preserve old routes and saved progress; integrate the new primary navigation and search. Sandbox executable assessments; clearly label self-checks for other runtimes.

**Stack:** React 19, TypeScript, Wouter, Vite, existing project CSS and localStorage. No arbitrary server execution, no third-party code upload.

**Spec:** docs/superpowers/specs/2026-12-30-language-courses-design.md.

- [ ] Build 12 course content datasets with 15 tiered lessons and unique final challenge each. Validate all schemas, unique IDs, tiers, quiz answers, test cases and prompts.
- [ ] Implement the registry and account-scoped namespaced progress helpers. Test course separation, invalid paths, and old progress compatibility.
- [ ] Create course catalog, lesson and capstone entry points, update home and global search, and add SPA deep-link rewrites. Keep project build tracks accessible.
- [ ] Implement separate capstone draft storage, actual browser-run JS/TS tests using sandboxed iframe/worker, web preview, and clearly labeled self-check for other languages. Verify pass/fail/timeout and cross-account isolation.
- [ ] Run regression tests, typecheck and build, verify Vercel preview and browser entry points. Open separate PR; wait for CI and correct production deployment.

Local end-to-end test: after `npm run build`, run `python3 tests/browser/course-smoke.py` with the Python Playwright package and local Chromium installed; optionally set `CHROMIUM_EXECUTABLE`. The test serves the built SPA on loopback and uses a synthetic authentication response only within its test browser. It does not use production accounts, send learner code to a service, or change auth configuration. CI runs `node --experimental-strip-types --test tests/*.test.mjs` plus the existing type check and production build.
