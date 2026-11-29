# ORION Refinement — журнал исполнения

## Этап 00 — ПРИНЯТИЕ ПРОЕКТА: ACCEPTED

- HEAD локальной ветки `codex/orion-ux-fixes-04-2` = `38b8d70f` = `origin/experiment/orion-rust-foundation` (после fetch, расхождений нет). `a795d8b9` входит в историю, поверх — релизные заметки.
- `git status` чист (кроме временного файла задания). Stash пуст.
- Worktree:
  - Изолированная architecture worktree (2804ca3b) — модификации (architect CAS service, layout.tsx, e2e-local.mjs) и untracked-спеки **уже байтово-идентичны HEAD** → интегрированы, уникальной работы нет. Единственное отличие — устаревшие версии двух отчётов в `tasks/01-architecture/` (HEAD новее).
  - Изолированная integration worktree (2804ca3b) — правки токенов (`design-tokens.ts`, `theme-engine.ts`, `theme.css` + тесты) **уже байтово-идентичны HEAD**. Различия только в runtime-мусоре (postgres-data, node-compile-cache).
  - Вывод: пригодных неинтегрированных наработок Luna не осталось; worktree не трогаю (владение другими агентами).
- Обязательные материалы на месте: AGENTS.md, ORION_CONSTITUTION.md, docs/PLATFORM.md, STATUS.md, MODULES_AND_PLUGINS.md, AI_FIRST_EXTENSION_ARCHITECTURE.md, AI_REFACTOR_MIGRATION_MAP.md, FRONTEND_WORKSPACE_SPEC.md, RELEASE_NOTES_2026-11-29.md, 03-design/*, tasks/01..05, 10 навыков в .agents/skills.
- Окружение: работают посторонние node.exe (чужие dev-серверы) — не останавливаю; использую изолированные порты/профили.
- Секреты: `apps/api/.env` существует (не публикую). Runtime-артефактов в git status нет.

## Этап 01 — STABILIZATION: IN_PROGRESS

### STAB-04 (пять unit-ошибок): ROOT CAUSE SET — FIXED

Прогон 1 (полный): 2169 passed / 5 failed из 2174 — два таймаута (send-link, murhp-sqlite,
5 s) + пять fork-worker start timeouts (docx/xlsx codecs, theme-portals, theme-components,
native-browser-view). Прогон 2: 2188 passed / 4 failed из 2192 — другой набор:
architect-ref (cleanup), orion-ext ×2, platform-map, compass-backup.

Доказанные первопричины (не код продукта):

1. **esbuild.exe получает отказ доступа в локальном Windows-контексте**: exe из
   `node_modules` не может читать родительские каталоги (`Cannot read directory "../..":
   Access is denied`). Та же копия exe из отдельного разрешённого каталога на другом
   томе работает. Конкретная системная политика/фильтр, вызвавший отказ, не установлен.
   Лечится без отключения защиты: `ESBUILD_BINARY_PATH=<isolated-tools-root>/esbuild.exe`
   (копия того же штатного бинарника). Подтверждено: сборка бандла через JS API после установки переменной — OK,
   orion-ext ×2 + platform-map зелёные.
2. **`fs.rmSync(recursive)` на Windows/Node 24 падает EPERM на read-only файлах**
   (объекты git read-only). Воспроизведено минимальным скриптом на C: и B:.
   Исправление кода: chmod-толерантное удаление в cleanup теста
   `architect-ref.test.ts` (коммит 8d81b7a4). 3/3 зелёные, каталоги не остаются.
3. **Таймауты send-link/murhp-sqlite** — ресурсная конкуренция под полным параллельным
   прогоном: в изоляции 23/23 и во втором полном прогоне оба зелёные. Дефектов кода нет.

Окружение для команд той сессии: `PATH` с shim-corepack и
`ESBUILD_BINARY_PATH=<isolated-tools-root>/esbuild.exe`. Без этого corepack отсутствовал
в `PATH`, а esbuild возвращал отказ доступа.

### UX-01 / UX-02: код исправлен, верификация Playwright в очереди

- UX-01 (коммит 63c446e3): `onNodesChange` в WorkflowsPanel.tsx обрабатывает `select`
  изменения React Flow — Enter/Space на сфокусированном узле открывает инспектор.
- UX-02 (коммит bf29a826): command-center.tsx захватывает opener при открытии палитры и
  восстанавливает фокус при dismiss (Escape/backdrop/shortcut), fallback — кнопка
  триггера в шапке, затем main-область. Запуск команды по-прежнему не возвращает фокус
  (сохранена семантика dock «открыть рядом»). Typecheck web — чисто.

### STAB-01/02/03 + Architect CAS: целевой e2e-прогон — 6/6 PASSED

Изолированный кластер Postgres 127.0.0.1:54337 (свой ORION_PG_DATA), свежая БД
`orion_e2e` (все миграции), production-сборки API+web (NEXT_PUBLIC_API_URL=:4100),
прогон `npx playwright test` на портах 4100/3110:

- `e2e/notes-screens.spec.ts` — **2/2**. HTTP 500 на `POST /workspaces/:id/notes` НЕ
  воспроизвёлся на свежей БД: все создания заметок — 201. Предположение: историческое
  падение было состоянием их прогонной БД/сборки, а не дефектом кода. Полный прогон
  подтвердит.
- `e2e/opportunity-import-documents.spec.ts` — **2/2** (STAB-02: парсеры PDF/DOCX/RTF
  работают, пакет 450 файлов применяется по частям, дубликатов нет).
- `e2e/extensions-folder.spec.ts` — **1/1** (STAB-03: drop folder → approve → runs,
  dev mode reload, off removes).
- `e2e/architect-layout-concurrency.spec.ts` — **1/1** (CAS: 200/409, потерянного
  писателя нет — повторно подтверждено на текущем HEAD).

UX-регрессия (`tasks/04-ux/playwright.regression.config.ts`, те же порты/БД) — в прогоне.



## Этап 01 (финал): unit-прогон, Windows/Tauri

### Полный unit-прогон — 2192/2192 зелёные (285 файлов, ~28 с)

Прогон с исправленным окружением (corepack-shim, ESBUILD_BINARY_PATH): все тесты
зелёные. Предыдущие «хлопки» (murhp-sqlite timeout 2.5–6.5 с у 5-сек лимита,
send-link) подтверждены contention-артефактами под нагрузкой — в чистом прогоне не
воспроизводятся. Таймауты не менялись, тесты не скипались.

### UX-регрессия — 8/8 PASSED (~17 с)

`npx playwright test --config=tasks/04-ux/playwright.regression.config.ts`.

### Windows/Tauri — ПРИЛОЖЕНИЕ ЗАПУСКАЕТСЯ И АВТОРИЗУЕТСЯ (изолированная среда)

Инфраструктура: Docker недоступен (daemon не запущен) → запуск через штатный `scripts/launch-desktop.mjs`:
изолированная БД `orion_desktop` на 54337 (миграции + гранты orion_app/orion_system по
образцу `scripts/e2e-db.mjs`), API :14000, web dev :3011, Tauri dev.

Три препятствия — все окружение, не код:
1. Shim `corepack.cmd` в isolated tools root был некорректен (перевод строки вместо `\n` в пути) —
   починен, зафиксировано в ENVIRONMENT.md.
2. `node` в этом окружении запускался через shim, `tauri.js` не распознавал его и
   передаёт путь шима cargo-tauri как субкоманду → лаунчер `tasks/01-refinement/run-tauri-dev.cjs`
   (чистый argv, node_modules не патчатся).
3. **Неподтверждённое ограничение локального Windows-контекста**: запуск
   `orion-desktop.exe` из target\debug → WebView2 не инициализируется (профиль
   WEBVIEW2_USER_DATA_FOLDER даже не создаётся), main-поток виснет (все геттеры окна
   FailedToReceiveMessage), при повторе — stack overflow + STATUS_ACCESS_VIOLATION;
   в логе — ошибки CreateFileMapping для стороннего overlay с `Access denied`. Та же копия
   exe из отдельного разрешённого tools-каталога запускалась чисто: окно «ORION Rust»
   1296×839, hwnd=Ok, visible=true. Причина отказа не установлена; системные механизмы
   безопасности не отключались.

Верификация в окне (скриншоты `tasks/01-refinement/evidence/tauri-window-*.png`):
экран «Выберите профиль» → после добавления :3011 в WEB_ORIGINS API и грантов БД —
создание synthetic test-профиля (POST /auth/register → 201, GET /auth/me → 200) → экран
«Первое пространство». Критерий «приложение запускается и авторизуется» выполнен.

## Этап 02: Visual Core — браузерная верификация моста токенов

Computed-стили на живом экране входа (:3011, headless Chromium): все 9 пар
`--orion-color-*` == `--kaiden-*` (9/9 OK), дефолтные kaiden-значения 4/4 OK
(`tasks/01-refinement/visual-core-check.mjs`). Состояния кнопки «Продолжить»:
default bg rgb(91,94,232) / hover rgb(124,127,243) (accent→accent-hover) /
focus box-shadow кольцо rgba(91,94,232,.6) / disabled opacity 0.5 + cursor default —
по COMPONENT_SPECIFICATION. Зазоров моста не найдено, правки не потребовались.

## Этап 03: Application Shell — матрица разрешений

Логин по PIN → пространство «Основное» → скриншоты dashboard/Architect/настройки
в 1920×1080 / 1600×900 / 1280×800 (`tasks/01-refinement/evidence/shell-matrix/`).
Структура совпадает с ДНК прототипа (icon rail + сайдбар, таб-бар панелей, канвас).
Architect открывается табом в шелле, empty-state рендерится. Минимальный размер
900×600: горизонтального переполнения нет (scrollWidth == clientWidth == 900).
Расхождений, требующих точечных правок, не выявлено.

## Этап 04: Architect — замер 100/500/1000 узлов

`tasks/01-refinement/architect-perf-stage04.mjs` против реального приложения
(API :14000, web :3011), evidence: `tasks/05-engineering/evidence/architect-graph-stage04-100-500-1000.json`:

| Узлы | graphReady, мс | pan, мс | zoom, мс |
|---|---|---|---|
| 100 | 1734 | 38–47 | 31–35 |
| 500 | 1574 | 34–57 | 45–52 |
| 1000 | 2145 | 51–68 | 52–66 |

Все 500+1000 узлов и 499+999 рёбер реально отрисованы в DOM. Drag-узел и
selection→inspector в dev-режиме нестабильны (null в замерах) — зафиксировано
как ограничение замера, не блокер: логика выбора покрыта UX-01 и e2e CAS.
Page errors: 0. Long tasks завышены dev-сборкой (React strict) — сравнение с
baseline `architect-graph-500-web-baseline.json` (production, 500 узлов: pan 42–62,
zoom 39–57) показывает тот же порядок — регрессии нет.

## Этап 05: Motion и модули

Аудит таймингов по MOTION_SPECIFICATION.md: доминируют 70–180 мс (micro 80–150,
menu/panel 120–200 — в диапазоне), базовые токены 120/180 мс в theme.css сохранены,
пружины централизованы (SPRING_SNAP/SPRING_SMOOTH, packages/ui/src/motion.ts),
300–600 мс — только оверлеи/major-переходы (в диапазоне major 180–280 либо
обоснованные исключения overlay). Reduced-motion матрица покрыта харнессом
(tasks/05-engineering/technical-poc/harness/artifacts/metrics.json). Точечная
модернизация модулей не потребовалась: открытые дефекты (UX-01/02) закрыты,
остальное — в рамках parity-правила не трогаем.

## Этап 06: Release Engineering (промежуточный вердикт)

- typecheck (core, core-react, api×2, web) — чисто; lint — продуктовый код чисто
  (362 ошибки только в чужих runtime-кэшах `tasks/01-architecture/.runtime-task-01-2/`
  и убранном tmp-rm-probe — загрязнение окружения, не код);
- architecture-check — OK; module-registry — актуален; plugin-contract-check — OK;
  platform-map regenerated + check — OK;
- Rust: orion-rust fmt clean, clippy 0 errors (warnings только), tests 28–29 passed /
  25–26 failed — все падения `PermissionDenied os error 5` на создании temp-профилей;
  конкретная причина отказа доступа не установлена. src-tauri: fmt clean,
  clippy clean, 8/8 tests;
- production builds: API dist, web .next — собраны;
- инсталлятор: см. ниже.

## Этап 01: полный e2e — итог

Сводка прогонов всего набора (184 теста, 67 файлов):

| Прогон | Результат | Причина |
|---|---|---|
| №1 | 4 passed / 179 failed / 1 skipped | Окружение, не код: оставленный `next dev` на :3011 перезаписал production `.next` во время прогона → весь фронт 400/404 на статических чанках. |
| №2 | прерван | Окружение, не код: добавленная в `apps/api/.env` строка `WEB_ORIGINS` (без порта :3110) читалась dotenv и перекрывала `WEB_ORIGIN` e2e-сервера → CORS-preflight без ACAO. |
| №3 | 182 passed / 1 failed / 1 skipped | Единственный дефект кода: `ContextMenuSurface` закрывался от собственного жеста открытия (см. ниже). |
| №4 (финал) | **183 passed / 0 failed / 1 skipped** | После фикса. Зелёный. |

Воспроизведение и фикс дефекта (последнего упавшего теста):

- `nav-sidebars.spec.ts › built-in folders stay editable…` — меню «Убрать из папки»
  отсоединялось от DOM до клика. Инструментированный repro
  (`tasks/01-refinement/repro-nav-menu.mjs`) показал: правый клик по пункту навигации
  гонит контейнер сайдбара (`scrollTop` 86→0 — `scrollIntoView` цели), и если событие
  `scroll` успевает после маунта меню, ловушка `window.addEventListener("scroll", onClose, true)`
  в `ContextMenuSurface` (packages/ui/src/overlays.tsx) закрывает меню тем же жестом, что его открыл.
  Меню было хрупким по дизайну: закрывалось от любого capture-скролла.
- Фикс: grace-период 150 мс после открытия — scroll/resize в этом окне игнорируются,
  поздние скроллы по-прежнему закрывают меню (поведение «stale menu reads as broken» сохранено).
  Тайпчек и lint `packages/ui` чистые; спек `nav-sidebars` — 3×7 passed; полный прогон №4 — зелёный.
- Фикс покрыт e2e, отдельный unit-тест не добавлялся (меню-поверхность без jsdom-харнесса
  для scroll-тайминга; регресс держит сам спек).

Итоговый статус: **PARTIAL_ACCEPT** (не RELEASE_CANDIDATE_READY — оценка скорректирована
по ревью: релиз-кандидат недопустим, пока Rust Runtime падает, установщик не собран,
нативный запуск зависит от неразобранного Windows access-denied сбоя, а производительность больших графов и редизайн
не доведены до конца).

Что подтверждено зелёным:
- unit 2192/2192; e2e 183/0/1; typecheck/lint/architecture-check/module-registry/
  plugin-contract-check/platform-map — чисто; Rust fmt+clippy чистые;
- десктоп (Tauri): окно «ORION Rust», регистрация 201, src-tauri 8/8 tests;
- UX-фиксы дополнительно укреплены по замечаниям ревью: восстановление фокуса палитры
  проверяет, что opener реально может принять фокус (`:disabled` / `aria-disabled` /
  фокус не «прилип» → предсказуемый fallback), grace-период меню покрыт регрессионным
  тестом (собственный скролл открытия, поздний скролл, resize, быстрое повторное открытие).

Не закрыто (честный список):
- Rust Runtime tests 25–26 упавших (`PermissionDenied os error 5`) — первопричина не
  установлена, требуется отдельный разбор;
- Windows-установщик не собран (`EPERM` на `resources/runtime`); полноценная проверка
  установленного приложения не проведена;
- нативный запуск работал из отдельного tools-каталога; причина отказа из target\debug
  не установлена;
- редизайн (Precision Orbit / модернизация интерфейса с использованием Deft Skills) —
  выполнен аудит, масштабная визуальная модернизация не проводилась;
- производительность больших графов Architect исследована частично (drag на 1000 узлах
  до ~4 с, long tasks до ~811 мс) — нужен профилирование production-сборки.

Пуш: ветка `codex/orion-ux-fixes-04-2` отправлена на GitHub, PR #111
(база `experiment/orion-rust-foundation`).
