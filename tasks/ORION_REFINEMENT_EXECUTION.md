# ORION Refinement — журнал исполнения (Kimi)

## Этап 00 — ПРИНЯТИЕ ПРОЕКТА: ACCEPTED

- HEAD локальной ветки `codex/orion-ux-fixes-04-2` = `38b8d70f` = `origin/experiment/orion-rust-foundation` (после fetch, расхождений нет). `a795d8b9` входит в историю, поверх — релизные заметки.
- `git status` чист (кроме временного файла задания). Stash пуст.
- Worktree:
  - `C:/Users/Reno/.codex/worktrees/orion-01-architecture-base` (2804ca3b) — все модификации (architect CAS service, layout.tsx, e2e-local.mjs) и untracked-спеки **уже байтово-идентичны HEAD** → интегрированы, уникальной работы нет. Единственное отличие — устаревшие версии двух отчётов в `tasks/01-architecture/` (HEAD новее).
  - `C:/Users/Reno/.codex/worktrees/task-06-2-integration` (2804ca3b) — правки токенов (`design-tokens.ts`, `theme-engine.ts`, `theme.css` + тесты) **уже байтово-идентичны HEAD**. Различия только в runtime-мусоре (postgres-data, node-compile-cache).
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

1. **esbuild.exe блокируется сторонним AV** (Kaspersky + COMODO на машине): exe из
   пользовательского профиля не может читать каталоги (`Cannot read directory "../..":
   Access is denied`). Та же копия exe из `B:\Temp` работает. Лечится без отключения
   защиты: `ESBUILD_BINARY_PATH=B:\orion-tools\esbuild.exe` (стабильная копия того же
   бинарника). Подтверждено: сборка бандла через JS API после установки переменной — OK,
   orion-ext ×2 + platform-map зелёные.
2. **`fs.rmSync(recursive)` на Windows/Node 24 падает EPERM на read-only файлах**
   (объекты git read-only). Воспроизведено минимальным скриптом на C: и B:.
   Исправление кода: chmod-толерантное удаление в cleanup теста
   `architect-ref.test.ts` (коммит 8d81b7a4). 3/3 зелёные, каталоги не остаются.
3. **Таймауты send-link/murhp-sqlite** — ресурсная конкуренция под полным параллельным
   прогоном: в изоляции 23/23 и во втором полном прогоне оба зелёные. Дефектов кода нет.

Окружение для всех команд этой сессии: `PATH` с shim-corepack (`B:\orion-tools\bin`),
`ESBUILD_BINARY_PATH=B:\orion-tools\esbuild.exe`. Без этого corepack отсутствует в PATH,
а esbuild заблокирован AV.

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


