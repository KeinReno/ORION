# Priority skill evaluation matrix

Дата среза: 2026-11-28. Для каждого приоритетного навыка выполнены десять исследовательских проходов. Deft MCP вернул полный SKILL.md; доступные references читались отдельно. URL и pin SHA приведены в SOURCE_PROVENANCE.md. Совместимость означает переносимость процедуры в текст, но не подтверждает доступность конкретного браузера/CLI или эмпирическую работу конкретной модели.

## 1. Impeccable — pbakaus/impeccable/impeccable

1. **Назначение:** полный frontend design/review/refinement; режимы Persuade, Operate, Read, Experience.
2. **SKILL.md:** 12,694 знака, версия 4.11.1, Apache-2.0; setup, mode selection, правила и маршрутизатор задач.
3. **References:** Deft перечисляет 30 playbooks, включая craft floor, critique, audit, motion, live и hooks; весь набор не прочитан.
4. **Автоматизация:** launcher/cmd, скачиваемый self-contained binary, context loader, screenshot capture, hooks. Не запускались.
5. **Решения:** определить режим поверхности, следовать brief, отличать refinement от redesign, проверять incumbent render, прочесть craft floor перед edit и визуально проверить результат.
6. **Codex/Luna:** текст переносим; launcher/hooks специфичны и не проверены на Luna.
7. **ORION:** Operate режим полезен; ORION contracts, tokens, scope и parity старше навыка.
8. **Конфликты:** широкий router дублирует узкие skills; finish-the-job расширяет scope; hook и DESIGN.md могут менять побочные файлы.
9. **Лицензия/безопасность:** upstream Apache-2.0; бинарный downloader — отдельный риск цепочки поставки.
10. **Решение:** ADAPT: mode/evidence/scope; исключить launcher, hooks, авто-DESIGN.md и право на общий redesign. Deft URL сопоставлен с pinned source.

## 2. Reference Design Contract — nexu-io/reference-design-contract

1. **Назначение:** превратить вкусовые сигналы и референсы в визуальный контракт и handoff.
2. **SKILL.md:** 5,188 знаков; DESIGN.md, design-contract.md, implementation-handoff.md, preview опционален.
3. **References:** checklist.md прочитан: evidence/confidence, keep/change/do-not-copy, одна позиция, точные constraints и quality gate.
4. **Автоматизация:** скриптов нет; запись артефактов и возможный HTML preview.
5. **Решения:** зафиксировать поверхность/аудиторию, изучить источники, разделить сохраняемое и изменяемое, выбрать направление, записать риски и gate.
6. **Codex/Luna:** portable; чтение URL зависит от доступного инструмента.
7. **ORION:** только для proposals; существующие ORION tokens, @orion/ui, contracts и поведение сохраняются.
8. **Конфликты:** преждевременная фиксация; 9-секционный формат может дублировать docs; preview может стать parallel implementation.
9. **Лицензия/безопасность:** repository Apache-2.0; внешнего исполнения/публикации нет.
10. **Решение:** ADAPT traceability и handoff, пользоваться существующей документацией ORION. Checklist прочитан через Deft.

## 3. Build a Design System — arla6ka/build-design-system

1. **Назначение:** развивать систему из действующего UI, по фазам.
2. **SKILL.md:** 9,143 знака; инвентаризация, baseline, токены, компонент, пилот, readiness.
3. **References:** glossary.md, taste.md, tokens.md, components.md прочитаны из pinned upstream. Glossary включает run branch и .git/info/exclude; taste bans — preferences, не политика ORION.
4. **Автоматизация:** check-system.mjs и oklch.mjs изучены как текст, не запускались. Checker использует fs/child_process, временные fixtures, Node child processes и git rev-parse; init/ratchet режимы пишут конфиги/allowlist. Skill также требует capture runner с защитой от backend writes, codemod и pixdiff.
5. **Решения:** baseline → semantic tokens → behavior/prop parity → audits → pilot → before/after capture → измерить остаток.
6. **Codex/Luna:** процесс portable; конкретные captures/scripts зависят от environment.
7. **ORION:** fit к @orion/ui и темам, если ограничить scope и не обходить typed slots.
8. **Конфликты:** skill меняет .git/info/exclude, предпочитает branch/worktree, требует planted failing case, helper tools/captures и codemod. Это меняет checkout и неуместно в read-only research.
9. **Лицензия/безопасность:** parent MIT. Checker создаёт/удаляет временные файлы и запускает процессы; init пишет проектные конфиги. Ничего не запускалось.
10. **Решение:** ADAPT baseline, semantic tokens, parity и pilot method; не переносить scripts, branch strategy, planted mutation или auto-init.

