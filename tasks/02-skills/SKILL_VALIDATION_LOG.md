# ORION skills — practical validation log

**Дата:** 2026-11-28  
**Среда:** Windows, repo root `C:\Users\Reno\Desktop\ORION-Rust`, Codex CLI `0.171.0-alpha.13.2`, desktop build `26.1120.6357.0`.  
**Результат:** набор установлен в `.agents/skills`; сценарии явного и автоматического выбора прошли выборочную проверку. Автоматический выбор остаётся эвристикой модели, поэтому сценарии ниже — регрессионные пробы, а не гарантия выбора во всех моделях.

## Изменения по ревью

- Агент 06 дал **YES** на установку после целевых правок.
- Убрана методологическая атрибуция Bencium из `orion-ui-audit`; неподтверждённые материалы Bencium и plan-design-review не используются проектными навыками.
- Триггер `orion-accessibility` ограничен задачами доступности; release readiness маршрутизируется в `orion-release-gate`.
- `orion-ui-audit` отвечает за экран/flow, а `orion-release-gate` — за консолидацию результатов приёмки.
- Уточнены handoff `orion-ux-engineering` → `orion-ui-implementation`, допустимость scoped fix после motion-аудита и объём проверок дизайн-системы.
- `SKILL_CONFLICTS.md` теперь разрешает несколько независимых проверок, если они подтверждают разные критерии. Release gate агрегирует их, а не дублирует.
- Четыре ранее лежавших в `.agents/skills` снимка содержали только SKILL.md. Они обновлены до проверенной версии; новые scripts/references не устанавливались.

## Формат, установка и обнаружение

