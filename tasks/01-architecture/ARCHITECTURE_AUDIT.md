# ORION Rust — Architecture & System Audit

**Статус:** READY_FOR_DESIGN  
**Baseline:** `2804ca3b2e348026b21944e95c2a661af6e70c7f` (`v0.2.1-8-g2804ca3b`)  
**Ветка:** `experiment/orion-rust-foundation`  
**Дата:** 2026-11-27  
**Область:** текущий самостоятельный ORION Rust; Classic migration исключена.

## Вывод

Аудит даёт достаточную основу для проектирования постепенной модернизации. Фактически это desktop продукт на Tauri 2 с React/Next frontend, NestJS/Prisma API и PostgreSQL. Rust crate — Windows runtime/supervisor и локальная diagnostics API; бизнес-модули живут в NestJS/Prisma и React. Текущая реализация — модульный монолит, а не независимые backend-сервисы и не out-of-process plugin runtime.

Подтверждён один предметный риск целостности данных: сохранение графовой раскладки Architect имеет read-check-write race при одновременном сохранении из нескольких окон (`T-01`, P2). Переписывать граф, API или схему БД для исправления не требуется: атомарный compare-and-swap уже используется рядом для authored diagrams.

**Результат не является release acceptance.** Native Tauri оболочка реально запущена и проверена на пустом local profile; API/PostgreSQL не удалось безопасно поднять из-за отказа `initdb` менять права scratch-каталога. Поэтому проверен видимый login/error state, но не авторизация, рабочие модули, DB/RLS и persistence (`BLOCKED` для этих срезов). Полный продуктовый сценарий не заявляется.

## Baseline и рабочее дерево

Исходный набор подготовленных локальных изменений был проверен и закоммичен перед аудитом: `2804ca3b` — `Harden Windows runtime supervision and CI` (8 tracked files; CI/runtime/docs). Доступный checkout содержит этот commit. Отдельная изолированная worktree создана на этом SHA для проверки. Основной checkout всё ещё имеет пять исходных untracked артефактов вне аудита/коммита: `.kimi-design/.sync.lock`, `.kimi-design/manifest.json`, `.kimi-design/manifest.json.lock`, `.tmp-orion-rust-launch.png`, `System.Management.Automation.Internal.Host.InternalHost` (PE/MZ). Они не читались как продуктовый код, не менялись и не включались в отчётный baseline. Перед началом модернизации эти артефакты нужно оставить владельцу и повторно зафиксировать `git status`.

## Десять последовательных исследовательских проходов