## 4. Design Audit — bencium/design-audit

1. **Назначение:** аудит существующего UI и phased plan.
2. **SKILL.md:** 6,149 знаков; просит DS, frontend rules, flows, PRD, stack, progress, lessons и live walkthrough.
3. **References:** design-principles и audit-template упомянуты. Два предполагаемых raw paths на pinned SHA вернули 404; содержимое неизвестно.
4. **Автоматизация:** скриптов нет; предполагается ручная проверка на разных ширинах.
5. **Решения:** audit → reduction filter → plan → approval → implementation/review.
6. **Codex/Luna:** текст portable; approval gate — особенность workflow.
7. **ORION:** пригодны evidence и фазы; не покрывает plugin-off, desktop, keyboard и parity.
8. **Конфликты:** ожидание approval излишне при уже заданном scope; premium/reduction эвристики могут конфликтовать с продуктовой истиной.
9. **Лицензия/безопасность:** parent MIT; исполняемый код не указан.
10. **Решение:** REFERENCE для phased reporting; gate и эстетические assumptions не переносить. Не приписывать отсутствующим references неизвестные правила.

## 5. Redesign Existing Projects — nexu-io/redesign-skill

1. **Назначение:** улучшить проект, сохранив функциональность и не переписывая с нуля.
2. **SKILL.md:** 15,623 знака; audit по типографике, цвету, layout, states, content, components, icons и code.
3. **Доп. материалы:** не перечислены; указан upstream taste-skill, который отдельно не проверялся.
4. **Автоматизация:** не заявлена.
5. **Решения:** scan → checklist diagnosis → targeted improvements.
6. **Codex/Luna:** portable text; примеры шрифтов и стилей не доказывают применимость.
7. **ORION:** checklist можно брать выборочно; не подходит как default к established desktop UI.
8. **Конфликты:** рецепты менять шрифты/поверхности без ORION DS evidence; возможен незапрошенный redesign и пропуск данных/модульности.
9. **Лицензия/безопасность:** openmotion Apache-2.0; внешние side effects не заявлены.
10. **Решение:** REFERENCE, выборочные вопросы после утверждения задачи; upstream attribution и pin проверены.

## 6. Plan Design Review — nexu-io/plan-design-review

1. **Назначение:** дизайнерский review с оценками 0–10.
2. **SKILL.md:** 1,255 знаков; говорит curated from gstack и требует смотреть upstream README; rubric отсутствует.
3. **Доп. материалы:** README gstack на pinned SHA прочитан; он описывает slash-command роли, но точный rubric-файл этой Deft записи не установлен.
4. **Автоматизация:** не установлена из короткого pointer.
5. **Решения:** оценка dimension и стандарты 10 переданы upstream.
6. **Codex/Luna:** переносима лишь идея; точный workflow неизвестен.
7. **ORION:** gate уместен только по реальным flow, a11y, responsive/theme и runtime evidence.
8. **Конфликты:** ложная точность score; дублирование аудитов; универсальный merge gate.
9. **Лицензия/безопасность:** root gstack MIT; per-file provenance неполон без точного пути rubric.
10. **Решение:** REFERENCE; заменить score на blocker/should-fix/note с доказательствами. Deft entry — pointer, не полный метод.

## 7. UI Review — arla6ka/ui-review

