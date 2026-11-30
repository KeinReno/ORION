# Task 01 — Integration & CI Recovery

Дата: 2026-11-29 (Europe/Moscow)

## Вердикт: INTEGRATION_READY

Текущий integration candidate содержит PR #111 и PR #112, исправление Linux build-time API origin и уточнённый extensions-folder E2E. Hosted CI run `46324745576` на SHA `a781cb83e266a7e28b4c421722822c86b3226b33` прошёл все Linux quality gates, unit, integration, Playwright smoke/parity (`183 passed`, `2 skipped`) и desktop static export; дополнительно на точном checkout прошёл `pnpm module-registry --check`. `INTEGRATION_READY` относится к этому Linux integration baseline; это не release-candidate или Windows native acceptance. Целевая ветка не изменена, merge и force-push не выполнялись.

## Git baseline

- Branch: `codex/task-01-integration`
- Target `experiment/orion-rust-foundation`: `38b8d70f2fce1bb43e0d8416cafb6c62e8039b35`
- PR #111: `fe71a9f8624cd6918cf7eecc660a0c7239ac9748`
- PR #112: `a19972b45ebbd1bdbc58cdfa2536f4eec197960e`
- Integration commit: `1ad474036e81b4e91e6b2e0fd7220369b8d24f49`
- После `git fetch origin` оба PR SHA проверены предками integration commit (`git merge-base --is-ancestor` exit 0). История линейная, merge-коммитов не добавлял.
- Git status после commit был чистым; исходный пользовательский dirty worktree и active worktrees/runtimes других агентов не затронуты. В собственной integration branch изменён один перечисленный CI lint path под ownership Agent 04 (`tasks/04-ux/regression/accessibility-modes.spec.ts:34`); точечный diff передан Agent 04 на review, согласование ещё не получено. Других owned paths агентов не менял.

## Изменённые пути

1. `eslint.config.mjs`: узкий CommonJS override `@typescript-eslint/no-require-imports: off` только для `tasks/01-refinement/run-tauri-dev.cjs` и `tasks/05-engineering/technical-poc/harness/**/*.cjs`. Глобальное правило не отключалось.
2. `tasks/01-refinement/architect-perf-stage04.mjs:36`: пустой `catch` PerformanceObserver получил поясняющий комментарий; сбор метрики остаётся best-effort.
3. `tasks/04-ux/regression/accessibility-modes.spec.ts:34`: из regex удалено избыточное экранирование `/`.

## Проверка CI и lint finding

