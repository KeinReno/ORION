# ORION Design Contract — Precision Orbit

**Статус: `DESIGN_CONTRACT_APPROVED`**  
**Утверждённое владельцем направление: Precision Orbit**  
**Для реализации: агент 05**

## 1. Авторитет и назначение

Этот файл — единственный визуальный контракт для Task 03.2 / Task 05. Он уточняет, как применять уже существующие `@orion/ui` primitives, theme engine и токены к текущему ORION. [DESIGN_TOKENS.json](DESIGN_TOKENS.json) — машинно-читаемая карта тех же значений и алиасов; он не является отдельной палитрой или вторым источником runtime.

Precision Orbit продолжает утверждённую KAIDEN Precision основу: графитовые поверхности, Onest, спокойный золотой акцент, плоские рабочие области и компактная предметная навигация. Это единственное выбранное направление. Midnight Grid и Arctic Reading остались материалом сравнения Task 03.1 и не входят в спецификацию для реализации.

## 2. Область изменений

- Визуальная иерархия Application Shell, Architect, Workbench и существующих встроенных панелей.
- Совместное применение токенов темы и `@orion/ui` компонентов.
- Визуальные состояния уже имеющихся контролов и элементов данных.
- Эталонные изображения из [prototypes/evidence/precision](prototypes/evidence/precision/).

Не менять бизнес-логику, маршруты, модели и владельцев данных, состав/доступность модулей, сохранение и синхронизацию, API, поведение плагинов, Dockview/React Flow или их возможности. Не вводить новые действия и состояния продукта только ради макета. Сохранить существующие шесть пользовательских пресетов тем; они меняют цветовую палитру в рамках одной системы и не являются альтернативными визуальными направлениями.

Зависимости остаются `Core → Contracts / SDK → Modules → Extension Points → Plugins`. Shell владеет layout и навигацией, `@orion/ui` — primitives, overlays, темы и motion utilities, Architect/Workbench и панели — своим содержимым. Плагины используют существующие typed UI slots и семантические токены.

## 3. Токены и область темы

1. `packages/ui/src/theme-engine.ts` — данные шести существующих палитр. Для этой визуальной системы исходный preset — `PRECISION_THEME`.
2. `packages/ui/src/design-tokens.ts` / `theme.css` — публичные семантические, примитивные и component aliases. Не копировать значения палитры в потребители.
3. **Каноническая область:** `--kaiden-*`, вычисленная `ThemeProvider` или `themeDocumentVariables()`.
4. **Совместимость:** существующие `--orion-color-*` следуют своим `--kaiden-*` значениям в той же области провайдера. Корневые aliases и `html[data-orion-design="precision"]` сохраняются для существующих потребителей вне провайдера. Не рассчитывать на alias, вычисленный только в `:root`, для переопределения дочерней темы.
5. Accent, foreground акцента, focus и статусные цвета семантически различны. Золото не подменяет success/warning/danger/info. Статус всегда имеет текст, значок или форму помимо цвета.
6. Компоненты потребляют semantic/component tokens; новые token names допускаются только при устойчивой семантической роли и с владельцем в `@orion/ui`.

Точная карта `--kaiden-*` ↔ `--orion-color-*`, type/spacing/radius values и границы проверки приведены в [DESIGN_TOKENS.json](DESIGN_TOKENS.json). `themeVariables()`, `themeDocumentVariables()`, `theme.css` и root bridge согласованы. Task 05.2 Stage A показывает browser evidence для Workbench root Precision и nested Arctic preview: [capture report](../tasks/05-engineering/evidence/token-scope-regression.json). Portal computed styles, все фактические consumer surfaces и native WebView2 остаются отдельными acceptance checks.

## 4. Визуальные правила

