# Runtime baseline — Task 01.2

**Status: `RUNTIME_BASELINE_READY`** for the isolated native startup path. This covers startup, local authentication, one native Architect persistence path, API/DB health, and cited selected browser E2E evidence. It is not installer acceptance or an exhaustive all-module native UX sign-off.

## Frozen baseline and checkouts

- Commit: `2804ca3b2e348026b21944e95c2a661af6e70c7f` (`git rev-parse HEAD` in both checkouts).
- Main checkout: branch `experiment/orion-rust-foundation`; primary and audit worktree share the same baseline commit.
- Audit worktree: detached HEAD; package version `0.1.0`, Tauri version `0.2.8`.
- Before/after Git status: no tracked changes and no commits. Existing untracked scratch/research directories remain; see `EVIDENCE_MANIFEST_01_2.json`. Primary checkout user artifacts were not removed or overwritten.

## Native launch evidence

Built the release desktop payload from the frozen commit using `pnpm build:desktop-installer`. Rust runtime, API, Next export, production runtime payload, and Tauri release executable were produced. `orion-desktop.exe` was launched directly from `apps/desktop/src-tauri/target/release/` with staged `runtime/` resources.

The desktop runtime provisioned its own PostgreSQL cluster and profile under `%LOCALAPPDATA%\ORION-Rust-Task01-2`, ran migrations, started the packaged API on `127.0.0.1:14000`, and logged `phase=ready` after about 34 seconds. A live request returned HTTP 200 with `{ "status":"ok", "database":"ok" }`. The native window was independently observed as `ORION Rust` through Windows UI Automation. This is desktop/Tauri evidence, not a browser proxy.

A synthetic local account was registered through the running app. Onboarding created a separate workspace, and the dashboard rendered the signed-in test user's greeting. In Architect, a synthetic diagram with two nodes was edited; the editor displayed “Все изменения сохранены”, and API reads confirmed graph persistence. Settings > Appearance rendered with baseline controls. No production DB or account was used.

Native screenshots: [Dashboard](screenshots/01-2-tauri-dashboard.png), [Architect](screenshots/01-2-tauri-architect.png), [Settings / Appearance](screenshots/01-2-tauri-settings-appearance.png).

After the first native process was no longer running, I relaunched the same release executable with the same isolated profile and explicit runtime paths. The window returned to the workspace chooser with the synthetic account and workspace preserved; API health again returned `ok/database ok`. See [restart screen](screenshots/01-2-tauri-dashboard-after-restart.png). This verifies profile/workspace restoration, not every diagram editor recovery state.

## PostgreSQL and web E2E reconciliation

Agent 04's primary-checkout evidence records 49/49 passing tests in three batches (13 + 19 + 17); see `../04-ux/evidence/*.log`. In this isolated worktree, the same selected suites were run against a separate PostgreSQL cluster at port 55450 and separate E2E API/Web ports 41450/33150. That run produced 48/49 passes; one precision-shell assertion failed. A focused rerun later failed both tests because the page showed the explicit offline message while API health and direct synthetic registration were healthy. The captured output is `evidence/precision-shell-rerun.log`; Playwright context and screenshots are in root `test-results/e2e/precision-shell-*`. The API URL/client-resolution cause is **UNVERIFIED**. This means the worktree did not independently reproduce 49/49; it does not negate the independently verified native Tauri startup.

The E2E helper recreated only the isolated `orion_e2e` database and applied 181 migrations. It never targeted the native app profile, Agent04 database, or production data.

## Packaging limit

The release executable and packaged payload were sufficient to launch and test Tauri. Final installer bundling failed with Windows `os error 32` because a file was held open by another process while the native app was running. Do not treat the NSIS installer as verified. A future packaging pass must close ORION Rust first and rerun the installer build.

## Reproduction

1. Use a dedicated checkout and a new test-only user profile. Do not reuse `%LOCALAPPDATA%\ORION-Rust` or an installed profile. Keep `TEMP`/`TMP` in a writable private scratch directory; default `B:\Temp` was inaccessible to the initialization child process in this environment.
2. For local PostgreSQL/E2E, use `scripts/postgres.mjs` and `scripts/e2e-local.mjs` through project scripts. Set `ORION_PG_DATA` and `ORION_PG_PORT` to isolated paths/ports and keep `DATABASE_URL` plus `APP_DATABASE_URL` on that cluster. Let `scripts/e2e-db.mjs` select only `orion_e2e`. Full PowerShell recipe and safe password extraction are in `ENVIRONMENT_DIAGNOSTICS_01_2.md`.
3. Build release Tauri with `corepack pnpm build:desktop-installer` while no ORION process is running. Confirm the command has completed before launching the produced release binary. Do not change ACL/security policy to make a profile writable: the runtime correctly rejected an inherited shared-group ACL. Use a fresh private `%LOCALAPPDATA%` path.
4. Confirm native profile API via `GET http://127.0.0.1:14000/system/health`; expect status/database `ok`. For shutdown use the application exit path and the project's PostgreSQL/runtime shutdown path, not process-tree force-kill.

## Coverage boundary

Browser E2E coverage is wide but selected, not exhaustive across every registered module or every desktop-only surface. Agent04's 49/49 result is corroborative browser evidence; the audit-worktree result was 48/49 plus the later offline focused rerun. Tauri native capture and persisted-data evidence cover Dashboard, Architect, and Settings Appearance. External provider connections and repository analyzer graph-layout save were not independently exercised here.