GitHub [run #46246300829](https://github.com/KeinReno/ORION/actions/runs/46246300829) и [run #46247278795](https://github.com/KeinReno/ORION/actions/runs/46247278795) были Failure в `quality`; оба прекратились на lint с 10 errors. Аннотации показывают CommonJS `require`, `no-useless-escape`, `no-empty`. Ещё одно предупреждение `no-explicit-any` в `tasks/05-engineering/technical-poc/harness/app/page.tsx:16` осталось. На текущем code candidate `1ad4740` полный `corepack pnpm lint` завершился exit 0: 0 errors, 1 существующее предупреждение.

**CI-01 — ESLint gate**: scope — перечисленные семь исследовательских файлов; evidence — оба GitHub run, источник и строки отражены выше; влияние — quality job и все следующие CI gates блокировались; исправление — узкий `.cjs` override плюс две синтаксические правки; риск — исключение ограничено CommonJS scripts, поведение runtime не меняется; приоритет P1; зависимости — повторный lint на финальном SHA и GitHub Linux Actions.

GitHub PR [#111](https://github.com/KeinReno/ORION/pull/111) и [#112](https://github.com/KeinReno/ORION/pull/112) остаются открытыми. После нашего fetch их refs не изменились. PR #112 head включает PR #111.

## Gate ledger на SHA `1ad474036e81b4e91e6b2e0fd7220369b8d24f49`

| Gate | Результат | Свидетельство / граница |
|---|---|---|
| `pnpm lint` | PASS, полный post-commit rerun exit 0 | 0 errors; одно существующее warning `technical-poc/harness/app/page.tsx:16`; scoped ESLint для 7 затронутых файлов также exit 0 |
| `pnpm typecheck` | PASS | после `pnpm db:generate` |
| `pnpm architecture-check` | PASS | локальный run на candidate |
| `pnpm paths:check` | PASS | повторно: no-absolute-paths OK, 1533 files |
| `pnpm module-docs:check` | PASS | повторно: Module docs OK |
| `pnpm platform-map:check` | PASS | локальный run на candidate |
| `pnpm plugin-contract-check` | PASS | 1 file, 11 tests |
| `pnpm module-registry --check` | PASS | manifests valid/generated files current |
| `pnpm test:unit` | INCONCLUSIVE / failures | два локальных прогона завершились timeout/worker failures и отдельными долгими тестами; не считать чужое сообщение 2192/2192 своей приёмкой |
| `pnpm test:integration` | BLOCKED before tests | `db:up` не прошёл на новом D: data dir (initdb permission error); повторный старт ранее успешного изолированного кластера завершился ошибкой восстановления PostgreSQL, см. ENV-01 ниже |
| `pnpm build` | PASS | web production build, Next 14.2.35, 60 pages; output через junction в собственный изолированный каталог на D: |
| UX regression Playwright | PASS 8/8 | config `tasks/04-ux/playwright.regression.config.ts`; isolated API :41671/web :33171/DB `orion_task01_e2e`; keyboard selection, palette focus/dismiss, accessibility modes |
| Full E2E | BLOCKED / 6 failures, no final summary | локальный full-e2e log в изолированном D: evidence каталоге; список ниже |
| default-full/plugins-off parity | PARTIAL | эти flows включены в incomplete full suite, полный profile gate не закрыт |
| Tauri native/installed | NOT RUN | browser tests не подтверждают desktop |
| Linux CI | BLOCKED | Windows-only локальная среда; push/dispatch не разрешены |

Собственный E2E environment: disposable cluster dir на D:, port 55761; API 41671; web 33171; disposable DB `orion_task01_e2e`. После остановки нашего run listeners на этих портах проверены отсутствующими. На момент run C: имел около 1.2 GB свободно, D: около 326 GB. Тестовые credentials здесь не записаны.

**ENV-01 — local PostgreSQL init/start**: `scripts/postgres.mjs:110-120, 196-201, 220-228`; на новом disposable каталоге на D: штатный embedded `initdb` сообщил `could not change permissions ... Permission denied`. Read-only диагностика показывает NTFS/Healthy и inherited Full ACL для владельца каталога, поэтому root cause остаётся `UNVERIFIED` (ACL/OS API/защитный фильтр не различены). Без изменения ACL повторно проверен только принадлежащий этой задаче кластер: его `postgres.log` говорит, что процесс был terminated with exception `0x40010004` во время `COMMIT`, затем startup recovery остановился. `pg_ctl` завершился ошибкой; кластер остался выключен. `db:down` затем подтвердил уже остановленное состояние. Нет оснований применять `pg_resetwal`, менять ACL или отключать security. Влияние: integration tests не стартовали. Предлагаемый следующий шаг — новый согласованный disposable path с доказанно работающим initdb context либо hosted Linux CI; не переиспользовать повреждённый кластер. Риск — диагностический путь/Windows embedded PostgreSQL; P1 для локального integration gate; зависит от доступного чистого disposable Postgres.

## Незакрытые E2E наблюдения

Ниже — подтверждены ошибки тестов, причины продуктового уровня пока `UNVERIFIED`; все требуют повторного focused run и исходников/trace, не принимать как уже доказанные дефекты.

| ID / затронутый модуль | Исходник и evidence | Доказательство / влияние | Исправление для следующего шага | Риски, приоритет, зависимости |
|---|---|---|---|---|
| E2E-01 Extensions folder | `e2e/extensions-folder.spec.ts`; full log на D: | Windows temp fixture: `Cannot read directory ... Access is denied`; extension install/dev UX остался непроверен | проверить temp fixture path/ACL на обычных разрешениях и повторить тест | тестовый filesystem blocker, причина продукта не доказана; P2; новая disposable fixture |
| E2E-02 Hybrid sync | `e2e/hybrid-sync.spec.ts`; full log | сообщение конфликта не обнаружено, параллельно есть DB transaction-start timeout; sync conflict/recovery не принят | изолированно повторить без соседних сценариев, сопоставить API/DB state | contention vs продукт не установлено; P1; disposable DB |
| E2E-03 Inbox | `e2e/inbox-entry.spec.ts`; test-results context | toast `Заметка создана` отсутствует; UI показал `Вторая запись`; подтверждение операции не доказано | сверить API response/toast state в focused run | причина UNVERIFIED; P2; тестовый seed |
| E2E-04 Opportunity manager | `e2e/opportunity-manager.spec.ts`; test-results context | queue=0, skipped=1, needs-decision=0, errors=1 вместо ожидаемой очереди | проверить seed и backend response на чистой DB | причина UNVERIFIED; P1; API trace |
| E2E-05 ORION Dev | `e2e/orion-dev.spec.ts`; test-results context | selector искал `Разработка модуля v2`, текст был в textbox value | проверить locator и submit/reopen flow отдельно | возможно selector issue, не доказано; P2; rendered/API evidence |
| E2E-06 Pet care | `e2e/pet-care.spec.ts`; API trace | `/auth/register` ответил 500 во время прогона; лог имеет transaction timeout | повторить spec отдельно на новой disposable DB без конкурирующей нагрузки | вероятная contention только гипотеза; P1; новая DB и API log |

Full log показывает прогресс около test 167, но итогового summary нет; это не полный тестовый pass. Другие соседние запросы возвращали 200/201, но это не опровергает сценарные ошибки.

## Дополнительные статусы других workstreams (30.11.2026)

- Agent 03 сообщил кодовый baseline `a2824536` и локальную ветку `refinement/windows-installer-task03-20261129`. GitHub [run #46288452306](https://github.com/KeinReno/ORION/actions/runs/46288452306) независимо просмотрен: status Failure, Windows Rust Runtime/Tauri job failed (4 error annotations), NSIS installer job completed and published artifact 95.9 MB with digest `d8b8b822a3781733692b2b4dec78fdf8d8f32e224d744ca848622415952fb1b4`. GitHub [run #46288452305](https://github.com/KeinReno/ORION/actions/runs/46288452305) также Failure на Linux `quality` lint с теми же 10 ошибками. Эти runs не относятся к integration SHA `1ad4740`/`5bf8c05`; сборка установщика не означает установленную desktop acceptance. Agent03 передан запрос на точный manifest и explicit path-transfer approval, ответ ещё не получен.
- Agent 05 сообщил о запуске отдельной Tauri-среды, тестовой регистрации, Dashboard, Settings с переключением Precision/Arctic, Tasks и закрытии формы без сохранения. Проверенный checkout имел HEAD `b83d1c0dc7257d249298d4c04056bbf4561b3fc3`, но binary был собран из D: mirror с Git HEAD `fe71a9f8624cd6918cf7eecc660a0c7239ac9748` плюс незакоммиченные Task 05 изменения. Build log, retry logs и runtime profile остались в отдельном локальном evidence-каталоге Agent05; полный локальный путь намеренно не публикуется. Его сообщение указывает test PostgreSQL `127.0.0.1:55442`, API `127.0.0.1:14000`, health/API 200. Tauri screenshot не сохранён в evidence-файл (только live CUA transcript). Эта provenance не совпадает с integration candidate; результат не считается собственной Tauri acceptance и не закрывает E2E/parity.
- Agent 02 сообщил, что опубликовал `codex/rust-runtime-security-contracts` на `126d883b`; Windows Runtime fmt/Clippy/tests 56/0/8 прошли, но общий статус BLOCKED из-за отсутствующего `apps/desktop/src-tauri/resources/` fixture и отдельной Prisma ошибки installer job. Просьба о точных base/path manifest и явном разрешении path transfer отправлена; commit пока не интегрирован.
- Agent 04 явно разрешил оставить ровно одну ESLint-правку `tasks/04-ux/regression/accessibility-modes.spec.ts:34`; его performance patch `434530128...` переносить не разрешил. Worktree Agent04 не менялся.

## Секреты и агентские patches

Ограниченный regex scan изменённых research scripts обнаружил только тестовые placeholders и имена runtime token variables; production credentials не выявлены. `gitleaks` отсутствовал. Тестовые env остались вне Git на D:. Это не является полным сканом всех публикаций/отчётов.

Агентам 02–05 передан integration SHA. Переносить патчи можно после сверки base SHA, exact path list, status/diff, команды и результаты проверок, evidence provenance и явного подтверждения владельца patch. Агент 02 сообщал о commit `8b8b488ed893a9b5a4b0a6aba5d63bfa57b26784` по Rust lifecycle/supervisor/windows ACL; он не включён, т.к. hosted Windows check ещё не завершён. Агент 03 сообщил, что собрал installer для `a19972b` (98,507,111 bytes, Authenticode unsigned) и продолжает Rust checks в отдельном worktree; это сообщение не является моей независимой installer acceptance. Агент 05 передал статус отдельного Visual Core commit `ae44796ec364b9b81642bdf5657a1780cc832e48`, base `fe71a9f8624cd6918cf7eecc660a0c7239ac9748`, пути `packages/ui/src/primitives.tsx`, `packages/ui/src/theme.css`, `e2e/precision-orbit-visual-baseline.spec.ts`, `tasks/06-refinement/05-design.md`; автор сообщил UI typecheck, production build 60 pages, Playwright 2/2 и diff-check PASS; evidence остались в отдельном локальном каталоге Agent05, полный путь намеренно не публикуется. Переноса не просил и разрешение не давал; результаты не принимались мной независимо, поэтому commit не включён, его файлы не проверялись и не cherry-pick-нулись. Основание патча `fe71a9f` старше PR #112 и требует отдельного согласования exact-base/path transfer. Агент 04 продолжает проверки в своём worktree; согласование интеграции его named regression-test path ещё ожидается. Никаких файлов в чужом worktree не изменял.

## Следующие условия закрытия

1. Проверить согласованные patches 02–05 и интегрировать только явно переданные пути.
2. Повторить полный lint, `paths:check`, `module-docs:check`, unit и integration на final SHA; PostgreSQL только disposable каталог/порт на D:.
3. После завершения конкурирующих сборок повторить шесть failed specs отдельно, затем полный `pnpm test:e2e` включая default-full/plugins-off.
4. Для Linux quality gate получить Actions run на точном опубликованном SHA; публикации/dispatch в рамках текущего разрешения нет.
5. Пересчитать итоговый вердикт только по evidence точного final SHA. Не объявлять `INTEGRATION_READY` до этого.

## Повторная проверка candidate `1ad4740` на HEAD `dde4cfb3` (30.11.2026)

Повторная локальная проверка выполнена на том же code candidate `1ad474036e81b4e91e6b2e0fd7220369b8d24f49`; HEAD содержит только журнал. Повторный `git status --short --branch` был чистым.

| Проверка | Результат | Условия и границы |
|---|---|---|
| `pnpm lint` | PASS | exit 0, 0 ошибок, 1 предупреждение `no-explicit-any` в Agent05-owned POC path |
| `pnpm typecheck` | PASS | все workspace projects завершились |
| `pnpm architecture-check` | PASS | границы импортов валидны |
| `pnpm plugin-contract-check` | PASS | 11/11 |
| `pnpm module-registry --check` | PASS | generated files актуальны |
| `pnpm platform-map:check` | PASS с environment override | обычный запуск на Windows завершился esbuild `Access is denied`; после копирования штатного `esbuild.exe` в собственный D: tools path и `ESBUILD_BINARY_PATH` проверка прошла. Исходники не менялись |
| `pnpm test:unit` по штатной полной параллельности | FAIL на локальной Windows-среде | 2187/2192; повтор содержал esbuild access-denied и таймауты под нагрузкой. Это не evidence продуктовой регрессии, но штатный gate не зелёный в таком контексте |
| `vitest run --maxWorkers=2` | PASS | с `TEMP/TMP` в собственном каталоге на D: и `ESBUILD_BINARY_PATH`: 285/285 файлов, 2192/2192 теста. Это ограниченный локальный повтор; CI-команду не заменяет |
| `pnpm test:integration` | BLOCKED до запуска | новый собственный disposable каталог на D:, свободный порт 55762; штатный embedded `initdb` завершился exit 1: `could not change permissions ... Permission denied`. Тесты/миграции не стартовали. Кластер не переиспользовался |
| Linux GitHub Actions для этого candidate | NOT RUN | ветка `codex/task-01-integration` пока не опубликована; удалённая целевая ветка проверена и не сдвинулась |

Повторный path-scoped secret scan всех изменённых текстовых файлов от целевой ветки не нашёл совпадений с проверяемыми форматами AWS/GitHub токенов, JWT, приватных ключей, credential URLs и длинных ключей присваивания. `gitleaks` локально отсутствовал; это ограниченный regex scan, не полная гарантия отсутствия секретов.

С агентом 03 повторно рассмотрен отдельный патч installer/workflows (4 технических пути); он не включён в candidate, потому что release upload workflow не запускался, Windows Rust gate оставался красным и transfer не запрошен/не одобрен. Подтверждение Agent04 разрешает только ESLint-правку `accessibility-modes.spec.ts:34`; его performance patch не перенесён без разрешения. Положительные результаты других workstreams остаются внешними отчётами, пока не повторены на точном candidate.

### Проверка публикационной приватности

В изменённых research-материалах найдены локальные абсолютные workspace paths, личная метка тестового профиля в сценариях входа и неподтверждённые ссылки на конкретные security-вендоры. В текущем дереве эти значения заменены на переменные окружения/общие сведения об ошибке доступа; Playwright импортирует пакет из workspace dependency. Login scripts теперь требуют `ORION_TEST_PROFILE_NAME` и `ORION_TEST_PIN` вместо встроенной пары. Все 33 PNG из `tasks/01-refinement/evidence/` просмотрены контактным листом: это экраны ORION с синтетическими рабочими областями/тестовым профилем; внешние окна, производственные записи и секреты не видны. Path-scoped regex scan на credential-форматы также не нашёл совпадений. `gitleaks` отсутствовал.

Ограничение: исходные версии этих Task01 diagnostics уже находятся в предшествующей истории PR #111; текущая версия файлов очищена, но историю не переписывал и force-push не выполнял. Не помещать прежние диагностические commit-версии в новую публикацию без решения владельца. Результат сканирования не равен гарантии отсутствия всех видов секретов.

## Candidate после privacy/portability cleanup

Кодовый commit: `ea9510aa32c8b8758a5cf7f9e29076dda4b127f2` на ветке `codex/task-01-integration`. Изменены только Task01 research scripts/reports, один разрешённый Agent04 ESLint path включён раньше в candidate; product runtime, API, IPC, schema и бизнес-логика не изменялись. Старые machine-specific values удалены из текущей версии диагностики; их старые версии остаются в уже существующей Git history и не переписывались.

После cleanup на этом candidate повторно подтверждены: lint exit 0 (один pre-existing warning), typecheck exit 0, `vitest run --maxWorkers=2` — 285/285 файлов и 2192/2192 теста, `paths:check`, `module-docs:check`, `architecture-check`, `module-registry --check`, `platform-map:check` (с `ESBUILD_BINARY_PATH` для локального Windows ограничения) и `plugin-contract-check` 11/11. Node syntax + scoped ESLint прошли на шести изменённых launcher/screenshot scripts. `pnpm test:integration` по-прежнему BLOCKED до тестов на штатном `initdb` `Access is denied`; текущий GitHub Linux workflow ещё не запускался. Full E2E остаётся неполным; нет подтверждённого финального summary и parity результата.

**Вердикт: BLOCKED.** CI Linux, integration tests/PostgreSQL, полное E2E/parity и Windows Rust/Tauri gates остаются незакрыты. Нативный acceptance с другого candidate не переносится на этот SHA.

## Hosted Linux CI diagnostic — run `46316807694`

Run прошёл Prisma generate/migrate, typecheck, lint, architecture-check, paths/module-docs/platform-map, plugin-contract-check и unit (`pnpm test`, зелёный). Integration прогнал 139 suites: 137 passed, 1 skipped; 802 tests passed, 4 skipped. Единственный failed suite — `apps/api/test/migration-stage.integration.test.ts`: `spawnSync .../apps/desktop/src-tauri/resources/runtime/postgres/bin/initdb.exe ENOENT`. Это test fixture dependency на Windows-only `.exe` path и отсутствующий build resource в Linux checkout, не ошибка самих migration/restore assertions. Остальные шаги build/E2E/static export не запускались после failure.

Исправление в собственной ветке: test harness разрешает `initdb`, `pg_ctl` и `postgres` через текущую платформу `embedded-postgres` package, который уже есть в workspace devDependencies. Изолированная случайная БД/cluster и проверка owned temp-root сохранены. Typecheck, scoped ESLint прошли. Локальный Windows focused replay дошёл до package-selected `initdb.exe`, который вновь отказал `Permission denied` при chmod на новом disposable D: data dir; временный каталог после failure очищен guard-ом. Этот Windows permission blocker отдельно не устранён. Требуется повторный hosted Linux run на следующем code SHA.

## Hosted Linux CI — run `46318281141`, SHA `f6afebe6705f4cf393a7b541e87953b941347d4e`

На точном SHA успешно завершились `pnpm typecheck`, lint, `architecture-check`, `paths:check`, `module-docs:check`, `platform-map:check`, `plugin-contract-check`, unit (`pnpm test`), `pnpm test:integration` и production `pnpm build`. Integration suite подтвердил portable `embedded-postgres` fixture на Linux.

Полный Playwright запустился с 185 тестами, но был отменён на 30-минутном лимите job. Сохранившиеся строки лога показывают, что он дошёл только до ранних agent/calendar тестов; несколько из них получили обычные test timeouts до отмены. Полного отчёта/артефакта нет, поэтому прогон не считается ни pass, ни полноценным failure summary.

Причина ранних UI таймаутов подтверждена конфигурацией: [apps/web/lib/orion-edition.ts](../../apps/web/lib/orion-edition.ts) задаёт `LOCAL_API_PORT = 14000`, а Playwright запускает API на `E2E_API_PORT = 4000` и production web на 3010. `playwright.config.ts` не меняет origin, а общий `pnpm build` до исправления не получал `NEXT_PUBLIC_API_URL`, поэтому Next встраивал edition fallback `http://localhost:14000`; прямые API fixtures при этом обращались на рабочий 4000. Это объясняет расхождение backend/API green и frontend offline/таймаутов.

Исправление на текущем candidate: CI web build получает `NEXT_PUBLIC_API_URL=http://localhost:4000` именно на шаге сборки; комментарий в Playwright config теперь фиксирует это требование и фактический edition fallback. `git diff --check` и scoped ESLint `playwright.config.ts` прошли. Следующий hosted run должен подтвердить полный E2E/parity и desktop export; до его завершения verdict остаётся `BLOCKED`.

## Hosted Linux CI — run `46321291685`, SHA `d5c0a536baaf406d80125f26fae753021ccd13b4`

После фикса build-time API origin все обязательные статические проверки, unit/integration и production build прошли. Полный E2E завершился за 13:14, а не по лимиту job: 182 expected, 2 skipped и 1 unexpected из 185. Единственный отказ — `e2e/extensions-folder.spec.ts`, повторный запуск Playwright также завершился отказом.

Проверка trace и error-context показала, что до reload локальный UI счётчик доходил до `2`; два `PUT /workspaces/.../ext/e2e-hello/collections/stats/clicks` завершились HTTP 200. После reload снимок показывает экран настроек, а extension panel не активна. Тест сразу искал кнопку внутри ранее открытой панели и тем самым не проверял восстановление серверного значения: запрос чтения коллекции после reload не выполнялся. Изменён только E2E сценарий: после reload он повторно открывает пункт «Привет», затем проверяет `Нажато: 2`. Это уточняет тест границу: shell reload и восстановление панели — разные состояния. Рабочая логика, API и storage не менялись.

На обновлённом сценарии прошли `git diff --check` и scoped ESLint. Исполнение полного E2E после уточнения ожидает hosted CI; до успешного повторного прогона E2E и parity результаты не закрыты, вердикт остаётся **BLOCKED**.

### Приёмка уточнённого сценария — run `46324745576`, SHA `a781cb83e266a7e28b4c421722822c86b3226b33`

Hosted GitHub Actions `CI` завершился `success`. На точном SHA прошли typecheck, lint (0 errors; одно pre-existing предупреждение Task 05), architecture-check, paths/module-docs/platform-map checks, plugin-contract-check, unit, integration, production build с `NEXT_PUBLIC_API_URL=http://localhost:4000`, E2E и desktop static export. Integration: 138 suites passed / 1 skipped; 803 tests passed / 3 skipped. E2E smoke/parity: `183 passed`, `2 skipped` из 185; исправленный `extensions-folder.spec.ts` прошёл. Это один полный последовательный E2E прогон, не три; критерий повторяемости в 3 прогона не закрыт.

Коммит `a781cb83` отправлен в `origin/codex/task-01-integration`; checkout чистый. `origin/experiment/orion-rust-foundation` не изменён и остаётся на `38b8d70f2fce1bb43e0d8416cafb6c62e8039b35`. CI-ссылка: https://github.com/KeinReno/ORION/actions/runs/46324745576 .
