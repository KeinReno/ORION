# Runtime Stabilization — Task 01.3

**Final status: `BLOCKED`**  
**Baseline:** `2804ca3b2e348026b21944e95c2a661af6e70c7f`  
**Branch:** `codex/runtime-stabilization-task-01-3`  
**Environment:** Windows interactive desktop; synthetic data only.

## Result

The isolated runtime is reproducible for PostgreSQL + API + production web E2E. The final 50-case suite passed in three consecutive runs. The native release Tauri window is open as `ORION Rust`; its process is PID 456 at `apps/desktop/src-tauri/target/release/orion-desktop.exe`, and `/system/health` returned `status=ok, database=ok`. No other agent process was stopped or modified.

`BLOCKED` remains the correct verdict because the old Task 05.1 offline failures are no longer reproducible but their individual cause was not preserved, and Task 05 has no full `os error 5` native launch trace. The earlier `os error 32` correlates with packaging while the release executable was open, but the exact locked path/owner was not established in that run.

## Confirmed issues and changes

| ID | Evidence and location | Change | Risk / status |
|---|---|---|---|
| RT-01 | A Task 01.2 trace showed browser API requests going to `localhost:14000` with no listener while Playwright's API fixture used `localhost:41450` and returned 200. `apps/web/lib/orion-edition.ts:5-9`, `apps/web/lib/api-base.ts:50-56`, and `scripts/e2e-local.mjs:31-57`. | E2E runner records `.next` API origin + build ID; `--skip-build` rejects missing/mismatched metadata before touching the E2E database. Mismatch guard was exercised with `41454` vs recorded `41453`. | Fixed; no runtime/API contract changed. Old Task 05.1 offline screenshot has no trace to establish whether this was its cause. |
| RT-02 | Synthetic preference PATCH/GET returned 200 and contained `sidebarFolders=[{name:"Моя работа", collapsed:true,...}]`, while screenshot showed only default sidebar group «Работа». `apps/web/app/(app)/layout.tsx:370, 390-439`; `apps/web/lib/sidebar-instances.ts:350-367, 386-412`. | Wait for preferences to finish fetching, then seed legacy folders and default groups in one ordered navigation-state update. | Fixed; verified by `precision-shell.spec.ts` in full E2E runs. |
| RT-03 | Two independent API clients updated the same existing repository layout with `expectedRevision=1`: both returned 200/revision 2; final layout contained only client B's 6,000-node payload. Initial-create race also returned 200/500 due unique constraint. | `DevelopmentArchitectService.saveLayout` now uses `updateMany` filtered by `{id, revision}` and increments revision atomically; concurrent initial unique-key race maps Prisma P2002 to HTTP 409. Diagram-save endpoint was not modified. | Fixed; regression test asserts exactly one 200 and one 409 and one revision increment for update and initial create. |

CAS evidence: pre-fix `initialRevision=1,responseA=200,responseB=200,responseRevisionA=2,responseRevisionB=2,finalRevision=2,finalNodePrefix=b,oneWriterLost=true`; post-fix update `200/409`, revision `1→2`; post-fix initial insert `200/409`, revision `1`.

## Verification

- API build/typecheck: `corepack pnpm --filter @orion/api build` — passed after the CAS change.
- Next production build/typecheck: passed after the navigation fix; `.next` recorded `http://localhost:41453`.
- Focused precision-shell E2E: 2/2 passed after the navigation fix.
- Final selected E2E set: **50/50 × 3 consecutive runs** after all source changes. Logs: `evidence/e2e-final-run-01_3-{1,2,3}.log`.
- Repository layout concurrency regression: passed; log `evidence/layout-concurrency-after-fix-01_3.log`.
- Stale-origin guard: rejected before `scripts/e2e-db.mjs`; `evidence/skip-build-origin-guard-01_3.txt`.
- Native Windows app: visible window title `ORION Rust`, process executable verified, direct health response `ok/ok`. This is native Tauri evidence, separate from browser tests.

## Remaining blockers and certainty

1. **Task 05.1 offline root cause — UNVERIFIED.** Agent 05 repeated all seven focused cases with a fresh production build and isolated database: 7/7 passed, browser/API routes returned 200, and no offline state reproduced. The old failed run's trace/log needed to identify its exact cause was not retained. Do not attribute those five failures to RT-01.
2. **Tauri `os error 5` — UNVERIFIED.** Task 05's report states that a debug build failed twice in `WebviewWindowBuilder`; it has no full process snapshot or stack trace. The separate release build currently starts a native window, narrowing the issue to an unisolated environment/build seam but not proving which one.
3. **Installer `os error 32` — PARTIALLY VERIFIED.** Task 01.2 recorded failure during NSIS packaging while the release app was running. This worktree confirms that PID 456 owns the exact release executable path. The process/file-lock explanation is a strong inference; the old failing file path and handle were not captured, and installer packaging was not rerun in this task.

No Windows security control was disabled. No ACL was broadened. The isolated E2E PostgreSQL cluster used port 55453 and a private task data directory; native profile/API used their separate profile and port 14000. E2E API/Web children were owned by Playwright and exited at run end. PostgreSQL is stopped only with the same `ORION_PG_DATA` + `ORION_PG_PORT` pair; data files are retained.

## Git boundary

No commit, push, merge, reset, or user-change cleanup was performed. Product code changes are limited to the E2E build guard, the navigation initialization order, and repository-map layout persistence plus its regression test. Existing `.tmp-runtime-audit-esbuild.exe` and prior research artifacts remain untouched.