1. **Назначение:** review rendered screens/flows с keyboard, a11y, mobile и motion.
2. **SKILL.md:** 5,462 знака; render is evidence; scope, captures, probes, verdict last.
3. **References:** criteria.md прочитан из pinned upstream; критерии названы стартовым набором, согласованные local rules имеют приоритет.
4. **Автоматизация:** lint и live screenshot/navigation; свой runner не объявлен.
5. **Решения:** fresh route per width/state; local-only keyboard/focus/loading/error/reduced-motion/touch probes; findings с location/width/evidence; не нажимать действия, меняющие shared data; responsive claims требуют measured probe.
6. **Codex/Luna:** evidence logic portable; browser/reviewer panels не гарантированы.
7. **ORION:** добавить Dockview width, module disabled и default-full parity.
8. **Конфликты:** viewport не заменяет панель; не запускать lint/tests вопреки политике; panel-review может быть недоступен.
9. **Лицензия/безопасность:** parent MIT; сервисов нет.
10. **Решение:** ADAPT findings/not-verified; сохранять local-only boundary и не трогать shared data. Criteria прочитан.

## 8. Improve Animations — emilkowalski/improve-animations

1. **Назначение:** read-only motion audit и detailed handoff.
2. **SKILL.md:** 8,611 знаков; не меняет source; recon → audit → vet/priority → plans.
3. **References:** AUDIT.md/PLAN-TEMPLATE.md прочитаны: восемь групп, точные values, source paths, snippets, exemplar, scope/severity.
4. **Автоматизация:** скан репозитория, runnable dependency не объявлена.
5. **Решения:** stack/tokens/frequency → categories → priority → планы для zero-context executor.
6. **Codex/Luna:** подробный план даёт model-neutral handoff.
7. **ORION:** использовать существующие motion tokens и browser/desktop distinction.
8. **Конфликты:** read-only против animate/remove; частотные пороги — эвристика; approval phase может дублировать авторизацию.
9. **Лицензия/безопасность:** MIT; логи/артефакты всё равно редактировать от секретов.
10. **Решение:** ADAPT audit boundary и handoff; пороги считать подсказкой. References прочитаны.

## 9. Animate — emilkowalski/animate

1. **Назначение:** реализовать одну анимацию, допуская решение «не добавлять».
2. **SKILL.md:** 12,039 знаков; should animate → purpose → tool → property → timing → interruption/exit → reduced motion.
3. **Reference:** RECIPES.md прочитан; примеры зависят от токенов и конкретных primitives.
4. **Автоматизация:** нет; модифицирует исходный код.
5. **Решения:** доказать purpose, применить самый простой механизм, расширять имеющиеся токены, учитывать reduced motion.
6. **Codex/Luna:** portable reasoning; нужен фактический UI stack.
7. **ORION:** использовать только в существующих interaction contracts.
8. **Конфликты:** implementation mode противоположен audit-only и subtract-only; примерные значения нельзя считать design tokens.
9. **Лицензия/безопасность:** MIT; внешний runner не описан.
10. **Решение:** ADAPT sequence; 0 motion допустимо; recipe values не копировать без проверки.

## 10. Remove Animations — emilkowalski/remove-animations

1. **Назначение:** subtract-only удаление/сокращение ненужного motion.
2. **SKILL.md:** 11,409 знаков; проверить unmount/transition hazards; dependency не удалять; сохранить документированные решения.
3. **References:** не перечислены.
4. **Автоматизация:** edits/cleanup; внешних scripts нет.
5. **Решения:** проверить необходимость/частоту, найти кандидатов, безопасно удалить/сократить, отчитаться также о сохраненном.
6. **Codex/Luna:** узкий scope portable; рендер надо проверять.
7. **ORION:** high-frequency actions важны; сохранить focus, panel close и spatial transitions.
8. **Конфликты:** несовместим с adding/retuning из animate; frequency не абсолютный закон.
9. **Лицензия/безопасность:** MIT; dependency removal влияет на lockfile и другие поверхности.
10. **Решение:** ADAPT subtract-only и kept list, сочетать с a11y/interaction check.

