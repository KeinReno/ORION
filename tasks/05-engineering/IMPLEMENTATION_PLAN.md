# Task 05.1 — implementation packages

Status: **BLOCKED** for release-ready implementation validation. All five prototype shapes compile in the current frontend stack and the isolated production harness runs. Full app E2E currently has failures and the Tauri native window cannot be constructed (`os error 5`). The owner has now approved Precision Orbit; runtime visual implementation must follow the single Agent 03 contract and still pass the independent release gates below.

## Non-overlapping packages and sequence

| Order | Package | Exclusive source ownership | Acceptance and tests |
|---:|---|---|---|
| 1 | Token scope bridge | `packages/ui/src/theme-provider.tsx`, `packages/ui/src/design-tokens.ts`, `packages/ui/src/theme.css`, `apps/web/app/globals.css`, `packages/ui/src/design-tokens.test.ts` | Source bridge, 74 focused token/theme tests, package typechecks, and root Precision/nested Arctic browser alias captures are reported in Task 05.2 Stage A; portal computed style, broader consumer coverage, and native acceptance remain open |
| 2 | Workbench graph keyboard | `apps/web/modules-ext/orion-dev/WorkflowsPanel.tsx`, new `e2e/workflows-keyboard.spec.ts` | Tab, Enter, Space, Escape, arrow movement, selected semantics, inspect/edit, non-drag connection, undo/redo and save/reopen; workflows API and graph model remain unchanged |
| 3 | Command palette focus | `apps/web/lib/command-center.tsx`, new `e2e/command-center-focus.spec.ts` | Button and Ctrl/Cmd+K launch, Escape restores opener or stable shell control, results close and continue keyboard order; existing single palette remains |
| 4 | Motion policy | `packages/ui/src/motion-level.tsx`, new `packages/ui/src/motion-level.test.tsx` | OS reduce and app `off` are tested independently; verify transform/layout suppression, opacity behavior, reversal/interruption, focus and hidden-panel inertness; no new animation package |
| 5 | Architect performance | `apps/web/modules-ext/orion-dev/ArchitectureCanvas.tsx`, new `e2e/architect-graph-performance.spec.ts` | Record before/after graph traces and resize at fixed fixture sizes; no >10% p95 regression; IDs, schemas, save/CAS, import/export, binding, history and warnings stay unchanged |
| 6 | Shell extraction/composition | `apps/web/app/(app)/layout.tsx`, new `e2e/shell-layout-parity.spec.ts` | Persisted split/layout restore, tabs, shortcuts, draft guard, detached window identities, default-full and plugin-off parity. High coupling; start only after 01 boundary review and actual-app baseline |
| 7 | Approved visual system — Precision Orbit | Exact surfaces and constraints are defined only in `03-design/DESIGN_CONTRACT.md`; token map is `03-design/DESIGN_TOKENS.json` | Owner-approved direction. Agent 05 may begin the scoped visual package using the five Precision reference screens; screenshot diff and independent visual review required. Preserve all business logic and theme preferences. |

These source sets and new test files are disjoint. Keep `e2e/orion-dev.spec.ts` as a characterization input; do not make it a shared scratch file. The UI library remains the component system—do not add a parallel kit. `packages/ui/src/primitives.tsx`, `fields.tsx`, `workbench.tsx`, `motion-level.tsx`, and the existing app registry are reuse points, not presumed replacements.

## PR / local commit order

1. **PR05-01 Token scope contract** — isolated mapping and tests; review by UI architecture owner.
2. **PR05-02 Workbench keyboard contract** — focused E2E; independent keyboard/a11y acceptance by someone other than the implementer.
3. **PR05-03 Command palette return focus** — focused E2E, same independent keyboard acceptance.
4. **PR05-04 Motion preference contract** — reduced-motion matrix and interruption check; independent motion review.
5. **PR05-05 Architect profiling/optimization** — baseline trace first; architecture owner reviews preservation of graph contracts.
6. **PR05-06 Shell composition** — only after current app baseline and 01 boundary approval; default-full/plugin-off parity and native Tauri gate.
7. **PR05-07 Visual implementation** — use only approved Precision Orbit contract and references; run matched visual regression and a separate independent acceptance pass. The existing native WebView2 release gate remains separately blocked.

Each package can be locally committed/reverted independently. Do not combine packages to hide a failed gate. API, database schema, runtime launcher, and plugin ownership do not change for visual modernization.

## Required release checks

For each touched package run focused typecheck/lint/unit or E2E tests plus the relevant architecture/plugin checks. At the final shell/visual gate run the repository-required lint, typecheck, tests, architecture-check, plugin-contract-check, default-full/plugin-off E2E, visual parity, and actual Tauri acceptance. A browser-only green run cannot substitute for Tauri or persistent-layout acceptance.
