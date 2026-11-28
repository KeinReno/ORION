# ORION Refinement — Task 05.2 Stage A

**Current status: BLOCKED — candidate native WebView2 acceptance remains unresolved.**

The scoped token compatibility bridge is implemented and verified in the actual web application. Focused E2E, token/theme tests, package typechecks, and web graph interaction measurements passed. Candidate Tauri/WebView2 acceptance remains blocked: the isolated candidate process compiled but Windows denied native WebView window creation (`Access denied`, OS error 5). The owner has since approved **Precision Orbit**; use only [the final Task 03 design contract](../../03-design/DESIGN_CONTRACT.md). The earlier selection gate is closed; native acceptance and independent review remain separate release gates.

**Decision update — 2026-11-28:** when Stage A was first recorded, owner approval was still pending. Task 03.2 has since selected Precision Orbit; the change resolves only the visual-direction gate and does not clear the native WebView2 blocker.

## Scope and constraints

- Preserved Next.js, `@orion/ui`, Dockview, React Flow, Framer Motion, and Tauri; no dependency, runtime, database, schema, or product-behavior changes.
- Kept the existing visual direction. The implementation only connects existing app color aliases to KAIDEN semantic tokens within the active theme scope.
- Did not modify Agent 01's architecture/runtime files or Agent 04's UX-owned files (`apps/web/modules-ext/orion-dev/WorkflowsPanel.tsx`, `apps/web/lib/command-center.tsx`).
- Agent 04's UX handoff is reconciled in `UX_HANDOFF_RECONCILED.md`; the two reported keyboard/focus defects remain outside this change and must retain their named owners.
- Agent 03's visual direction is now owner-approved as Precision Orbit. Stage A did not apply that visual redesign to broad application surfaces.

## Change delivered

`packages/ui/src/design-tokens.ts` now defines the nine legacy `--orion-color-*` names as aliases of KAIDEN semantic tokens and applies them within the same provider scope. `packages/ui/src/theme-engine.ts` reapplies those aliases after custom/preset document colors are resolved. `packages/ui/src/theme.css` mirrors the root fallback aliases. Tests enforce alias parity for both provider modes, all six theme presets, and the CSS bridge.

Changed source/test paths:

- `packages/ui/src/design-tokens.ts`
- `packages/ui/src/theme-engine.ts`
- `packages/ui/src/theme.css`
- `packages/ui/src/design-tokens.test.ts`
- `packages/ui/src/theme-engine.test.ts`
- `apps/web/lib/design-token-bridge.test.ts`

No new dependency or lockfile change was introduced.

## Verification

| Check | Result | Evidence |
|---|---|---|
| Token/theme unit tests | PASS — 3 files, 74 tests | `vitest run packages/ui/src/design-tokens.test.ts packages/ui/src/theme-engine.test.ts apps/web/lib/design-token-bridge.test.ts` |
| `@orion/ui` typecheck | PASS | `pnpm --filter @orion/ui typecheck` |
| `@orion/web` typecheck | PASS | `pnpm --filter @orion/web typecheck` |
| Focused actual-app E2E | PASS — 7/7 | `e2e/orion-dev.spec.ts`, `e2e/overlay-dismissal.spec.ts`, fresh production web build, isolated disposable DB. Browser auth/workspace/settings requests returned 200; registration returned 201. |
| Theme library lifecycle E2E | PASS — 2/2 | `e2e/theme-library.spec.ts`, fresh app build and separate disposable DB; personal/workspace apply and library lifecycle. |
| Production app build | PASS | Fresh API and Next production build completed for the isolated E2E runs. |
| Whitespace validation | PASS | `git diff --check` |
| Theme visual regression | PASS for root parity; scoped preview corrected | See evidence below. |
| Candidate Tauri / WebView2 | BLOCKED | Rust compilation passed (two existing `dead_code` warnings); native WebView window creation failed twice with OS error 5, including an isolated WebView2 data folder. No candidate native screenshot or interaction/performance acceptance. |

The 7/7 result is for the two named focused suites after rebuilding the web bundle with the isolated E2E API origin. Agent 01 separately reported their stale bundle had embedded port 14000 while their fixture API was on 41450; that diagnosis is not used to explain this run. Agent 01's process and worktree were left untouched.

## Actual application graph baseline (browser only)

