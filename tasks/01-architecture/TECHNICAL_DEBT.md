# Technical debt and actionable findings

**Baseline:** `2804ca3b2e348026b21944e95c2a661af6e70c7f`  
**Priority:** P0 blocks use/data safety; P1 severe/high exposure; P2 meaningful correctness/maintainability; P3 bounded improvement. No P0/P1 evidence was established in this architecture audit.

## TD-01 — Workbench layout update is not atomic compare-and-swap

- **ID:** TD-01 / `T-01`
- **Affected module:** Orion Dev → Architect Workbench, persisted repository layout.
- **Source:** `apps/api/src/development/architect/development-architect.service.ts:242-260`; client revision/serialization path `apps/web/modules-ext/orion-dev/ArchitectWorkbench.tsx:485-515`.
- **Evidence:** `saveLayout` reads the row/revision at lines 245-246, optionally compares the caller token at 247-249, then calls Prisma `update({ where: { id } })` and writes `row.revision + 1` at 253-255. The `where` does not include the expected revision and the increment is based on the earlier read. Two transactions can read revision *n*, both pass expected revision *n*, and the later writer can overwrite the first while also storing revision *n+1*. This conclusion follows from source ordering and read/update predicate; a deterministic concurrent DB reproduction was **UNVERIFIED** (isolated PostgreSQL init was blocked). Nearby authored architecture diagram update already uses `updateMany(where: { id, workspaceId, revision })` plus atomic increment at `apps/api/src/development/architecture/development-architecture.service.ts:41-59`.
- **User impact:** positions and viewport selected in another window/tab may disappear without the stale-write conflict UI; the existing revision may not reveal both writes.
- **Proposed fix:** make update a single atomic CAS on `(id, workspaceId, revision)` and increment in the database; map changed count 0 to the existing typed conflict response. Preserve insert-on-first-save uniqueness semantics. Add a two-writer service/integration test on synthetic fixture and verify frontend conflict/reload behavior.
- **Risks:** conflict status/payload must match current `architectLayout` contract and UI; concurrent first insert still needs unique-key handling. Do not change schema or graph payload.
- **Priority:** P2.
- **Dependencies:** contract check against `packages/shared-types/src/development-architect.ts`; `withUser`/workspace membership must remain; focused isolated DB fixture required. No dependency on other modernization tasks.
- **Acceptance evidence needed:** two concurrent saves using same revision produce exactly one success and one conflict; persisted winning layout has incremented revision once; same-tab behavior remains unchanged.

## TD-02 — Authenticated shell concentrates many independent responsibilities

- **ID:** TD-02
- **Affected module:** Core Application Shell.
- **Source:** `apps/web/app/(app)/layout.tsx:1-1615`; panel composition contracts in `apps/web/lib/panel-registry.ts:170-308` and `apps/web/lib/panel-components.tsx:31-48`.
- **Evidence:** source file is 1615 lines and includes workspace/session context, two Dockview APIs, named-layout storage, panel drag/drop, window detaching, navigation, keyboard shortcuts, extension slots, shell surfaces and render composition. These responsibility clusters are visible in function declarations around lines 156-292, 333-? and shell callbacks around 471-1002; exact latest function boundaries should be rechecked before edits.
- **User impact:** no current runtime failure was established. Broad changes to routing/windowing can have large blast radius and make UI regressions difficult to localize; this is maintainability risk, not a confirmed user-facing defect.
- **Proposed fix:** incremental extraction of isolated hooks/controllers (layout persistence; panel window/detach; navigation history/shortcuts; surface composition) while leaving shell ownership and visible behavior in place. Add characterization tests for opening, moving, detaching, restoring layouts before each extraction.
- **Risks:** stale closures, Dockview lifecycle ordering, saved layouts compatibility, cross-window restoration, disabled modules/plugin slots. Splitting by line count alone would increase indirection without reducing coupling.
- **Priority:** P3.
- **Dependencies:** no preceding rewrite. Start only with observed caller contracts, existing panel/window tests and a testable API boundary; preserve parity under the default-full profile.

## Observed architectural constraints (not classified as defects)

- `apps/api/src/app.module.ts` composes many domain modules and `apps/api/prisma/schema.prisma` is a large shared schema. This is the current modular monolith and shared relational data design; size alone is not proof that splitting services or schemas improves safety/performance. **UNVERIFIED** as an operational bottleneck.
- `architect-analyzer.ts` explicitly uses tolerant regex import extraction (no AST) and caps file scans. This is an intentional approximate visualization contract; do not present it as compiler-grade dependency analysis. Request performance/correctness measurements before changing parser strategy.
- `orion-rust/src/lifecycle.rs::restore_staged_backup` is fail-closed and directs users to the API backup procedure. It is not an invitation to add a second backup system; preserve until a canonical backup ownership decision is accepted.
- Plugin lifecycle/package sandbox and SDK packages are deferred in normative docs; missing implementation is roadmap, not an unapproved implementation task.

## Findings with no audit evidence

No proven data leak, RLS bypass, startup takeover, migration corruption or total-shell crash was established in this pass. This does **not** mean those properties were comprehensively exercised: API integration and security mutation tests were not run against a new isolated PostgreSQL instance.
