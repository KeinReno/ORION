# Environment diagnostics — Task 01.2

Baseline: `2804ca3b2e348026b21944e95c2a661af6e70c7f`, Windows desktop session, 2026-11-28. All database data described here is synthetic and isolated.

## Failure cause and successful boundary

- Initial default `TEMP`/`TMP` resolved to `B:\Temp`; `initdb` child writes were denied there. The observed failure was an access/path boundary, not an invalid PostgreSQL payload.
- The audit worktree task scratch inherited `CodexSandboxUsers` read/execute, while the signed-in user/System/Admin had full control. The main checkout task folder had additional explicit ACL entries for a restricted execution identity. This ACL difference is observed; its relationship to the denied `initdb` child token is **INFERENCE**, not a proven AppLocker/Defender rule.
- A first native runtime profile on a Desktop task path was rejected by the app with: “Существующий каталог имеет разрешение для общей группы; отказ без изменения ACL.” This is an explicit safe refusal. No ACL or security feature was weakened.
- Moving the native test profile to a new private `%LOCALAPPDATA%\ORION-Rust-Task01-2` path allowed native PostgreSQL initialization, migrations, API startup, and Tauri startup. A separate E2E PostgreSQL cluster initialized at `C:\Users\Reno\Desktop\ORION-Rust\tasks\01-architecture\.runtime-task-01-2\postgres-data` after redirecting `TEMP`/`TMP` to that task's scratch temp path.
- The dedicated E2E PostgreSQL server used port 55450; the native packaged runtime had its own cluster on 55442 and API on 14000. The prior Task04 server was not reused. Existing listeners on 41400/33110 caused a collision; the audit reroute used 41450/33150 and did not kill existing processes.

## Safe Team E2E recipe (PowerShell)

Run from a clean main checkout. Ensure ports are free first. Variables below are process-local and the password is read from the repository's local role initializer rather than printed or committed.

```powershell
$taskRoot = (Resolve-Path '.').Path
$tempRoot = Join-Path $taskRoot 'tasks/04-ux/.runtime-temp'
New-Item -ItemType Directory -Force -Path $tempRoot | Out-Null
$env:TEMP = $tempRoot
$env:TMP = $tempRoot
$env:ORION_PG_DATA = Join-Path $taskRoot 'tasks/04-ux/.postgres-data'
$env:ORION_PG_PORT = '55432'
corepack pnpm db:up

$env:DATABASE_URL = 'postgresql://orion:orion_local_dev@127.0.0.1:55432/orion'
$roleSql = Get-Content 'infra/postgres/init/01-app-roles.sql' -Raw
$appPassword = [regex]::Match($roleSql, "CREATE ROLE orion_app LOGIN PASSWORD '([^']+)'").Groups[1].Value
$env:APP_DATABASE_URL = "postgresql://orion_app:$appPassword@127.0.0.1:55432/orion"
$env:E2E_API_PORT = '41400'
$env:E2E_WEB_PORT = '33110'

corepack pnpm test:e2e:local e2e/precision-shell.spec.ts e2e/orion-dev.spec.ts e2e/task-object-context.spec.ts e2e/layout-recovery.spec.ts e2e/settings-navigation.spec.ts
corepack pnpm test:e2e:local --skip-build e2e/tasks-screens.spec.ts e2e/calendar-screens.spec.ts e2e/documents-screens.spec.ts e2e/notes-screens.spec.ts e2e/planning-project-notes.spec.ts e2e/goals-atlas.spec.ts e2e/agent-presence.spec.ts e2e/resources-panel.spec.ts
corepack pnpm test:e2e:local --skip-build e2e/lists.spec.ts e2e/lists-inventory.spec.ts e2e/contacts.spec.ts e2e/pet-care.spec.ts e2e/dashboard-analytics-links.spec.ts e2e/theme-foundation.spec.ts e2e/view-state-restore.spec.ts e2e/surfaces.spec.ts e2e/assistant-chat.spec.ts e2e/plugins-ext.spec.ts

corepack pnpm db:down
```

`test:e2e:local` runs `scripts/e2e-db.mjs`: it recreates only `orion_e2e` and migrates it. Playwright starts `node dist/main.js` and the Next production server itself. Do not insert a literal `--` before file paths; a previous attempt changed Playwright argument interpretation and ran the entire suite. In Task01.2, fresh ports 41450/33150 were needed because the default E2E ports were already listening. Reuse `--skip-build` only when the frontend build used the same `NEXT_PUBLIC_API_URL` port and environment.

## Native profile and security

The direct native executable started its own embedded PostgreSQL and API from the staged release runtime. Use a new per-run profile directory with user-only ACL. The runtime rejects broad inherited group permissions rather than silently rewriting ACLs; preserve that guard. Do not use or point any test URL at the developer/installed database.

## Verified / inference / blocked

- **Verified:** access denied at default `B:\Temp`; secure worktree scratch ACL differs from main checkout scratch; native profile guard rejects broad group access; private LocalAppData profile succeeds.
- **Inference:** sandbox token ACL restrictions explain why `initdb` child writes differ between checkout roots. No evidence establishes an OS security product block.
- **UNVERIFIED:** cause of browser UI offline state in the focused worktree rerun even though direct API health and synthetic auth succeeded.
- **BLOCKED:** final NSIS installer bundle while the launched app held a file (`os error 32`). Direct release Tauri executable launched and passed health, so this did not block native runtime baseline verification.
