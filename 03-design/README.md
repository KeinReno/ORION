# ORION Rust — Task 03 design handoff

**Статус: `DESIGN_CONTRACT_APPROVED`**  
**Единственное утверждённое направление: Precision Orbit**

Контракт и токены заданы в [DESIGN_CONTRACT.md](DESIGN_CONTRACT.md) и [DESIGN_TOKENS.json](DESIGN_TOKENS.json). Они опираются на фактический `@orion/ui` theme engine; новые runtime палитры и функции не вводятся. Материалы Midnight Grid и Arctic Reading — историческое сравнение Task 03.1, не варианты для реализации.

## Для агента 05

- Реализовывать только Precision Orbit с сохранением текущей логики, данных, theme preferences, module/extension ownership и поведения.
- Сверять все token use с [DESIGN_TOKENS.json](DESIGN_TOKENS.json); alias `--orion-color-*` остаётся совместимым именем для текущих consumers.
- Основная спецификация shell/Architect/Workbench и отклонений — [DESIGN_CONTRACT.md](DESIGN_CONTRACT.md); состояние общих компонентов — [COMPONENT_SPECIFICATION.md](COMPONENT_SPECIFICATION.md).
- В `tasks/05-engineering/DESIGN_SYSTEM_INTEGRATION.md` описан совместно согласованный alias bridge для PR05-01.
- Эталонные снимки утверждённой концепции: [prototypes/evidence/precision](prototypes/evidence/precision/). Сравнение Task 03.1 хранится отдельно и не является source of implementation.

## Материалы

- [prototypes/index.html](prototypes/index.html) и [open-prototype.cmd](open-prototype.cmd) — статический прототип только Precision Orbit; rail открывает Dashboard, Architect, Workbench, Settings и Tasks.
- [capture-report.json](prototypes/evidence/capture-report.json) — захват выбранного прототипа при 1920×1080, 1600×900, 1280×800.
- [owner-selection.html](owner-selection.html), [SELECTION_GUIDE.md](SELECTION_GUIDE.md), [CONCEPT_COMPARISON.md](CONCEPT_COMPARISON.md) — историческая запись сравнения и выбора; решение уже зафиксировано.
- [VISUAL_IDENTITY.md](VISUAL_IDENTITY.md), [TYPOGRAPHY.md](TYPOGRAPHY.md), [ICONOGRAPHY.md](ICONOGRAPHY.md), [THEME_SYSTEM.md](THEME_SYSTEM.md), [DESIGN_ANTI_PATTERNS.md](DESIGN_ANTI_PATTERNS.md) — дополнительные правила выбранной системы.

## Эталонные экраны

Пять существующих поверхностей прототипа — Dashboard (`home`), Architect, Workbench, Settings и Tasks — захватываются при трёх одинаковых viewport: 1920×1080, 1600×900, 1280×800. Содержимое явно помечено как примеры. Файлы и capture metadata лежат в `prototypes/evidence/precision/<viewport>/`.

Статический прототип не обращается к API, не сохраняет данные и не подтверждает installed/runtime, screen-reader или plugin-disabled parity. Для этих проверок агент 05 использует соответствующие задачи и fixture проекта.

## Проверка материалов

В этом handoff прогнаны захват прототипа и проверка статического сравнения: 15 скриншотов Precision Orbit и 9 исторических состояний сравнения загружены; ошибочных страниц и горизонтального переполнения в зафиксированных ширинах нет. Браузерный computed-style scope matrix, screen reader, клавиатурная приёмка приложения, все реальные module states, installed desktop и persisted behavior не считаются подтверждёнными этими скриншотами.