## 11. Better Accessibility — jakubkrehel/better-accessibility

1. **Назначение:** semantics, keyboard/focus, forms, announcements, targets, motion и zoom по WCAG 2.2.
2. **SKILL.md:** 10,475 знаков; отдельные keyboard и screen-reader walks, фиксация нарушенного критерия.
3. **References:** прочитаны focus-and-keyboard, forms, hit-areas, motion-and-zoom, screen-readers, semantics-and-aria.
4. **Автоматизация:** CLI нет; нужен ручной browser/assistive tech.
5. **Решения:** native controls, focus/keyboard, labels/errors, status, non-color cue, reduced motion, zoom/reflow, alt purpose.
6. **Codex/Luna:** portable HTML methods; SR availability нужно честно записать.
7. **ORION:** высокий fit; добавить Tauri/WebView, Dockview и theme variants.
8. **Конфликты:** web landmarks/mobile advice может быть неуместен desktop; один manual pass не certification.
9. **Лицензия/безопасность:** parent MIT; execution/upload нет; WCAG criteria проверять актуально.
10. **Решение:** ADOPT метод, не текст; сохранить проверяемые требования и границы доказательств.

## 12. Accessibility Audit — squirrelscan/accessibility-audit

1. **Назначение:** markup checks, группировка по templates, handoff для ручной проверки.
2. **SKILL.md:** 6,455 знаков, 0.1.3; прямо предупреждает, что это не axe/full WCAG.
3. **Reference:** README.md прочитан; описывает CLI/cloud MCP и заявляет Codex compatibility.
4. **Автоматизация:** squirrel CLI или cloud MCP, выбор surface/full, WCAG level и report format.
5. **Решения:** auth/cost/effects до запуска; skipped ≠ pass; сгруппировать, исправлять по приоритету, завершить manual keyboard/SR.
6. **Codex/Luna:** Codex заявлен; внешняя установка/connection нужны; Luna не подтверждена.
7. **ORION:** взять прозрачность и grouping; crawler не доказывает desktop/module parity.
8. **Конфликты:** cloud может брать кредиты, публиковать отчёт, сохранять сайт и включать расписание; не подходит внутреннему default.
9. **Лицензия/безопасность:** parent MIT. CLI не устанавливать/запускать в штатном потоке.
10. **Решение:** ADAPT honesty/coverage/manual checks; запрещены cloud, upload, billable scan и publish без отдельного разрешения.

## 13. Diagnosing Bugs — mattpocock/diagnosing-bugs

1. **Назначение:** диагностика hard bugs/performance, не общий UI review.
2. **SKILL.md:** 8,661 знак; 6 фаз: red loop, reproduce/minimize, hypotheses, instrumentation, fix+regression seam, cleanup.
3. **References:** нет; читает glossary и ADR при наличии.
4. **Автоматизация:** предлагает test/HTTP/browser/trace/fuzz/bisect, но готовый runner не заявлен.
5. **Решения:** symptom-specific loop → minimal repro → falsifiable predictions → one variable → regression check → cleanup.
6. **Codex/Luna:** portable; объем диагностики должен зависеть от сложности дефекта.
7. **ORION:** применить к UI/runtime bug на правильной поверхности, защитить данные и читать contracts.
8. **Конфликты:** навязывает показать список гипотез; запрещает рассуждать без loop; tests могут противоречить запросу не запускать их.
9. **Лицензия/безопасность:** MIT; skill требует редактировать секреты/auth headers и удалять debug logs.
10. **Решение:** ADAPT repro/minimize/falsify/cleanup; дать ограниченный путь, если воспроизведение недоступно. Tests запускать только по запросу/локальному требованию.

## Итог

Разделить research, design contract, implementation, audit, accessibility, visual compare и release evidence. Scope пользователя и документы ORION главнее стороннего skill. См. SKILL_CONFLICTS.md и ORION_SKILL_ARCHITECTURE.md.
