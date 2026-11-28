# Isolated runtime recipe — Task 01.3

This recipe uses the repository's own PostgreSQL, API, Next production server, and Playwright scripts. It never targets the developer database. Run in PowerShell from the repository root.

## Isolated session

Give every concurrent task its own root, PostgreSQL directory, port, and profile. Example values below are the verified Task 01.3 session (`55453`, API `41453`, web `33153`). Check all three listeners before starting. Do not stop a process just because it is named `node`, `postgres`, or `orion-desktop`.

```powershell
$runtimeRoot = Join-Path (Resolve-Path '.').Path 'tasks/01-architecture/.runtime-task-01-3'
$scratch = Join-Path $runtimeRoot 'temp'
New-Item -ItemType Directory -Force -Path $scratch | Out-Null
$env:TEMP = $scratch
$env:TMP = $scratch
$env:ORION_PG_DATA = Join-Path $runtimeRoot 'postgres-data'
$env:ORION_PG_PORT = '55453'
$env:E2E_DATABASE = 'orion_task01_3_e2e'
$env:E2E_API_PORT = '41453'
$env:E2E_WEB_PORT = '33153'

$env:DATABASE_URL = 'postgresql://orion:orion_local_dev@127.0.0.1:55453/orion'
$roleSql = Get-Content 'infra/postgres/init/01-app-roles.sql' -Raw
$appPassword = [regex]::Match($roleSql, "CREATE ROLE orion_app LOGIN PASSWORD '([^']+)'").Groups[1].Value
$env:APP_DATABASE_URL = "postgresql://orion_app:$appPassword@127.0.0.1:55453/orion"

corepack pnpm db:up
```

`TEMP`/`TMP` must point to a writable private scratch directory. The earlier default `B:\Temp` was denied to the initdb child; use the established workaround, not ACL or Windows security changes.

## Full selected E2E set

`test:e2e:local` recreates only `$env:E2E_DATABASE` using the admin/application URLs above, applies migrations, then lets Playwright start its own API and web servers. The API binds loopback. The frontend must be built with the same `E2E_API_PORT` later used by the browser server.

First run builds both packages and records the API origin/build ID:

```powershell
$specs = @(
  'e2e/precision-shell.spec.ts', 'e2e/orion-dev.spec.ts',
  'e2e/architect-layout-concurrency.spec.ts', 'e2e/task-object-context.spec.ts',
  'e2e/layout-recovery.spec.ts', 'e2e/settings-navigation.spec.ts',
  'e2e/tasks-screens.spec.ts', 'e2e/calendar-screens.spec.ts',
  'e2e/documents-screens.spec.ts', 'e2e/notes-screens.spec.ts',
  'e2e/planning-project-notes.spec.ts', 'e2e/goals-atlas.spec.ts',
  'e2e/agent-presence.spec.ts', 'e2e/resources-panel.spec.ts',
  'e2e/lists.spec.ts', 'e2e/lists-inventory.spec.ts', 'e2e/contacts.spec.ts',
  'e2e/pet-care.spec.ts', 'e2e/dashboard-analytics-links.spec.ts',
  'e2e/theme-foundation.spec.ts', 'e2e/view-state-restore.spec.ts',
  'e2e/surfaces.spec.ts', 'e2e/assistant-chat.spec.ts', 'e2e/plugins-ext.spec.ts'
)
corepack pnpm test:e2e:local @specs
```

For sequential repeat runs in the same isolated session, keep the API port and database profile unchanged and use:

```powershell
corepack pnpm test:e2e:local --skip-build @specs
```

The runner rejects absent metadata or a different API origin **before** calling the script that recreates the database. If a desktop/export build replaced `.next`, run without `--skip-build`. Do not insert a literal `--` before the file list.

## Native Tauri profile

Keep the desktop app's runtime profile separate from the E2E PostgreSQL cluster and from any installed/user profile. The Task 01.2 native acceptance profile was `%LOCALAPPDATA%\ORION-Rust-Task01-2`, its API was `127.0.0.1:14000`; its release executable was launched directly from the worktree. Inspect the executable path, window title, listener owner, and `/system/health` independently. Browser E2E does not establish Tauri acceptance.

The currently retained native PID is 456, verified as this worktree's `orion-desktop.exe`; keep it open for the runtime baseline. Do not use `Stop-Process`, `taskkill /IM`, or process-name cleanup.

## Ownership-aware checks and shutdown

Before investigating a listener, resolve its owner and executable:

```powershell
$listener = Get-NetTCPConnection -State Listen -LocalPort $env:E2E_API_PORT -ErrorAction SilentlyContinue
$listener | ForEach-Object {
  Get-CimInstance Win32_Process -Filter "ProcessId = $($_.OwningProcess)" |
    Select-Object ProcessId, ParentProcessId, ExecutablePath, CommandLine
}
```

Playwright owns and reaps the test API/web child processes. For PostgreSQL, stop only the session cluster by reusing its exact directory and port:

```powershell
corepack pnpm db:down
```

Before running `db:down`, confirm `$env:ORION_PG_DATA` and `$env:ORION_PG_PORT` still name this task's private cluster. Keep the data directory as evidence; do not delete it as part of routine shutdown. Never stop another agent's port owner.
