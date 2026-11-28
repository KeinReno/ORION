# ORION Refinement — Task 05.1 validation report

**Status: BLOCKED**

**Validated:** five PoC components compile against the checked-in resolved frontend stack and run together in an isolated Next production harness. React Flow graph fixtures through 500/499 render, the real `@orion/ui` `Workbench` wrapper adds two Dockview panels, theme variables resolve, inspector motion and the 390 px layout are observable. An isolated app E2E database was initialized and migrated. The full application focused test run and Tauri window did not pass, so this is not `IMPLEMENTATION_VALIDATED`.

**Scope preserved:** no final visual direction implemented, no dependencies added, no product source/runtime/DB schema changed. Only `tasks/05-engineering/` artifacts and the four explicitly requested repository-local skills were added/edited. The selected visual concept remains a decision for the owner.

## Inputs reconciled

- Agent 01 contracts/map: `tasks/01-architecture/PROTECTED_CONTRACTS.md`, `TARGET_ARCHITECTURE.md`, `MIGRATION_BOUNDARIES.md`, `CURRENT_SYSTEM_MAP.md`.
- Agent 02 drafts: activated repository-locally at `.agents/skills/orion-ui-architecture/SKILL.md`, `orion-ui-implementation/SKILL.md`, `orion-motion-engineering/SKILL.md`, `orion-visual-regression/SKILL.md`. No global skill settings changed. Draft content was read before activation and validated against current source/build constraints.
- Agent 03 proposal at the time of the original validation: `03-design/`. Owner has since approved Precision Orbit; the sole current visual contract is `03-design/DESIGN_CONTRACT.md` and its token map.
- Agent 04 current package: reconciled in `UX_HANDOFF_RECONCILED.md`. No exact `UX_HANDOFF.md` exists. Its 49/49 historic E2E report is kept distinct from Task 05.1's current 2/7 focused result.

## Stack and source map

| PoC | Current implementation it validates | Result |
|---|---|---|
| Tokens | `packages/ui/src/design-tokens.ts`, `theme.css`, `theme-provider.tsx`, `theme-engine.ts`; app bridge in `apps/web/app/globals.css` | Build/run passed; discovered scoped alias mismatch detailed below |
| Shell composition | `apps/web/app/(app)/layout.tsx` plus `packages/ui/src/workbench.tsx`, current sidebar/registry | Composition shape compiled; harness is not a replacement for the persisted app shell |
| Controls | `packages/ui/src/primitives.tsx` (`Button`, `Input`) | Shared controls compile and render; no second kit |
| Graph | `apps/web/modules-ext/orion-dev/ArchitectureCanvas.tsx` and Workbench graph in `WorkflowsPanel.tsx` | React Flow 12 PoC ran at 0/1/50/200/500 edges-as-valid-chain fixtures; full product keyboard fix remains open |
| Motion | `packages/ui/src/motion-level.tsx`, Framer Motion 11.11, `InspectorMotionPoc` | Motion off/inspector transition compiled; system-preference interaction needs a dedicated verified check |

Resolved package versions observed: Next 14.2.35 (manifest range `^14.2.15`), React/DOM 18.3.1, TypeScript 5.6.x, Tailwind 3.4.x, Dockview React 4.7.x, `@xyflow/react` 12.12.1, Framer Motion 11.11.9, Tauri 2.11.5. The PoCs added no dependencies. Tauri uses WebView2 on Windows; `apps/desktop/src-tauri/tauri.conf.json` sets a 960×640 minimum and configures the debug frontend URL at 3011; the Rust shell constructs its window after startup. The actual native window could not be validated here.

## Build and run evidence

