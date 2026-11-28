# UX handoff — агенту 05

Статус: **UX_HANDOFF_READY**  
Основание: UX-база от 2026-11-28, без повторного аудита. Продуктовый код не изменялся.

## Прочитать перед планированием

- [UX_AUDIT.md](UX_AUDIT.md) — подтверждённые дефекты, приоритет и evidence.
- [INTERACTION_CONTRACT.md](INTERACTION_CONTRACT.md) — общий контракт действий и восстановления.
- [ARCHITECT_UX_SPEC.md](ARCHITECT_UX_SPEC.md) и [WORKBENCH_UX_SPEC.md](WORKBENCH_UX_SPEC.md) — два разных графовых сценария.
- [KEYBOARD_SHORTCUTS.md](KEYBOARD_SHORTCUTS.md) — уже существующие shortcuts; новые глобальные команды не придумывать.
- [ACCESSIBILITY_REPORT.md](ACCESSIBILITY_REPORT.md) — результаты/пробелы WCAG-проверок.
- [STATE_AND_ERROR_HANDLING.md](STATE_AND_ERROR_HANDLING.md) — состояния и восстановление.
- [UX_ACCEPTANCE_SCENARIOS.md](UX_ACCEPTANCE_SCENARIOS.md) — текущая база и сценарии после исправления.

Базовая регрессия уже проходит **49/49** (13 + 19 + 17). Логи и скриншоты сохранены в `evidence/`. Новый изолированный baseline воспроизвёл **4 ожидаемых отказа** (два Workbench Enter/Space и два возврата фокуса палитры); три smoke/control теста прошли. Отдельная контрольная проверка подтвердила перемещение узла ArrowRight после pointer-выбора (**1/1**). После исправлений UX-01/UX-02 все регрессии должны стать зелёными.

## Инженерная задача UX-01 — выбор узла Workbench с клавиатуры (P1)

**Наблюдение:** в графе процесса Tab доходит до `.react-flow__node`, но Enter/Space не устанавливают выбранный узел в состояние, от которого зависит инспектор. Нажатие стрелки также не перемещает узел после такой попытки выбора. В `apps/web/modules-ext/orion-dev/WorkflowsPanel.tsx` `onNodesChange` применяет удаление/позицию, а выделение задаётся pointer `onNodeClick`.

**Изменение:** синхронизировать keyboard selection React Flow с контролируемым состоянием `selectedNodeId`/инспектора. Не добавлять альтернативную архитектуру графа, minimap, undo/redo или второй редактор. Поле ввода и кнопки внутри узла/панели должны сохранить собственную семантику клавиш.

**Критерии приёмки:**

1. Сценарий из [workbench-node-keyboard.spec.ts](regression/workbench-node-keyboard.spec.ts): Tab до узла → Enter и Space по отдельности открывают свойства именно этого узла.
2. Из выбранного узла стрелки продолжают штатное перемещение React Flow; выбор видим и объявляется assistive technology.
3. Escape закрывает верхний inspector/menu по порядку вложенности и не теряет текущий объект/фокус.
4. Pointer click по узлу по-прежнему открывает инспектор; pointer drag, соединение, Delete/Backspace и Ctrl+Z/Ctrl+Y сохраняют текущее поведение.
5. Проверить, что Enter/Space не перехватываются из textbox/button внутри узла и что глобальные Mod+K/Mod+Shift+N не испорчены.

Ссылки: [React Flow keyboard accessibility](https://reactflow.dev/learn/advanced-use/accessibility), [ARIA APG Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/), [WCAG 2.2 2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/quickref/#keyboard).

## Инженерная задача UX-02 — возврат фокуса командной палитры (P2)

**Наблюдение:** команда доступна по Ctrl/Cmd+K и кнопке; диалог получает фокус в поисковом поле и закрывается по Escape. После закрытия фокус уходит в BODY. `apps/web/lib/command-center.tsx` задаёт `returnFocus={false}`.

**Изменение:** восстановить APG-контракт модального диалога: вернуть фокус элементу-триггеру. Для открытия сочетанием клавиш сохранить исходный активный элемент; если он исчез/стал недоступным, использовать устойчивую точку возврата в активной области. Не менять набор команд, поиск, роутинг и shortcuts.

**Критерии приёмки:**

1. Кнопка открытия → Escape возвращает фокус на эту кнопку.
2. Стабильный активный элемент → Ctrl/Cmd+K → Escape возвращает фокус на активный элемент.
3. После закрытия Tab/Shift+Tab продолжают ожидаемый порядок; focus trap не выходит из открытого диалога.
4. Открытие по Ctrl/Cmd+K остаётся доступным из разрешённых состояний; ввод команды и выбор результата сохраняют существующую семантику.

Ссылки: [ARIA APG Modal Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [WCAG 2.2 2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/quickref/#focus-order).

## Запуск регрессии

Регрессионные тесты вынесены в `tasks/04-ux/regression` и переопределяют только Playwright `testDir`; серверы и API остаются штатными из `playwright.config.ts`. Требуется запущенный изолированный кластер, см. [RUNBOOK.md](regression/RUNBOOK.md). Тесты текущей версии ожидаемо падают на двух focus assertions. Существующие E2E graph и shell specs остаются обязательным compatibility suite.

## Ограничения accessibility-проверки

Contrast sampling, zoom/reflow, forced-colors и reduced-motion завершены в Chromium; конкретные значения и ограничения записать в [ACCESSIBILITY_FOLLOWUP.md](ACCESSIBILITY_FOLLOWUP.md). Реальная озвучка screen reader не проверялась: Playwright/DOM/AX tree не заменяют NVDA, JAWS или Narrator. Не утверждать WCAG conformance по одному автоматическому тесту.

## Порядок реализации

1. Реализовать UX-01 и UX-02 как отдельные небольшие изменения.
2. Запустить изолированные регрессии и указанный compatibility набор существующих `e2e/orion-dev.spec.ts` + `e2e/precision-shell.spec.ts`.
3. Заполнить acceptance статусы, приложить новые логи и клавиатурные/AX tree проверки.
4. Сохранить существующий UX и shortcuts; оценивать любые новые commands/features отдельным продуктовом решением.