- Сохранять плотную рабочую компоновку с чёткими границами областей, спокойной типографикой и ограниченным числом акцентных деталей.
- Основные поверхности: canvas → surface → elevated; использовать тональные переходы и границы, не оборачивать каждую группу во вложенную карточку.
- Accent применяется к основному локальному действию, активной навигации, выбранному узлу/объекту и focus cue в рамках существующей семантики.
- Onest Variable — интерфейсный текст; IBM Plex Mono — идентификаторы, пути, diffs и выровненные числовые данные. Сохранять русские glyphs и platform fallbacks.
- Компактная плотность остаётся существующим пользовательским предпочтением. Не менять сохранённый выбор; не уменьшать микротекст ради вмещения. Критическое указание не должно опираться только на micro.
- Радиусы и кнопки остаются прямоугольными и сдержанными; крупные поверхности не получают декоративную тень. Тень остаётся у существующих overlay/transport элементов.
- Сохранить KAIDEN emblem, enabled module icons, workspace identity, open-work tabs, active content и существующие route/action placements.

## 5. Спецификации поверхностей

### Application Shell

- Постоянная module rail показывает все включённые модули; иконки имеют доступные имена. Текущий модуль различается accent seam и тональным фоном, а не одним цветом.
- Workspace/project navigation остаётся отдельным контекстом от module rail. Текущая область и workspace identity доступны и в свернутом виде. Не менять группировку или scope существующих маршрутов.
- Верхний shell сохраняет глобальные действия и открытые панели/вкладки. Активная вкладка читается как часть текущей рабочей поверхности, неактивные остаются различимы и имеют существующие close/dirty affordances.
- Dockview splitters и вкладки сохраняют существующее изменение размера/раскладку, restoration, detach и focus behavior. Не вводить параллельную модель вкладок.
- Состояния shell: обычное, hover, focus-visible, active/selected, collapsed, resizable, loading/empty/error контекста, offline/connection status — только когда текущая система предоставляет их. Для пустой панели отображать существующее empty state вместо фиктивных данных.
- На панели ниже 900 px детали используют уже существующее правило конкретного consumer. При ширине порядка 1280 px основной контент, активный заголовок и главная команда остаются доступны; вторичные панели могут переходить или скрываться только согласно текущему responsive behavior, без потери доступа к действию. Не навязывать desktop-прототип как единственную компоновку.

### Architect

- Architect остаётся текущей группой существующих схем архитектуры, процессов и кодовой базы. Не сливать их модели и не добавлять canvas features.
- Canvas — главный рабочий участок; controls zoom/fit, undo/redo, mini-map, меню узлов/связей отображают только существующие действия. Геометрия узлов и связь читаются на фоне спокойной сетки; ребро остаётся различимым на фоне без опоры на цвет.
- Обычный узел, выбранный узел и выбранное ребро имеют отдельный визуальный контур. Selected-node inspector показывает существующие поля/связи/состояние привязки; selected-edge inspector — существующие тип и подпись. Невыбранное состояние не удерживает пустую панель свойств, если текущая схема этого не делает.
- Focus-visible на node/edge и canvas controls остаётся видимым. Keyboard/non-drag путь для действий схемы — отдельный acceptance slice агента 05 (PR05-02); сохранять его текущие data/API контракты и не реализовывать это через изменение workflow или diagram logic в visual package.
- Состояния: начальная загрузка редактора с текстовым status; пустая схема с текущим действием создания; выбранный объект; несохранённое/сохраняемое/сохранённое; ошибка загрузки/сохранения или ревизии с существующей причиной и recovery action; недоступная/несвязанная кодовая привязка с текстовым пояснением. Disabled controls не теряют имя и контекст.
- Не менять React Flow, schema, ID, save/CAS, undo/redo, import/export, привязки и предупреждения.

### Workbench

- Workbench сохраняет Dockview как основной контейнер панелей, с существующими tab, split, resize, detach, close, reorder, restore и dirty-guard сценариями.
- Панель организует собственные toolbar, контент и contextual inspector; editor/diff content остаётся читаемым и прокручиваемым независимо от оболочки. Не превращать файлы/diff и project data в статические mock-метрики.
- Активная группа, активная вкладка, неактивная вкладка, изменённая вкладка/файл и splitter различаются тоном, границей и/или текстовой меткой. Не использовать только золотую окраску статуса файла.
- Состояния: loading/error/empty только по фактическому состоянию существующего loader/content; dirty/saved/conflict только когда их сообщает текущая модель. Закрытие с несохранёнными изменениями сохраняет существующий guard. Закрытие/перетаскивание доступно поддерживаемыми мышью и клавиатурой действиями.
- Панели сохраняют текущие identifiers, data providers, lifecycle и persistence. Не менять поведение Dockview ради визуального совпадения.

