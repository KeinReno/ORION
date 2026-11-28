# Отчёт о доступности

Дата: 2026-11-28. Проверка соединяла эвристический DOM сбор, браузерные клавиатурные пробы, E2E и screenshots. Полноценный WCAG conformance claim не делается.

## Результаты

| Проверка | Результат | Основание / граница |
|---|---|---|
| Нативный reflow 1440/390/320 CSS px | Пройден по горизонтальному переполнению | `scrollWidth == viewport`; снимки в evidence. Удобство всех разделов отдельно не доказано. |
| Landmark/основной заголовок | Присутствуют main, nav, complementary и один H1 в проверенной оболочке | [`accessibility-probe.json`](evidence/accessibility-probe.json) |
| Упрощённый поиск безымянных controls | 0 совпадений среди обнаруженных видимых кандидатов | Эвристика, не полноценная accessibility tree проверка. |
| Видимый фокус | Видимое кольцо наблюдалось на первой навигационной остановке | [`dashboard-first-tab-focus.png`](evidence/dashboard-first-tab-focus.png) |
| Tab | Первый Tab попадает в основную навигацию; фокус продолжает идти по оболочке | Отдельный skip-link не обнаружен. Проверить маршрут к main без прохождения всей навигации. |
| Escape / command dialog | Dialog открывается; Escape закрывает | Начальный фокус в поле поиска подтверждён. Возврат фокуса провален: UX-02. |
| Graph keyboard | Провален для Workbench: узел фокусируется, Enter/Space не открывают инспектор | UX-01 и `architect-keyboard-probe.json`. |
| Reduced motion | `prefers-reduced-motion: reduce` виден браузеру; найдены два CSS media match | Не проверено полное подавление движения во всех модулях. |
| ARIA naming | У фокусируемого узла есть group роль и описание React Flow; явное имя не обнаружено | Не утверждается, что имя отсутствует для screen reader; сценарная проблема выбора подтверждена. |

## Дефекты с критериями

### A11Y-01 / UX-01 — узлы Workbench не выбираются клавиатурой (P1)

Воспроизведение: открыть процесс, добавить узел, закрыть инспектор, Tab к узлу, Enter/Space. Фактически selection/инспектор не меняются. Ожидается равенство клавиатурного и pointer сценария. Исправление принимается, когда узел выбирается, инспектор доступен, изменения можно внести и отменить, а фокус остаётся управляемым. См. [`architect-keyboard-probe.json`](evidence/architect-keyboard-probe.json).

### A11Y-02 / UX-02 — фокус теряется после Escape (P2)

Воспроизведение: открыть поиск команд, Escape. Палитра закрывается, фокус возвращается в BODY. Ожидается возврат на вызвавший элемент. Критерий — тест для trigger и горячей клавиши, без потери позиции Tab. См. [`accessibility-probe.json`](evidence/accessibility-probe.json).

### A11Y-03 — обход повторяющейся навигации не установлен (P2, уточнить)

Первый Tab с начальной страницы проходит к элементу основной навигации; skip-link не найден в live DOM. Воспроизведение: загрузить dashboard, нажимать Tab до попадания в main и посчитать остановки. Ожидается быстрый обход повторяющегося shell либо эквивалентный способ. Точное число шагов и проверка на всех маршрутах не завершены; рассматривать как кандидат на валидацию, а не подтверждённое нарушение WCAG без полной проверки.

## Непроверенные критерии

- Контраст текста, границ, disabled/focus/hover и семантических состояний для полной матрицы тем.
- Screen reader: NVDA, JAWS, VoiceOver, объявления async state и ошибки формы.
- 200%/400% масштаб браузера и системный текст; forced-colors/high contrast.
- Управление каждым модулем без мыши; доступные альтернативы drag, reorder, canvas panning.
- Реальное уменьшение/удаление motion во всех расширениях, high frequency interaction и focus trap для каждого диалога.
- Touch target sizes, coarse pointer и мобильные screen readers.

## Источники критериев

Использованы [WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/), [ARIA APG Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/), [Modal Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), [React Flow Accessibility](https://reactflow.dev/learn/advanced-use/accessibility), Deft [Accessibility](https://usedeft.dev/topics/accessibility) и [Testing](https://usedeft.dev/topics/testing), [Better Accessibility](https://usedeft.dev/skills/jakubkrehel/better-accessibility), [Accessibility Audit](https://usedeft.dev/skills/squirrelscan/accessibility-audit), [Remove Animations](https://usedeft.dev/skills/emilkowalski/remove-animations).
