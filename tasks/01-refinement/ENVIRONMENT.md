# Эталон 01 — окружение сборки и тестов на этой машине (2026-11-29)

Зафиксировано при стабилизации ORION Rust (см. `tasks/ORION_REFINEMENT_EXECUTION.md`).

## Проблема 1: corepack отсутствует в PATH

В среде исполнения есть только `node`/`npm` (Kimi runtime, `D:\KimiData\...\bin`).
Системной установки Node.js с corepack нет. Штатные скрипты проекта
(`scripts/e2e-local.mjs`, `scripts/e2e-db.mjs`) вызывают `corepack` напрямую.

**Решение:** corepack 0.36.0 установлен в `B:\orion-tools\node_modules\corepack`,
shim-обёртки — в `B:\orion-tools\bin` (`corepack` + `corepack.cmd`). Перед любыми
командами проекта:

```bash
export PATH="/b/orion-tools/bin:$PATH"
```

Для cmd/PowerShell: `set PATH=B:\orion-tools\bin;%PATH%`.

## Проблема 2: сторонний AV блокирует esbuild.exe из пользовательского профиля

На машине активны Kaspersky и COMODO. `esbuild.exe`, запущенный из
`C:\Users\Reno\...` (node_modules), не может читать каталоги пользовательского
профиля: `Cannot read directory "../..": Access is denied`. Тот же бинарник,
скопированный в `B:\orion-tools\esbuild.exe`, работает штатно. Блокировка
проявляется динамически (между двумя прогонами тестов) и ломает unit-тесты
(orion-ext, platform-map), сборки Next.js/Vite.

**Решение без отключения защиты:** стабильная копия того же бинарника и переменная:

```bash
export ESBUILD_BINARY_PATH='B:\orion-tools\esbuild.exe'
```

(поддерживается JS API esbuild; действует на всех потребителей в дереве процессов).

Постоянная альтернатива — исключение `esbuild.exe` в настройках AV (требует
прав администратора и решения владельца машины).

## Проблема 3: fs.rmSync(recursive) падает EPERM на read-only файлах

Windows + Node 24: `fs.rmSync(dir, { recursive: true })` падает `EPERM`,
не удалив ничего, если в дереве есть read-only файлы (объекты git read-only).
Исправлено в тесте `apps/api/src/development/architect/architect-ref.test.ts`
(chmod-толерантное удаление). При появлении новых «зависших» временных
git-каталогов искать ту же причину.

## Изолированный PostgreSQL для прогонов

```bash
export ORION_PG_PORT=54337
export ORION_PG_DATA="C:\Users\Reno\Desktop\ORION-Rust\tasks\01-refinement\.runtime-pg"
node scripts/postgres.mjs up   # старт;  down — остановка
```

E2E (порты 4100/3110, БД `orion_e2e` пересоздаётся):

```bash
# Пароли берутся из apps/api/.env (DATABASE_URL / APP_DATABASE_URL) —
# сами значения сюда не копировать, в репо они не коммитятся.
export E2E_API_PORT=4100 E2E_WEB_PORT=3110
export E2E_DATABASE_URL="$(node -e "process.stdout.write(require('fs').readFileSync('apps/api/.env','utf8').match(/^DATABASE_URL=(.*)$/m)[1].replace(/^\"|\"$/g,'').replace(/\/orion[^/]*$/,'/orion_e2e'))")"
export E2E_APP_DATABASE_URL="$(node -e "process.stdout.write(require('fs').readFileSync('apps/api/.env','utf8').match(/^APP_DATABASE_URL=(.*)$/m)[1].replace(/^\"|\"$/g,'').replace(/\/orion[^/]*$/,'/orion_e2e'))")"
export DATABASE_URL="$E2E_DATABASE_URL" APP_DATABASE_URL="$E2E_APP_DATABASE_URL"
node scripts/e2e-db.mjs   # если упал на corepack — см. проблему 1:
                          # выполнить DROP/CREATE вручную и
                          # (cd apps/api && corepack pnpm exec prisma migrate deploy)
npx playwright test <specs…>
```

Web-сборка для e2e должна указывать API того же origin:
`NEXT_PUBLIC_API_URL=http://localhost:4100 corepack pnpm --filter @orion/web build`.

Пароли выше — dev-only из репозитория (`infra/postgres/init/01-app-roles.sql`,
docker-compose), не секреты.