### Остальные существующие общие компоненты

| Компонент | Визуальная спецификация | Состояния, которые должны быть предусмотрены |
|---|---|---|
| Buttons / icon buttons | Один primary в локальной группе; outline для равноправного второго действия; ghost/quiet для toolbar; danger только у destructive action. Геометрия и иконка из общих primitives. | default, hover, focus-visible, pressed, disabled, pending/busy, success/error result там, где `ButtonStatus` используется; у icon-only — accessible name. |
| Fields / form controls | Видимая label, значение и ошибка связаны программно; placeholder лишь пример, не замена label. | empty, filled, focus-visible, invalid + текст причины/исправления, disabled, readonly, busy где применимо. Сохранить существующие HTML/ARIA semantics. |
| Lists / tables / trees | Стабильные колонки и ритм строк; длинное значение доступно без перекрытия controls; выбранная строка имеет тон и границу. | loading, empty, error, selected, focus-visible, hover, grouped, disabled/unavailable item и длинное значение. |
| Tabs / workspace switcher | Активная поверхность сопряжена с контентом; неактивный текст остаётся читаемым; действия close/reorder только если они уже поддерживаются. | active, inactive, focused, dirty/saving, overflow, disabled/closing where applicable. |
| Panels / inspectors | Использовать существующие `PanelShell`, header/body, semantic surface и divider. Размер и перенос определяются host layout. | expanded/collapsed, selected context, empty/no selection, loading, error, narrow/resized. |
| Menus / dialogs / popovers | Существующие overlay primitives; ясная точка привязки, одна уровневость action hierarchy, фон не затмевает текущий контекст. | closed/open, initial focus, active item, no results, invalid, submit busy, success/error, Escape/cancel и возврат фокуса. |
| Status, notifications, save markers | Использовать status semantics, не brand accent; постоянная ошибка остаётся в контексте действия. | pending, saved, warning, failed, offline; пара значка/формы и текста, live announcement только для динамических изменений по существующему API. |
| Empty/loading/error surfaces | Сохранять полезный контекст и существующую recovery/action path; skeleton не подменяет сообщение. | loading с `aria-busy`/status, empty с доступным уже существующим следующим действием, error с причиной и повтором/восстановлением если оно уже предусмотрено. |

## 6. Доступность

Проектная цель для визуальной приёмки — **WCAG 2.2 AA** как современная базовая версия для веб-интерфейса; существующие ограничения и более строгие локальные правила проекта сохраняют силу. Этот контракт задаёт проверяемые требования, но сам по себе не подтверждает соответствие.

- Semantics прежде всего: native controls; accessible name/label; `aria-selected`, `aria-expanded`, `aria-pressed`, `aria-busy`, alert/status association — только для фактической модели компонента.
- Каждый основной путь имеет keyboard equivalent. Focus-visible различим на каждом фактическом фоне. Dialog/menu сохраняют текущие focus entry, Escape, close и focus return правила.
- Status, selected, error, focus и selection не передаются только цветом. Не удалять zoom и не делать hover-only действия.
- Проверять обычный текст минимум 4.5:1; крупный текст и смысловые UI-boundaries/focus — минимум 3:1 по фактическому сочетанию токенов и поверхности. Accent foreground проверять на заполненном control отдельно.
- Рабочая область должна оставаться доступной при 200% zoom и reflow; при узкой panel width действия не уезжают за viewport, не обнуляют ширину основного текста и не перекрывают соседние элементы.
- Для Architect/Workbench graph input сохраняются keyboard path и не-drag эквивалент существующих действий. Уведомлять об изменении статуса/saving/error только по уже имеющемуся mechanism.
- Системный `prefers-reduced-motion` имеет приоритет над настройкой приложения и сводит движение к `off`; сохранять конечный state cue. Не добавлять движение для декора.
- Визуальные скриншоты не подтверждают screen reader, полную клавиатурную приёмку, все contrast pairs или native desktop поведение. Эти slice отмечаются отдельными результатами Task 05.