- Десять draft-версий проверены локальным `skill-creator/scripts/quick_validate.py`: **10/10 valid**. Проверены установленные копии: **10/10 valid**.
- Codex `debug prompt-input` в свежем CLI-процессе показал все десять repo-local имён, описаний и путей `.agents/skills/.../SKILL.md`.
- Изолированные `codex exec --ephemeral` создавали новые CLI threads и обнаруживали проектные навыки.
- Глобальный `config.toml`, исходники ORION и внешние скрипты не менялись/не устанавливались.
- Официальная документация Codex описывает прогрессивную загрузку, `$skill-name`/`/skills` для явного вызова и выбор по description для неявного вызова. Agent Skills format требует папку с `SKILL.md`, `name` и `description`; локальные копии соответствуют этим требованиям: [Codex Skills](https://developers.openai.com/codex/skills/), [Agent Skills specification](https://agentskills.io/specification).

## Практические проверки маршрутизации

| Вид | Проверка | Наблюдение | Итог |
|---|---|---|---|
| Явный вызов | `Use $orion-accessibility` + гипотетическая форма; запрет на файлы и tools | В новом CLI thread ответ начал с применения `orion-accessibility`, затем выдал чеклист keyboard, focus, labels, errors, reduced motion и ограничений scanner | PASS |
| Неявный вызов, позитив | Форма с неясным keyboard route, невидимым focus и неназванными screen-reader errors; без имени skill | Чеклист адресовал именно эти критерии и отделил непроверенное поведение runtime | PASS, наблюдаемо по содержанию; механизм остаётся модельным |
| Неявный вызов, негатив | Переименование toolbar label при уже утверждённом поведении и a11y-контракте | Accessibility-навык не был упомянут; ответ не начал аудит и запросил исходники для фактического изменения | PASS для отсутствия ложного a11y-триггера |
| Пакетная маршрутизация | 10 пар положительных/отрицательных кратких задач, без `$` и инструментов | Все 10 позитивных случаев сопоставлены целевому ORION skill; каждый негативный случай ушёл в другой узкий skill либо `NONE`, не в парный целевой skill | PASS; результаты по каждому навыку ниже |

Сессии CLI, использованные для сверки: явный вызов `01a22252-ddd3-7ed2-acef-abdf84b45f13`; неявная a11y-проверка `01a22253-499a-7ba1-b793-fe895b843a1b`; парная классификация `01a22254-3b4e-7c70-a9d8-86dae704b181`; негативная label-проба `01a22253-8c06-7e61-a442-72cfa3d17829`.

### Позитивные и негативные сценарии для каждого навыка

| Навык | Позитивный запуск | Негативный сценарий | Проба auto-route |
|---|---|---|---|
| `orion-design-research` | Сопоставить текущий экран с референсом и дать sourced brief с observed/inferred/unknown | Одобренная правка одного padding без нового направления | P: design-research; N: implementation |
| `orion-ui-architecture` | Новый plugin view требует typed cross-module slot | Label внутри прежнего owner без изменения контракта | P: ui-architecture; N: implementation |
| `orion-design-system` | Изменение общего semantic token с проверкой затронутых тем | Разовый feature margin | P: design-system; N: implementation |
| `orion-ui-implementation` | Реализовать уже согласованную empty-state кнопку | До начала UI придумать новую data policy | P: implementation; N: `NONE`/UX при изменении поведения |
| `orion-ux-engineering` | Специфицировать удаление: подтверждение, последствия, восстановление, keyboard path | CSS polish при заданном поведении | P: UX engineering; N: implementation |
| `orion-motion-engineering` | Добавить dialog enter/exit с reduced-motion поведением | Переименовать кнопку без смены переходов | P: motion engineering; N: implementation |
| `orion-accessibility` | Проверить keyboard/focus/имена/error announcements формы | Только сравнить два screenshot-а | P: accessibility; N: visual-regression |
| `orion-ui-audit` | Проверить rendered Settings на узкой ширине и описать воспроизводимые находки | Определить owner отсутствующего extension point | P: ui-audit; N: ui-architecture |
| `orion-visual-regression` | Сравнить screenshots одного route после token change на равных параметрах | Проверить keyboard без screenshot baseline | P: visual-regression; N: accessibility |
| `orion-release-gate` | Свести acceptance evidence для конкретного candidate build | Критиковать экран без запроса acceptance/readiness | P: release-gate; N: ui-audit |

Auto-route таблица отражает результат batch prompt. Она подтверждает различимость десяти описаний на этой версии Codex, но не обещает идентичный выбор другой модели или в задаче с несколькими одновременно релевантными целями. В неоднозначной задаче указывайте основной навык явно; независимые проверки подключайте только по критериям приёмки.

## Применение агентами 01–06

Нумерация привязана к текущим ORION рабочим направлениям (`tasks/01-architecture`, `tasks/02-skills`, `03-design`, `tasks/04-ux`, `tasks/05-engineering`); агент 06 ведёт проверку/согласование. Навыки — маршруты исполнения, не новые архитектурные полномочия.

| Агент / направление | Основной навык | Подключать по условию | Не использовать для |
|---|---|---|---|
| 01 Architecture | `orion-ui-architecture` | `orion-design-research` при внешних референсах; `orion-release-gate` для acceptance | Ре-классификации, уже установленные Migration Map |
| 02 Skills & research | `orion-design-research` | `orion-ui-architecture` для ORION owner/seam; `orion-design-system` для общего визуального контракта | Копирования каталожных инструкций без upstream provenance |
| 03 Design | `orion-design-system` | `orion-design-research` для направления; `orion-visual-regression` для визуального сравнения | Нового бренда/палитры без решения владельца |
| 04 UX | `orion-ux-engineering` | `orion-accessibility` по явным a11y-критериям; `orion-ui-audit` для rendered evidence | Реализации без согласованного действия/последствий, если они не определены |
| 05 Engineering | `orion-ui-implementation` | `orion-ui-architecture` при смене owner/seam; `orion-motion-engineering` для движения; `orion-visual-regression` при visual delta | Незатребованных redesign, migration, schema/API изменений |
| 06 Validation / review | `orion-ui-audit` для экрана; `orion-release-gate` для совокупной приёмки | `orion-accessibility` и `orion-visual-regression` как независимые проверки; проверять только заявленный runtime/profile | Вывода о desktop, persistence, API или physical device по одному screenshot/build |

## Краткая инструкция вызова

- Явно в Codex CLI/IDE: `/skills`, затем выбрать навык, либо `$orion-accessibility` (аналогично для остальных имён).
- Автоматически: формулируйте задачу по действию и границе из description; укажите, чего не менять. Если подходят несколько задач, назовите primary skill и только независимые критерии проверки.
- `orion-ui-audit` — только rendered review; `orion-visual-regression` — сравнимые captures; `orion-accessibility` — критерии и assistive paths; `orion-release-gate` — общий bounded verdict.
- Для UI-code изменений соблюдайте AGENTS.md и проверяйте только требования репозитория/задачи. Навыки не обходят owner, contracts, consent, privacy или scope.

## Task 02.2: versioning, worktree coverage, and ownership

- Frozen set: `orion-rust-skills@2026.11.28.1`. `SKILLSET_MANIFEST.json` records the version and SHA-256 of each of the ten canonical `SKILL.md` files; `baselineCommit` is the ORION code baseline, not a claim that uncommitted skill files are in that commit.
- `sync-skills.ps1` is a local PowerShell utility with no external modules. Default mode is check-only; it verifies canonical hashes before planning. `-Apply` copies only missing/mismatched `SKILL.md` files to an explicitly named Git checkout; a differing target is preserved unless `-Force` is supplied after review. It never deletes target files and rechecks each copied hash.
- Script checks: main checkout `10/10 MATCH`; Agent01 worktree `10/10 MISSING` in check-only mode. Isolated fixture: first install, post-copy verification, refusal to overwrite a deliberately changed target without `-Force`, and successful reviewed `-Force` repair all passed; fixture removed. No copy was attempted to Agent01.
- Worktree inventory (`git worktree list --porcelain`): main checkout and detached `C:\Users\Reno\.codex\worktrees\orion-01-architecture-base\ORION-Rust`, both at `2804ca3b2e348026b21944e95c2a661af6e70c7f`. Fresh `codex debug prompt-input` confirms ten skills in main; in Agent01 worktree it confirms none. Agent04 (`tasks/04-ux`) and Agent05 (`tasks/05-engineering`) are in main checkout, so discovery follows the main set.
- Read-only runtime check found Agent01's API `node.exe` at `127.0.0.1:14000`, its `postgres.exe` at `:55442`, and `orion-desktop.exe` all running from that worktree. Agent06 agrees that worktree must remain untouched while runtime is active; install/discovery verification there requires it to be idle and its owner/Agent01 to acknowledge. Do not infer current runtime from historical port notes.
- Ownership agreed with Agent06: Agent02 owns canonical `.agents/skills/**`, this manifest and sync utility; Agent01 owns `tasks/01-architecture/**` and its architecture worktree; Agent04 owns `tasks/04-ux/**`; Agent05 owns `tasks/05-engineering/**`. Product-source paths require their module owner. Do not overwrite duplicate/historical evidence artifacts.
- Environment rule agreed: worktrees isolate files, not ports, processes, databases or LocalAppData. Before starting a runtime, verify listener/PID/executable, DB URL and profile; use task-specific database, temp path, profile and ports. Never stop a process based only on name.
- Handoff rule agreed: transfer only scoped/approved files, with base SHA, path list, diff/status, exact checks/results, evidence locations and environment provenance without secrets; receiver checks conflicts and reruns scoped acceptance.

### Agent-task invocation probes

| Workstream | Skill invocation | Result |
|---|---|---|
| Agent01 architecture | Explicit `$orion-design-research`; evidence-bounded brief over actual architecture audit/handoff and design contract | PASS in the main checkout. It did not claim live visuals or authorize design changes; separate Agent01 worktree discovery remains BLOCKED pending safe install. |
| Agent04 UX | Explicit `$orion-ui-audit`; review current UX audit and local evidence | PASS as evidence-bound review, not fresh navigation. UX-01/02 have repro steps, priority, control/state and probe evidence. Later regressions reproduce both; newer a11y probes make the report’s “not checked” list stale. Screen reader and physical touch remain unverified; reconciliation belongs to Agent04. |
| Agent05 engineering | Explicit `$orion-release-gate`; consolidate Task 05.1 evidence | PASS for skill invocation; Task 05.1 remains BLOCKED. Harness/API/web evidence has bounded passes; actual-app E2E is 2/7; native window fails `os error 5`; full suite was interrupted. Full-app/WebView/installed/persistence/parity acceptance is not established, and the report does not prove the exact tested SHA. |

The research probe found that repository documents can be cited by path and base commit; external reference URL/revision remains needed only when a task actually uses an external reference. It recommended against repeating the existing architecture inventory or generating another fixed-length brief. Keep each skill's “checks applicable to the task” and “relevant states when in scope” language; do not require every screen, theme, runtime, and evidence layer for a narrow change.

The three invocation probes were fresh subagent task sessions against real workstream artifacts in the main checkout. They verify explicit invocation and useful task behavior, not that the original authoring sessions selected these skills. Agent01's dedicated detached checkout still lacks the skills and is currently running processes; its explicit invocation there is not verified.

### Infrastructure verdict

The canonical set, hash manifest, safe sync utility, project instructions, ownership rules and real-task invocation probes are ready in the main checkout. **Cross-worktree availability is not complete**: Agent01's detached checkout has no skills, and the active runtime/Agent06 isolation agreement blocks a safe install there for now. Do not report `ENGINEERING_INFRASTRUCTURE_READY` until Agent01's owner confirms the worktree is idle, the set is synchronized, and fresh-process discovery there passes. Current bounded status: `BLOCKED` on Agent01 workspace access, not on skill quality or the propagation mechanism.
