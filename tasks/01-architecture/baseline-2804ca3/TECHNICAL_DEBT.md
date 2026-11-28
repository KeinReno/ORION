# Technical debt and actionable findings

**Baseline:** `2804ca3b2e348026b21944e95c2a661af6e70c7f`  
**Priority:** P0 blocks use/data safety; P1 severe/high exposure; P2 meaningful correctness/maintainability; P3 bounded improvement. The 2026-11-28 follow-up did not reproduce the database race at runtime because PostgreSQL could not be initialized. Source evidence supports a P2 lost-layout-update risk; operational likelihood is UNVERIFIED.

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

## Follow-up verification — 2026-11-28

### TD-01 reassessment — source race confirmed, runtime reproduction blocked

- **Module:** Architect / Orion Dev code-map layout persistence.
- **Source:** `apps/api/src/development/architect/development-architect.service.ts:242-260`; caller `apps/web/modules-ext/orion-dev/ArchitectWorkbench.tsx:485-515`; contract `packages/shared-types/src/development-architect.ts:98-106`; transaction wrapper `apps/api/src/common/prisma.service.ts:43-55`.
- **Evidence:** service runs within a transaction and sets the RLS user context; it reads the layout/revision at 246, conditionally compares the optional expected revision at 247-249, then updates by primary key alone and writes `row.revision + 1` at 253-255. There is no revision predicate on that update. Two writers that both read revision `n` can both pass and overwrite one another while storing `n+1`. Browser client sends its local revision and serializes saves only within one mounted client; separate windows have independent queues. Existing 409/412 UI handling reloads after a conflict, but the current service does not make the contested write atomic. The API endpoint is `PUT .../:repositoryId/layout`, guarded by user auth and `orion-dev.development_import.update` (`development-architect.controller.ts:55-63`).
- **Runtime result:** **BLOCKED**. Both project launch and direct `initdb` fail before the DB/API starts. No two-window/client request was sent; initial/final revisions and actual HTTP status were not observed. No numerical loss probability is supportable. Scenario is possible from source, but trigger rate is **UNVERIFIED**.
- **User impact:** when the same code map is repositioned or zoomed in two windows, the last committed payload may silently replace the other window's positions/viewport; generated code analysis is recomputed, so this is layout metadata rather than source files or authored graph contents.
- **Revised priority:** **P2**. Data loss is bounded to reconstructible layout state and only competing edits; frequency has not been measured. Raise to P1 only if live evidence shows frequent/non-recoverable user data loss.
- **Proposed correction:** implement compare-and-swap with `updateMany({ where: { id, workspaceId, revision: expectedRevision }, data: { nodes, viewport, revision: { increment: 1 } } })`; accept success only for count 1. A count of 0 maps to the existing typed revision-conflict contract and returns the latest revision. Preserve membership/repository checks inside `withUser`; keep the transaction-local RLS context. Initial create uses revision 0 as the expected absent state and handles unique-key races as conflict/reload. Inventory any clients omitting `expectedRevision` before making it required; absence of a token cannot provide stale-client protection.
- **Risks:** controller/shared-type compatibility if the optional token becomes required; unique-create conflict mapping; the existing UI auto-reload may replace unsaved local positions unless it preserves/exports the draft; don't conflate this layout row with authored ArchitectureCanvas data or workflow graph state.
- **Dependencies:** disposable PostgreSQL baseline and user fixture; API integration test at the service/database seam; frontend conflict-state test; client inventory for optional-token compatibility.
- **Regression specification:** in a fresh synthetic workspace/repository, have independent client A and B read revision `n`; send two barrier-coordinated PUTs with different node positions and the same `expectedRevision=n`. Assert exactly one success and one typed conflict, final revision `n+1`, and stored payload equals the winner. Then send the stale payload again and assert conflict with no DB change. Add two simultaneous first-save requests against absent row/revision 0 and assert one creation plus one conflict (never duplicate or silent replace). Verify UI conflict reload keeps/reports local unsaved values and never labels an overwrite as saved. Run under the production API role/RLS fixture, not a superuser.

### TD-02 — Windows initdb launch/ACL blocker (environment-level, not application data)

- **Module:** test runtime bootstrap (`scripts/postgres.mjs:111-117`, consumed by `scripts/orion-rust-dev.mjs`).
- **Evidence:** on an isolated C: NTFS scratch path owned by the current user, PowerShell created the directory and wrote a probe file. Bundled PostgreSQL 16.14 `initdb` failed either creating a new child directory (`could not create directory ... Permission denied`) or changing permissions on an empty pre-created directory (`could not change permissions ... Permission denied`). Redirecting `TEMP/TMP` did not change the error. The normal launcher reproduced it with isolated `ORION_PG_DATA` and port 55446. No production/user database path was used. Windows Defender event query found no CFA block event; an exact enforcement component is **UNVERIFIED**.
- **User impact:** dev startup cannot bring up Postgres, so migrations/API/authenticated application behavior cannot be exercised through the standard path in this host context.
- **Proposed correction:** no product-code fix is justified by the current evidence. Provide a supported isolated Windows execution context with normal owner ACL operations, or use a separately provisioned disposable database that the user explicitly identifies as test-only; retain system security protections. Keep launcher behavior unchanged until the OS-level denial is localized.
- **Risk:** bypassing the host restrictions or silently switching to the existing `%LOCALAPPDATA%\ORION-Rust`/stock DB could touch user data; not acceptable for this audit.
- **Priority:** **P1** for audit/dev-environment availability; no production runtime outage inferred.
- **Dependencies:** Windows execution context/ACL diagnosis, then isolated PostgreSQL initialization.

### TD-03 — Tauri dev config references absent resource directory

- **Module:** desktop shell build (`apps/desktop/src-tauri/tauri.conf.json:34`).
- **Evidence:** stock `tauri dev` reached the native build script but failed with `resource path 'resources' doesn't exist`. A research-only CLI config overlay with `bundle.resources=null` allowed the same Tauri debug application to compile and open; source configuration was not modified. Packaged installer/resource generation behavior was not tested.
- **User impact:** source checkout's unmodified Tauri dev command cannot launch in this checkout state; release asset correctness is unknown.
- **Proposed correction:** confirm the intended pre-dev resource staging contract or add a documented development config/prepare step that leaves bundle resources intact for release. Do not change the config based on the debug-only workaround.
- **Risk:** removing resources from bundle could omit runtime payload; a dev-only workaround is not package acceptance.
- **Priority:** **P2**.
- **Dependencies:** establish actual resource generator and installer acceptance test.

No proven data leak, RLS bypass, startup takeover, migration corruption or total-shell crash was established in this pass. This does **not** mean those properties were comprehensively exercised: API integration and security mutation tests were not run against a new isolated PostgreSQL instance.