| Проход | Новый проверяемый результат |
|---|---|
| 1. Git / release / дерево | Ветка, SHA, `git describe`, статус и 8-file commit зафиксированы выше; отделены от пяти untracked артефактов. Tauri config называет desktop release `0.2.8`; workspace packages и Rust crate имеют собственную package version `0.1.0` — это разные namespace, согласованность публичной release-версии не проверялась. |
| 2. Rust runtime, API, IPC, storage | `apps/desktop/src-tauri/src/main.rs` строит Tauri окно; production Windows shell подключает Rust supervisor (`main.rs` cfg Windows/release); `orion-rust/src/lib.rs` предоставляет только локальную diagnostics API; Nest API — доменные endpoints; Prisma/Postgres — основное хранилище. Rust не владеет доменными моделями. |
| 3. Frontend и зависимости | React 18 / Next 14 App Router, TanStack Query, Dockview и React Flow. Приватный pnpm workspace из 8 JS packages/apps + отдельный Rust crate; подтверждено `pnpm -r list` и manifest-ами. Навигация главным образом панельная, URL маршруты поддерживают оболочку и отдельные панели/окна. |
| 4. Модульная карта | `CORE_MODULE_IDS` содержит 17 domain modules; generated registry содержит 4 каталожных модуля: `agent-hub`, `chat-archive`, `orion-dev`, `pet-care`. Состав и точки регистрации — `MODULE_INVENTORY.md`. |
| 5. Shell / окна / композиция | `apps/web/app/(app)/layout.tsx` содержит Dockview layouts и маршрутизацию primary/secondary/detached surfaces; общая панельная registry и wrapper обеспечивают общие error boundary/context. Tauri задаёт основной desktop window и CSP. |
| 6. Architect — данные и editor | Проверены два разные графа: сохраняемая пользователем схема (`ArchitectureCanvas`) и анализируемый source graph (`ArchitectWorkbench`); API layouts сохраняет только позиции/viewport, анализ строится по зарегистрированному репозиторию. Задокументирован лимит анализатора 5000 файлов и явный `truncated` сигнал. |
| 7. Workbench / Agent Hub / context | `OrionDevPanel` предлагает codebase map, authored architecture и team workflows. Agent Hub хранит execution/assignment/runtime/trace/credential/context и выдаёт scoped context через API; эти сущности разделены с UI Workbench. Контекстно-зависимые сценарии нельзя было проверить без API/DB. |
| 8. Долг / повторное использование / UI | Реестр и `@orion/ui` задают повторно используемые shell-controls, но приложение-концентратор shell — 1615 строк. Tauri shell, web и API меняются независимо по workspace packages; out-of-process plugin lifecycle в действующем коде не подтверждён. См. `TECHNICAL_DEBT.md`. |
| 9. Изолированный runtime и UI | Изолированная Tauri debug-сборка отобразила окно 1280×800 и login с сообщением «Не удалось загрузить профили». Видимый WebView сверялся screenshot-ом native окна. Изоляционный Postgres init заблокирован отказом Windows `initdb` на change permissions; существующий `%LOCALAPPDATA%\ORION-Rust` не использовался. API-less Next fallback также отобразил соответствующую login ошибку; это не desktop acceptance. |
| 10. Перепроверка / контракты / границы | Сопоставлены AGENTS, Конституция, Platform, Status, нормативная module/plugin карта и исходники. `T-01` проверен против реализации CAS для authored diagrams и относится только к repository layout endpoint. Целевая последовательность должна идти по Stage 0 и ownership карте, а не с переписывания продукта. |

## Проверки

В изолированной worktree исходный код соответствует baseline commit (за исключением факта, что первая тестовая worktree была собрана применением tracked diff к предыдущему checkout; для финального анализа Git baseline — commit выше).

| Проверка | Результат | Граница |
|---|---|---|
| `cargo fmt --check` | PASS | Rust format; не runtime acceptance. |
| `cargo test --locked --offline` | PASS | Полный crate unit suite; 6 ignored. |
| `cargo clippy --locked --offline --lib --bins -- -D warnings` | PASS | Проверены Rust lib/bin. |
| `pnpm architecture-check` | PASS | Import boundaries проходят существующий скрипт. |
| `pnpm module-registry --check` | PASS | Generated registry совпадает с manifest-ами. |
| `pnpm plugin-contract-check` | PASS, 11 тестов | Только plugin registry contracts. |
| `@orion/web typecheck` | PASS | TypeScript compile check. |
| `@orion/api typecheck` | PASS после `prisma generate` | Свежая worktree сначала не имела generated Prisma client; после генерации проверка прошла. Не считает codegen частью исходника. |
| `pnpm platform-map:check` | PASS в изолированном прогоне с вынесенным из `node_modules` esbuild | Прямой `platform-map --component development` в текущей среде повторно завершился `Access is denied` при обходе родительского пути; интерактивную карту не считать полученной. |
| Tauri dev + native screenshot | PASS для окна/shell и login error | API и DB отсутствовали; остальные native commands и auth UNVERIFIED. Первая сборка до запуска также показала, что без build-stage каталога `src-tauri/resources` Tauri build script падает. В isolated worktree была создана пустая staging-папка только для dev shell; это не проверка installer payload. |
| Isolated Postgres/API | BLOCKED | `initdb` получил `could not change permissions ... Permission denied` на отдельном каталоге в scratch worktree. Существующий пользовательский ORION Rust data dir не трогался. |
| Root-wide frontend unit/integration/e2e, RLS, authenticated module flows, performance profile | NOT RUN / BLOCKED | Интеграционные тесты требуют специально созданной БД; не подключались к user/production databases. Нет метрик производительности в этом аудите. |