- `technical-poc/harness/` is separate from `apps/web` and `packages/ui`; its `node_modules` is a junction to the preinstalled web dependencies.
- `next build` on the harness passed compile, lint, type validation, static generation, and build trace; production route first-load JS was 379 kB (87.6 kB shared). This is not a size target for the full app.
- `technical-poc/harness/measure.cjs` drove Chromium against the production harness and wrote `technical-poc/harness/artifacts/metrics.json` plus viewport captures `poc-1280x800.png` and `poc-390x844.png`. Baseline interpretation is in `PERFORMANCE_BASELINE.md`.
- The actual app build completed through `scripts/e2e-local.mjs`; API and web build passed. A fresh task-owned Postgres cluster at port 54493 applied all 181 migrations to `orion_task05_e2e`; API health returned 200. No existing app DB was used.
- Focused run: `playwright test --reporter=line e2e/orion-dev.spec.ts e2e/overlay-dismissal.spec.ts`: **2 passed / 5 failed**, 2.2 minutes. One Workbench scenario rendered “Не удаётся связаться с сервером” instead of Architect controls; multiple Architect/overlay scenarios timed out waiting for app controls. Artifacts are under `test-results/e2e/`. Do not treat Agent 04's historical screenshots/logs as a pass for this new build.
- A broad run was started with the same disposable DB and app ports; it traversed the slow calendar scenario group and was interrupted. It is not counted as a full-suite result.
- Tauri debug build passed Rust compilation with two existing dead-code warnings. Running under overlay identifier `com.orion.task05.poc`, with the harness reachable on configured port 3011, failed twice during native window creation: `WebviewWindowBuilder ... Access is denied (os error 5)`. Setting `WEBVIEW2_USER_DATA_FOLDER` to an isolated harness path did not change the result. Thus no claim is made about WebView2 visuals, persistence, or performance.

## Integration findings

1. **Theme scope does not currently propagate every utility alias in the harness.** With `ThemeProvider flag="kaiden-theme-v1" theme="kaiden-precision"`, the scoped KAIDEN surface is `22 23 26`, while `--orion-color-surface` is still `13 13 17` (and the existing `bg-background` component paints `rgb(10, 10, 12)`). The host's root `--orion-color-*` aliases in `globals.css` and the provider's local token variables do not share the same scope. Resolve this in token contract PR05-01 and prove all host theme modes before adopting the provider for a live preview.
2. **Motion system preference signal needs a host-level check.** In headless Chromium the media query reports `prefers-reduced-motion: reduce`, while the probe using `useMotionLevel()` reported the non-reduced state. App setting `off` did suppress transform and left no active animation after settling. Confirm SSR/hydration and app preference interaction in real app before changing consumers.
3. **Graph virtualization is promising but not a full product result.** At 500 nodes/499 edges, only 130 nodes were attached to the DOM in the fixed harness viewport. Five update samples produced median 31.1 ms and maximum 114.4 ms. This is one headless fixture with generated straight-line edges; measure realistic Architect/workflow fixtures, drag/select, edge counts, renderer memory, and WebView2 before optimization.
4. **Responsive harness screen is not a target design.** The 390 px capture clips the graph's wide canvas. Test the real shell's responsive model and graph access path; do not extrapolate the harness frame into the approved visual solution.

## Completion gate

Resolve the current actual-app E2E/API startup failures, independently review the five PoC evidence files, and run the same graph/panel/motion acceptance inside a successfully created isolated Tauri WebView2 window. Then refresh full-app baseline and only move to `IMPLEMENTATION_VALIDATED` when those gates pass. Until then the component/implementation packages in `IMPLEMENTATION_PLAN.md` are execution-ready ticket scopes with explicit remaining acceptance blockers, not approval to ship a visual redesign.

## Operational incident

During task cleanup, a process selected only by `orion-desktop` name was stopped before its executable path was checked. Follow-up inspection showed that PID belonged to `C:\Users\Reno\.codex\worktrees\orion-01-architecture-base\ORION-Rust\apps\desktop\src-tauri\target\release\orion-desktop.exe`, outside this task workspace. That process is stopped. No files or database in that worktree were changed. The user was asked whether to relaunch it; no relaunch is performed pending their direction. This process is unrelated to the Task 05.1 Tauri debug attempt and is not evidence for its result.
