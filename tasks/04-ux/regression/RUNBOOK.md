# Regression runbook

## Scope

The two regression specs live outside the product source and do not change the app, standard E2E suite, or database configuration. The Playwright CLI overrides `testDir` so they run through the existing local E2E launcher.

## Isolated PostgreSQL and backend

Run from repository root in PowerShell. This uses the task-local PostgreSQL data directory on port 55432 and Playwright API/web ports 41400/33110. `test:e2e:local` drops/recreates **only** `orion_e2e`; do not change `E2E_DATABASE` to `orion`.

```powershell
$root = (Resolve-Path '.').Path
$temp = Join-Path $root 'tasks/04-ux/.runtime-temp'
New-Item -ItemType Directory -Force -Path $temp | Out-Null
$env:TEMP = $temp
$env:TMP = $temp
$env:ORION_PG_DATA = Join-Path $root 'tasks/04-ux/.postgres-data'
$env:ORION_PG_PORT = '55432'
corepack pnpm db:up

$env:DATABASE_URL = 'postgresql://orion:orion_local_dev@127.0.0.1:55432/orion'
$roleSql = Get-Content 'infra/postgres/init/01-app-roles.sql' -Raw
$appPassword = [regex]::Match($roleSql, "CREATE ROLE orion_app LOGIN PASSWORD '([^']+)'").Groups[1].Value
$env:APP_DATABASE_URL = "postgresql://orion_app:$appPassword@127.0.0.1:55432/orion"
$env:E2E_API_PORT = '41400'
$env:E2E_WEB_PORT = '33110'

corepack pnpm test:e2e:local --config=tasks/04-ux/playwright.regression.config.ts
```

The local launcher runs `scripts/e2e-db.mjs`, then the Playwright config starts the API with `node dist/main.js` and Next production server. No separate `dev:api` is started. Omit `--skip-build` on a fresh checkout or when `.next`/API build artifacts are missing; use `--skip-build` only when both are current. This matters because a partial Next build can omit `.next/prerender-manifest.json` and fail before any test runs.

### Expected baseline

Before fixes, palette-return-focus and Workbench Enter/Space specs fail at their expected-focus/inspector assertions. The compatibility specs pass. A red baseline is the reproduction; after the two fixes, all regression specs should pass.

### Existing 49-test reference run

The original successful run used the same DB/API/web settings and three batches (first batch built; following two used `--skip-build`):

```powershell
corepack pnpm test:e2e:local e2e/precision-shell.spec.ts e2e/orion-dev.spec.ts e2e/task-object-context.spec.ts e2e/layout-recovery.spec.ts e2e/settings-navigation.spec.ts
corepack pnpm test:e2e:local --skip-build e2e/tasks-screens.spec.ts e2e/calendar-screens.spec.ts e2e/documents-screens.spec.ts e2e/notes-screens.spec.ts e2e/planning-project-notes.spec.ts e2e/goals-atlas.spec.ts e2e/agent-presence.spec.ts e2e/resources-panel.spec.ts
corepack pnpm test:e2e:local --skip-build e2e/lists.spec.ts e2e/lists-inventory.spec.ts e2e/contacts.spec.ts e2e/pet-care.spec.ts e2e/dashboard-analytics-links.spec.ts e2e/theme-foundation.spec.ts e2e/view-state-restore.spec.ts e2e/surfaces.spec.ts e2e/assistant-chat.spec.ts e2e/plugins-ext.spec.ts
```

Do not insert a standalone `--` before Playwright paths. It previously caused the path filters to be ignored and the whole suite to start.

## Stop the test cluster

```powershell
corepack pnpm db:down
```

The task-local PostgreSQL fixture and Playwright temp profile are disposable and separate from normal ORION app data. After the run, stop the cluster with `db:down`; remove `.postgres-data` and `.runtime-temp` only after verifying their resolved paths are under `tasks/04-ux` and no test process is using them. Evidence logs/screenshots remain in `evidence/`.
