# Architect concurrency report — Task 01.2

## Verdict

The previously suspected silent overwrite in the **authored diagram graph** was not reproduced. At the frozen baseline the API already uses compare-and-swap (CAS), and live independent-client requests produced one successful write and a conflict for the other writer. No production data was touched and no code was changed.

## Exact request path and transaction boundary

- Route: `PUT /workspaces/:workspaceId/development/architect/diagrams/:diagramId`, registered in `apps/api/src/development/architecture/development-architecture.controller.ts:18,44-52`.
- Handler delegates to `DevelopmentArchitectureService.update`.
- `apps/api/src/common/prisma.service.ts:43-57` wraps `withUser` in a Prisma `$transaction`, sets transaction-local `app.current_user_id`, and invokes the callback. RLS context and the update share this transaction.
- `apps/api/src/development/architecture/development-architecture.service.ts:41-57` reads current diagram, returns conflict when `current.revision !== expectedRevision`, validates repository references, then executes `updateMany` with `where: { id, workspaceId, revision: expectedRevision }`; it increments revision atomically and returns conflict unless exactly one row changed.
- Persisted entity is `DevelopmentArchitectureDiagram`, table `development_architecture_diagrams`, with integer revision (`apps/api/prisma/schema.prisma:4872-4887`).

The pre-read check alone would race, but the subsequent conditional SQL update closes that race. Transaction isolation is not relied on as the CAS mechanism; the revision predicate and affected-row count are decisive.

## Live test

A fresh synthetic account and workspace were registered on the native local API. A synthetic diagram was initialized at revision 2. Two independent HTTP clients were released together with distinct graph/name payloads and the same `expectedRevision=2`:

| Client | HTTP result | Meaning |
|---|---:|---|
| 1 | 200 | CAS winner; returned revision 3 |
| 2 | 409 | CAS loser; response says the diagram changed during save and asks the user to refresh/retry |

Final read: revision 3, name/node `Window 1`, revision delta +1. No silent overwrite was observed. A wider burst of 32 independent clients returned 1 × 200 and 31 × 409; final revision remained 3, delta +1. Redacted results are in `evidence/architect-concurrency-results.json`.

**Data-loss likelihood for authored diagram graph at this baseline:** low for concurrent same-revision writes through this endpoint; the losing editor receives an explicit conflict. This does not establish how every frontend surfaces or resolves conflicts, nor does it cover every Architect persistence path.

## Separate repository layout path

Do not conflate authored graph diagrams with repository analyzer saved node positions. `DevelopmentArchitectService.saveLayout` (`apps/api/src/development/architect/development-architect.service.ts:242-259`) reads a layout revision, optionally compares the caller's revision, then updates by id and writes `row.revision + 1`; unlike the diagram service, this method does not visibly include `revision: expectedRevision` in the update predicate or check changed-row count. This is a **code-level risk signal**, not a reproduced defect: no synthetic repository/layout fixture was registered in this audit.

### Finding record — `OR-ARCH-LAYOUT-01` (UNVERIFIED, proposed P2)

- **Module:** Architect repository analyzer layout persistence (node positions/viewport), not authored diagram graph.
- **Path/lines:** `apps/api/src/development/architect/development-architect.service.ts:242-259`.
- **Evidence:** source read/check at lines 247–259 followed by update where `id` only and `revision: row.revision + 1`; no live repository-backed concurrency test was possible in this run. This is not proof of an observed lost update.
- **User impact if the race is confirmed:** two repository-map editors saving the same revision could accept both writes and hide one user's node positions/viewport without a conflict.
- **Proposed correction:** conditional database compare-and-swap using `(id, workspaceId, expectedRevision)` and atomic revision increment; return a stable 409 when no row matches. Preserve RLS/membership/repository checks and existing create semantics.
- **Risk:** require a repository fixture; changes must preserve workspace isolation, layout creation and editor conflict/draft behavior. Avoid changing the separate authored-diagram API that already passes CAS.
- **Priority:** P2 proposal, contingent on reproduction and confirmation this endpoint is in scope.
- **Dependencies:** synthetic repository creation/registration; two-client API test; UI conflict presentation/draft recovery acceptance.

## If layout CAS is confirmed in scope

Candidate change specification (not implemented):

1. Require/retain `expectedRevision` when updating an existing layout.
2. Keep membership, repository ownership checks and RLS inside the existing `withUser` transaction.
3. Replace update-by-id with one conditional update on `(id, workspaceId, revision=expectedRevision)` and increment revision in SQL.
4. If affected rows != 1, return the stable module 409 conflict envelope including current revision (or read current revision inside the transaction for the response).
5. Preserve create semantics for absent rows and define simultaneous first creates using the existing unique key `(workspaceId, repositoryId)`.

Required regression set: two clients with the same revision -> exactly one 200 and one 409; final revision increments once and exactly one payload is stored; stale sequential write -> 409; fresh sequential write -> next revision; workspace isolation and RLS remain intact; simultaneous first-create -> one stable winner/conflict without duplicate layout. Add a UI test that ensures the losing editor reports conflict and preserves a recoverable local draft instead of showing saved.

No CAS change to authored diagram service is recommended by this evidence.