Полный подробный перечень невыполненных проверок и ручных предпосылок: `MIGRATION_BOUNDARIES.md`.

## Существенные утверждения и доказательства

- Desktop frontend URL и размеры окна заданы в `apps/desktop/src-tauri/tauri.conf.json:4-20`; фактический native window и login error наблюдались через Tauri + Windows screenshot.
- Rust runtime организует startup и diagnostics; diagnostics router находится в `orion-rust/src/lib.rs:243-247`; backup restore stub закрывается fail-closed на `orion-rust/src/lifecycle.rs:1407-1412` и направляет к API процедуре. Не следует трактовать его как второй неполный backup engine.
- API entry point и server mode: `apps/api/src/main.ts:1-49`; global protections/middleware: `apps/api/src/configure-app.ts:13-44`; transaction-scoped current user: `apps/api/src/common/prisma.service.ts:45-58`.
- Panel composition: `apps/web/lib/panel-registry.ts:170-306`; shared panel wrapper: `apps/web/lib/panel-components.tsx:31-48`; shell layout 1615 строк.
- Architect revision race: `apps/api/src/development/architect/development-architect.service.ts:242-260`; CAS comparison implementation: `apps/api/src/development/architecture/development-architecture.service.ts:41-59`; `T-01`.
- DB model is PostgreSQL/Prisma: `apps/api/prisma/schema.prisma`; model-level RLS policies and current-user transaction configuration are present in migration SQL and `PrismaService`. Audit не является новой security penetration assessment.

## Обязательные области UNVERIFIED / BLOCKED

- API authenticated UI, workspace entry, Architect and Workflows live data, Agent Hub actual calls, persistence across restart: `BLOCKED` by isolated Postgres initialization.
- Windows release installer / resource bundle / startup recovery: `UNVERIFIED` in this task; debug Tauri shell не подтверждает packaged runtime.
- Concurrent reproduction `T-01`: source proves check/update sequence; deterministic concurrent DB test not run (`UNVERIFIED` runtime reproduction).
- Performance under large repository / many nodes: configured caps and React Flow structure inspected; no benchmark run (`UNVERIFIED`).
- Platform-map generation: command failed with esbuild directory permission; module maps manually correlated against source registries, not presented as generated output.

## Решение

**READY_FOR_DESIGN**, при явном ограничении: проектирование допускается на основе подтверждённых contracts/source; прежде чем принимать UI flow/persistence дизайн для authenticated Architect или Workbench, нужен отдельный repeatable Tauri + isolated PostgreSQL fixture, с записью и перезапуском на синтетических данных. `BLOCKED` — отдельные runtime assertions выше, не сам архитектурный design handoff.

## Нормативные и внешние источники

- [ORION Platform strategy](../../docs/PLATFORM.md), [Constitution](../../ORION_CONSTITUTION.md), [Module/plugin architecture](../../docs/MODULES_AND_PLUGINS.md), [AI refactor migration map](../../docs/AI_REFACTOR_MIGRATION_MAP.md), [Status snapshot](../../docs/STATUS.md), [Documentation lifecycle](../../docs/DOCUMENTATION_LIFECYCLE.md).
- Deft MCP: `search_skills`, `browse_topic` (`architecture`, `systems`, `performance`, `react`), `get_skill` для `redesign-existing-projects`, Impeccable, `diagnosing-bugs`. Релевантные правила: без переписывания; baseline и проверяемые факты; измерять performance; интерфейсный аудит по состояниям, visual hierarchy, consistency, accessibility и native expectations.
- [Tauri 2](https://v2.tauri.app/), [Tauri commands](https://v2.tauri.app/develop/calling-rust/), [Tauri capabilities](https://v2.tauri.app/security/capabilities/), [React](https://react.dev/), [React Flow](https://reactflow.dev/), [React Flow performance](https://reactflow.dev/learn/advanced-use/performance).
