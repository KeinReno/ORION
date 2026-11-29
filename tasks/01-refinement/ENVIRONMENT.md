# Эталон 01 — диагностика окружения сборки и тестов Windows (2026-11-29)

Зафиксировано при стабилизации ORION Rust (см. `tasks/ORION_REFINEMENT_EXECUTION.md`).

## Проблема 1: corepack отсутствует в PATH

В одном из проверенных контекстов были доступны только `node`/`npm`; системной
установки Node.js с corepack не было. Штатные скрипты проекта
(`scripts/e2e-local.mjs`, `scripts/e2e-db.mjs`) вызывают `corepack` напрямую.

**Решение:** Corepack 0.36.0 установлен в отдельном доступном каталоге вне
workspace, shim-обёртки добавлены в `PATH`. Укажите фактический каталог через
переменную `ORION_TOOLS`:

```bash
export PATH="$ORION_TOOLS/bin:$PATH"
```

Для cmd/PowerShell: `$env:PATH = "$env:ORION_TOOLS\bin;$env:PATH"`.

## Проблема 2: отказ доступа при запуске esbuild.exe из node_modules

В одном Windows-контексте `esbuild.exe`, запущенный прямо из `node_modules`,
возвращал `Cannot read directory "../..": Access is denied`. Тот же бинарник,
скопированный в отдельный разрешённый каталог на другом томе, работал штатно.
Точный источник ограничения не установлен; это не доказывает, какая именно
системная политика/фильтр отказал. Сбой затрагивал unit-тесты (`orion-ext`,
`platform-map`) и сборки Next.js/Vite.

**Решение без отключения защиты:** стабильная копия того же бинарника и переменная:

```bash
export ESBUILD_BINARY_PATH="$ORION_TOOLS/esbuild.exe"
```

(поддерживается JS API esbuild; действует на всех потребителей в дереве процессов).

Не отключайте защитные механизмы и не добавляйте исключения безопасности без
отдельного решения владельца среды.

## Проблема 3: fs.rmSync(recursive) падает EPERM на read-only файлах

Windows + Node 24: `fs.rmSync(dir, { recursive: true })` падает `EPERM`,
не удалив ничего, если в дереве есть read-only файлы (объекты git read-only).
Исправлено в тесте `apps/api/src/development/architect/architect-ref.test.ts`
(chmod-толерантное удаление). При появлении новых «зависших» временных
git-каталогов искать ту же причину.

## Изолированный PostgreSQL для прогонов

```bash
export ORION_TEST_ROOT="/path/to/isolated-test-root"
export ORION_PG_PORT=54337
export ORION_PG_DATA="$ORION_TEST_ROOT/postgres"
node scripts/postgres.mjs up   # старт;  down — остановка
```

E2E (порты 4100/3110, БД `orion_e2e` пересоздаётся):

```bash
# E2E helper удалит и пересоздаст только БД, указанную этими URL.
# Берите значения из локального dev .env только после проверки, что оба URL
# указывают на loopback и имя БД будет orion_e2e; иначе задайте локальные URL
# вручную и не запускайте сценарий против пользовательской/производственной БД.
export E2E_API_PORT=4100 E2E_WEB_PORT=3110
export E2E_DATABASE_URL="$(node -e "process.stdout.write(require('fs').readFileSync('apps/api/.env','utf8').match(/^DATABASE_URL=(.*)$/m)[1].replace(/^\"|\"$/g,'').replace(/\/orion[^/]*$/,'/orion_e2e'))")"
export E2E_APP_DATABASE_URL="$(node -e "process.stdout.write(require('fs').readFileSync('apps/api/.env','utf8').match(/^APP_DATABASE_URL=(.*)$/m)[1].replace(/^\"|\"$/g,'').replace(/\/orion[^/]*$/,'/orion_e2e'))")"
export DATABASE_URL="$E2E_DATABASE_URL" APP_DATABASE_URL="$E2E_APP_DATABASE_URL"
node scripts/e2e-db.mjs   # если упал на corepack — см. проблему 1:
                          # выполнить DROP/CREATE вручную и
                          # (cd apps/api && corepack pnpm exec prisma migrate deploy)
npx playwright test <specs…>
```

Перед `e2e-db.mjs` проверьте только hostname и имя базы в обоих URL; не выводите
и не сохраняйте URL целиком, поскольку он содержит credentials.

Web-сборка для e2e должна указывать API того же origin:
`NEXT_PUBLIC_API_URL=http://localhost:4100 corepack pnpm --filter @orion/web build`.

В этом журнале нет значений паролей; подключение использует локальные
development credentials из проекта и только disposable database. Не задавайте
путь к пользовательской или производственной БД.
