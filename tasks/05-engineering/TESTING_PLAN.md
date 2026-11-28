# Testing Plan

Required implementation checks from repository instructions: lint, typecheck, tests, architecture-check, plugin-contract-check, and visual/smoke parity. Task 05.1 compiled and measured an isolated harness, built the actual API/web apps, restored a disposable database, and ran focused browser E2E. The current actual-app focused result is 2 passed / 5 failed; no full suite or Tauri acceptance pass is claimed.

| Layer | Coverage | Artifact |
|---|---|---|
| Unit/component | token resolution, component states, reduced-motion policy, focus and graph helpers | focused package test results |
| Browser integration | shell split/resize/restore, dialogs, toast, inspector, tabs, loading/error/retry, keyboard | Playwright trace/screenshots |
| Visual parity | shell, default-full modules, overlays, forms/lists, graph | approved Agent 03 reference and before/after shots; diff is diagnostic, not sole acceptance |
| Accessibility | keyboard-only, focus visibility/order/restore, accessible names/state, announcement, reduced motion | browser tests + Windows screen-reader pass where available |
| Performance | baseline and provisional budget | paired traces, median/p95, memory and graph logs |
| Architecture | pnpm architecture-check, plugin-contract-check, registry/docs checks where applicable | exit status and exact target; classify environment errors separately |
| Desktop | installed Tauri startup, loading, split/detach, resize and persistence | separate Windows disposable-profile record; Task 05.1 debug build succeeded but window creation failed with os error 5 |

Every changed component: default, hover, pressed, focus, disabled, busy, invalid/error as applicable, empty, long content, keyboard, theme/accent, density, OS reduce, app motion off/calm/expressive. Mark N/A with reason.

Graph fixtures: 0/1/50/200/500 nodes, valid edges up to 1000; mount, select, move, reconnect, pan/zoom, inspector, save/error, keyboard and min/default/large resize. Keep authored diagram, approximate code map and workflow graph IDs/schemas/save paths separate. Assert import/export/binding, CAS conflict and code-map truncation warning in addition to model/history/autosave.

Release evidence records PASS/FAIL/NOT RUN, SHA and OS. Default-full retains rich behavior; host works with optional plugins disabled. Browser tests do not imply installed Tauri acceptance.

## Task 05.1 execution record

- Harness: production Next build passed compile, lint and type validation; Playwright Chromium graph/panel/token/motion observations are in `technical-poc/harness/artifacts/metrics.json`.
- Isolated application DB: new PostgreSQL cluster on 54493, database `orion_task05_e2e`, 181 migrations applied. Existing app databases were not used.
- API/web build and API health: passed. Focused `e2e/orion-dev.spec.ts` + `e2e/overlay-dismissal.spec.ts`: 2 passed / 5 failed; details and failure artifacts are documented in `VALIDATION_REPORT.md`.
- Full 66-spec run: started and then interrupted in the slow calendar group; not a pass.
- Tauri debug compile: passed; native window build failed with Windows `os error 5`; no WebView2 acceptance.
