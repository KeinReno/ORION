# Performance baseline — Task 05.1

## Status: PARTIAL — isolated harness measured; full app and Tauri baseline blocked

Checkout: `2804ca3b2e348026b21944e95c2a661af6e70c7f` (`experiment/orion-rust-foundation`). OS: Windows 11 Pro 10.0.26100. CPU: AMD Ryzen 7 5700X, 8 cores; reported RAM 32 GiB. Browser: Playwright Chromium `HeadlessChrome/156.0.8078.4`, DPR 1. Harness is a Next production build served locally, with a junction to the already installed `apps/web/node_modules`; no package or lockfile changes. The results are engineering feasibility measurements, not an end-user or full-application baseline.

Raw runs and screenshots: [`technical-poc/harness/artifacts/metrics.json`](technical-poc/harness/artifacts/metrics.json), `poc-1280x800.png`, and `poc-390x844.png`. Five observations per graph size; the reported `p95` field is the maximum of those five samples, not a statistically stable p95. No full session memory trace or native WebView2 result exists.

## Isolated harness measurements

| Measure | Observed | Interpretation |
|---|---:|---|
| Route navigation through Dockview ready | 617 ms | One headless local run; not cold app launch |
| React Flow update, 1 node / 0 edges | median 31 ms, max 75 ms | 1 visible DOM node |
| React Flow update, 50 / 49 | median 31.1 ms, max 47.6 ms | 25 rendered DOM nodes |
| React Flow update, 200 / 199 | median 31.2 ms, max 64.8 ms | 100 rendered DOM nodes |
| React Flow update, 500 / 499 | median 31.1 ms, max 114.4 ms | 130 rendered DOM nodes; virtualization active |
| Inspector close/reopen | 216.7–248.7 ms | 10 cycles; includes an explicit 200 ms settle wait, so not raw input latency |
| Dockview panels | 2 present | Add/render in the shared `Workbench` wrapper passed |
| Token scope | `--kaiden-bg-surface: 22 23 26`; `--orion-color-surface: 13 13 17` | Scoped provider changed KAIDEN value; root alias still resolved to legacy value |
| Motion setting off | no active Web Animations after settle; transform `none` | Headless check after `MotionLevelProvider` is set to `off` |
| System reduced motion | `matchMedia` true, `useMotionLevel` probe false | Harness mismatch requiring a dedicated app-level/system-level motion contract check |
| Long tasks | 1 observed, 57 ms | Single route session; not a statistically useful distribution |

At 390×844 the graph canvas itself retains its wide interactive surface and horizontal content is clipped at the viewport. This is a known harness limitation and a responsive acceptance risk to evaluate in the actual product shell; it is not presented as a new product screenshot baseline.

## Full application and native shell

The test setup was restored on a new disposable PostgreSQL cluster under `tasks/05-engineering/.runtime/postgres`, port 54493, database `orion_task05_e2e`. All 181 Prisma migrations applied. API and web builds passed; API health returned 200. A focused Playwright run of `e2e/orion-dev.spec.ts` and `e2e/overlay-dismissal.spec.ts` finished 2 passed / 5 failed (2.2 minutes). Failures included a connection-error screen where the Workbench expected Architect controls and missing shell controls in overlay tests. Traces and screenshots are under root `test-results/e2e/`. A broad 66-spec run was interrupted during the slow calendar group and is not a pass.

The Tauri debug binary compiled (2 pre-existing Rust dead-code warnings) with a separate overlay identifier `com.orion.task05.poc`, and was pointed at the isolated harness. Native window construction failed twice in `WebviewWindowBuilder` with Windows `os error 5`, including with `WEBVIEW2_USER_DATA_FOLDER` inside the task harness. No WebView2 startup, interaction, or memory timing is claimed.

## Repeatable next baseline

1. Resolve the focused app startup/E2E failures, recreate the same disposable database, and rerun the relevant workflows plus shell/overlay smoke against the actual app.
2. Run 5 cold / 10 warm full-app sessions, record backend-ready, shell-ready, and first-interactive separately; capture action latency with traces.
3. Repeat graph sizes 0/1/50/200/500 and valid edges with deterministic fixtures; sample heap and renderer memory.
4. Repeat 960×640, 1280×800, 1600×900, 390×844 and 320 px reflow in browser and actual Tauri WebView2. Record reduce-motion OS preference and app setting separately.
5. Do not compare the isolated harness's route timings directly with the full application.