Measured in the production Next build of ORION's Architect `ArchitectureCanvas` / React Flow, at 1280×800 with 500 nodes and 499 edges. The isolated fixture lived in the task-owned disposable database. This is a single headless Chromium session with five samples per gesture, not a stable p95 and not WebView2 evidence.

| Operation | Observed samples (ms) |
|---|---|
| Graph ready | 1595.64 |
| Pan | 41.81, 62.75, 53.43, 57.12, 55.69 |
| Zoom | 56.69, 39.29, 46.60, 38.99, 44.40 |
| Drag | 1554.10, 1249.48, 1594.92, 1434.00, 1416.87 |
| Select to inspector | 30.41 |
| Node state UI commit | 120.85 |
| Node state persisted by API | 548.57 |

The browser reported no page errors. Long tasks of 50–288 ms were observed during the run, including 37 entries above 50 ms; this warrants profiling before motion or graph optimization. Drag duration includes the end-to-end pointer interaction and confirmation that the rendered node moved; it should not be interpreted as a single frame time. The previous harness-only ~31 ms graph result remains harness evidence and is not substituted for these app measurements.

## Theme scope evidence

The live Workbench root in `kaiden-precision` retained identical computed legacy aliases before and after the change, so the existing root visual direction did not change. A nested Arctic theme preview previously inherited Precision root aliases; after the bridge, all nine aliases resolve to Arctic's own semantic colors. The sample preview changed 60,936 of 311,904 pixels (19.537%; mean absolute channel delta 11.646), which is the intended correction to the selected nested theme preview. Browser reported no page errors.

Artifacts:

- `evidence/token-scope-regression.json`
- `evidence/token-scope-before-bridge-1280x800.png`
- `evidence/token-scope-after-bridge-1280x800.png`
- `evidence/theme-preview-before-bridge-1280x900.png`
- `evidence/theme-preview-after-bridge-1280x900.png`
- `evidence/theme-sample-diff.png`
- `evidence/architect-graph-500-web-baseline.json`
- `evidence/architect-graph-500-web-baseline.png`

`evidence/native-agent01-baseline-2026-11-28.png` belongs to Agent 01's separate baseline app. It is not candidate-change evidence.

## Remaining acceptance blockers

1. Reproduce and clear the candidate Tauri/WebView2 OS error 5 in a safely isolated runtime; then capture candidate native visuals and repeat graph pan, zoom, drag, node-state, panel, and animation checks there.
2. Independently review the token bridge diff and the before/after visual artifacts; confirm no existing theme regression across app roots, nested providers, settings, and module surfaces.
3. Run the repository's applicable lint, architecture-check, plugin-contract-check, and visual/smoke parity checks for the final patch. This report does not claim those checkout-wide checks passed.
4. Keep Agent 04's two UX defects in their existing owners and acceptance suites; they are not resolved by these E2E results.
5. Use the single approved Precision Orbit contract for any Stage B visual package; the selection page and other 03.1 concepts are historical. Keep the native WebView2 acceptance blocker separate.

## Suggested execution sequence after blockers

1. **PR/commit 05.2-A — token scope bridge:** only the six changed source/test files listed above. Independent review: token contract, all themes, root and nested provider screenshots.
2. **PR/commit 05.2-B — base components:** execute the existing `COMPONENT_MIGRATION_MAP.md` in small consumer groups, with one owner per file zone and no shell redesign bundled in.
3. **PR/commit 05.2-C — Application Shell:** shell/workbench-owned paths only; validate panel layout, persistence, detached identities, default-full profile and plugin-disabled host behavior.
4. **PR/commit 05.2-D — motion:** motion-owned primitives and consumers only; verify app motion preferences, OS reduced-motion, keyboard/focus states, and WebView2 frame/profile traces.
5. **PR/commit 05.2-E onward — individual workspaces/modules:** one module or workflow slice per package, preserving its data and public extension contracts.

For each package: focused tests and typecheck, relevant E2E, before/after screenshots at the approved viewport/theme/state, architecture and plugin contract checks where relevant, then an independent acceptance pass before the next package. No all-screen batch change.

## Operational cleanup

The task-owned API and Next production server have been stopped. Task-owned PostgreSQL data remains isolated at `tasks/05-engineering/.runtime/postgres` on port 54493 for reproducibility. Agent 01's API, PostgreSQL, and native Tauri process were not stopped or modified.
