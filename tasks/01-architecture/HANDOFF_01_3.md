# Task 01.3 handoff

## Runtime and test ownership

- Continue on `codex/runtime-stabilization-task-01-3`, based at `2804ca3b2e348026b21944e95c2a661af6e70c7f`.
- Use the isolated PowerShell recipe in `ENVIRONMENT_STABILIZATION_01_3.md`. Current E2E evidence uses PostgreSQL 55453, database `orion_task01_3_e2e`, API 41453, web 33153.
- Final full browser run results and raw API logs are `evidence/e2e-final-run-01_3-{1,2,3}.log`: 50/50 each after all source changes. The selected run includes Architect concurrency regression coverage.
- Current native Tauri is the open window `ORION Rust` at PID 456. Check path/owner before any close/rebuild action; do not stop by image name.

## Code touched

- `scripts/e2e-local.mjs`: marker protects `.next` from being reused with the wrong E2E API origin. The guard runs before E2E database recreation.
- `apps/web/app/(app)/layout.tsx`: navigation migration waits for preferences and applies legacy folders before default groups.
- `apps/api/src/development/architect/development-architect.service.ts`: only repository-map layout saves use atomic revision compare-and-swap; the diagram-save endpoint was not changed.
- `e2e/architect-layout-concurrency.spec.ts`: two independent API clients assert that exactly one concurrent writer wins for both initial row creation and update.

## Remaining work before claiming `RUNTIME_STABLE`

1. Obtain a preserved trace/process snapshot for the old Task 05.1 offline failures. Agent 05's fresh rerun passed 7/7, so the prior individual cause remains unknown.
2. Reproduce Task 05's Tauri debug `os error 5` with the exact command, process token/session, full Rust tracing, and the process tree. The current release window is positive native evidence, not an explanation of that failure.
3. Capture the exact file path/owning PID for the earlier installer `os error 32`; package only with a verified process-ownership and staged-file plan.

Do not attribute Task 05.1 offline failures to the stale `.next` found in Task 01.2; that is a separate, proven mismatch. Do not change database schema or the Architect diagram revision contract as part of this handoff.