## 7. Motion

- Для новых visual effects motion не добавлять. Перенос/подсказка допустим только когда существующее движение обозначает изменение состояния или помогает пространственному переходу.
- CSS duration primitives остаются текущими `--kaiden-motion-fast: 120ms` и `--kaiden-motion-ui: 180ms`, где конкретный consumer уже их использует.
- Для Framer Motion использовать существующие `MotionLevelProvider`, `useMotionLevel()` и `useMotionSpring("snap" | "smooth")`; не создавать локальную параллельную систему easing/springs и не менять lifecycle callbacks.
- OS reduce → `off` независимо от пользовательского `calm`/`expressive`; глобальный reduced-motion CSS убирает длинные transition/animation, декоративное движение не запускается. После отключения motion focus, visibility, layout и итоговое состояние остаются корректными.
- Скриншот сравнивать в устойчивом final state; transition промежуточный frame не является эталоном.

## 8. Допуски реализации и визуальная приёмка

Референсы: [пять существующих поверхностей Precision Orbit](prototypes/evidence/precision/) — `home`, `architect`, `workbench`, `settings`, `tasks` при 1920×1080, 1600×900 и 1280×800. Съёмка описана в [capture-report.json](prototypes/evidence/capture-report.json). Это статические reference screens, не live application acceptance.

Для сопоставления используйте один commit/build, маршрут, профиль модулей, fixture/data, theme, density, viewport и panel sizes. Применяйте pixel-diff проекта, если он доступен; рассматривать diff в полном разрешении, не auto-update golden.

**Допустимы:**

- До 4 CSS px сдвига границ крупных layout regions и до 2 CSS px для внутренних отступов/границ при одинаковом viewport; различия сглаживания шрифта на краях glyphs.
- Reflow/скрытие вторичной панели, перенос длинного русского текста и изменение числа видимых строк только когда это следует из текущей container width, сохранённой плотности или содержимого. Основное действие, активная точка контекста и полный текст остаются достижимы.
- Различия динамической даты, имени/числа объектов и сохранённого пользовательского состояния только если baseline и candidate используют зафиксированно разные fixtures/preferences; такие области нельзя выдавать за pixel parity.
- Временная разница во время анимации; сравнивать после idle. Игнорировать только документированные, узкие nondeterministic regions.

**Не допускаются:**

- Подмена Precision tokens, семантики статусов, focus, selected/disabled/error cues, типографической роли или работающей команды.
- Перестройка layout в точном viewport без задачи от текущего responsive rules; исчезновение enabled module, workspace identity, активного файла/узла, inspector доступа или primary action.
- Переполнение/обрезание критичного текста, потеря доступного имени, цвет-only state, missing loading/error/empty states или изменение данных/логики для соответствия screenshot.
- Маски, скрывающие содержимое, широкие auto-accept областей, смешение screenshots разных theme/density/data/profile или утверждение runtime parity только по prototype.

Любое intentional отклонение фиксировать с причиной, затронутой областью и равным before/after capture. Значительное отклонение без approved scope — regression либо inconclusive, не silent design interpretation.

## 9. Handoff и пределы приёмки

Агент 05 получает этот файл вместе с [DESIGN_TOKENS.json](DESIGN_TOKENS.json) и Precision Orbit screenshots. Предыдущие варианты и их comparison report — историческая запись выбора 03.1 и не являются источниками реализации. Agent 05 выполняет кодовую интеграцию только в согласованной задаче и оставляет бизнес-логику, persisted data, API, modules и plugin contracts как есть.

Source mapping alias bridge присутствует, но browser computed-style matrix, screen-reader walk и все runtime screenshots должны быть проверены агентом 05 отдельно. До таких проверок настоящий документ утверждает направление и договорённость по дизайну, а не завершённую runtime/installed acceptance.
