# Deft catalog research

Срез: 2026-11-28. Это исследовательская выборка, не установка.

## Метод

Через Deft MCP выполнена последовательность list_topics → browse_topic → search_skills → get_skill. Карточки каталога использовались только для обнаружения: оценка основана на полученном SKILL.md, доступных references, метаданных и явно названных инструментах. Upstream URL и pin SHA зафиксированы в SOURCE_PROVENANCE.md. Внешние скрипты не запускались.

Число — количество результатов Deft на момент запроса, не рейтинг качества.

| Категория | Всего | Кандидаты исследования |
|---|---:|---|
| Architecture | 44 | mattpocock/codebase-design, api-and-interface-design, shape, improve-codebase-architecture, domain-modeling, nexu-io/reference-design-contract |
| Systems | 160 | arla6ka/build-design-system, nexu-io/odui-check, pbakaus/impeccable, mattpocock/codebase-design, reference-design-contract |
| Craft | 327 | pbakaus/impeccable, pbakaus/polish, arla6ka/ui-review, jakubkrehel/interface-review, bencium/design-audit |
| Visual | 402 | pbakaus/impeccable, nexu-io/redesign-skill, anthropics/frontend-design, bencium/design-audit, pbakaus/critique |
| Taste | 47 | pbakaus/impeccable, leonxlnx/taste-skill, pbakaus/critique, emilkowalski/emil-design-eng, reference-design-contract |
| Interaction | 129 | pbakaus/shape, pbakaus/animate, arla6ka/ui-review, jakubkrehel/better-accessibility, mattpocock/prototype |
| Motion | 138 | emilkowalski/animate, improve-animations, remove-animations, animation-performance, pbakaus/animate |
| Typography | 36 | pbakaus/typeset, jakubkrehel/better-typography, reference-design-contract, bencium/design-audit |
| Color | 30 | pbakaus/colorize, jakubkrehel/better-colors, nexu-io/color-expert, arla6ka/build-design-system |
| Performance | 50 | pbakaus/optimize, addyosmani/performance-optimization, emilkowalski/animation-performance, millionco/improve-react |
| Accessibility | 47 | jakubkrehel/better-accessibility, squirrelscan/accessibility-audit, addyosmani/accessibility-engineering, wcag-audit-patterns, arla6ka/ui-review |
| Testing | 44 | mattpocock/diagnosing-bugs, mattpocock/tdd, browser-testing-with-devtools, arla6ka/ui-review, squirrelscan/accessibility-audit |
| Code Quality | 15 | mattpocock/codebase-design, nexu-io/odui-check, jakubkrehel/interface-review, mattpocock/diagnosing-bugs |
| Tooling | 107 | mattpocock/diagnosing-bugs, impeccable, squirrelscan/accessibility-audit, browser-testing-with-devtools |

## Findings

- Entries range from compact rules to routers for many references, read-only advisers, and CLIs/scripts that can mutate code or transmit results. Directory descriptions alone hide these differences.
- Most transferable methods: evidence before judgment, explicit scope/mode, audit separate from implementation, reproducible checks, explicit outputs, reduced-motion handling, and honest reporting of unverified checks.
- Model-specific commands, approval gates, uncalibrated scores, assumed browser access, broad rewrites, downloaded binaries, cloud publication, and billing require adaptation or rejection.
- Some entries are only pointers. plan-design-review explicitly says it is curated from gstack and directs the reader to its README for the exact source path; its Deft file does not contain the rubric.

## Candidate disposition

Detailed assessments for the 13 priority skills are in SELECTED_SKILLS.md and SKILL_EVALUATION_MATRIX.md. These are decisions about methods, not permission to install external code.

| Candidate | Decision | Reason |
|---|---|---|
| pbakaus/impeccable/impeccable | ADAPT | Mode and visual evidence discipline; launcher and broad command surface are not portable defaults. |
| nexu-io/reference-design-contract | ADAPT | Traceable references, keep/change/do-not-copy, and implementation handoff. |
| arla6ka/build-design-system | ADAPT | Baselines, token/component coverage, behavior parity, pilot; scripts/codemods need inspection. |
| bencium/design-audit | REFERENCE | Useful staged visual audit; repo-specific inputs, aesthetic bias, approval gate. |
| nexu-io/redesign-skill | REFERENCE | Checklist source, unsafe as default for an established operational desktop UI. |
| nexu-io/plan-design-review | REFERENCE | Deft is a pointer; scorecard/rubric is not contained in the returned skill. |
| arla6ka/ui-review | ADAPT | Render-first, per-width/state evidence; criteria reference was not returned by Deft. |
| emilkowalski/improve-animations | ADAPT | Strong read-only audit and self-contained handoff; frequency cutoffs are heuristics. |
| emilkowalski/animate | ADAPT | Purpose-first sequence and reduced-motion; use ORION tokens and behavior. |
| emilkowalski/remove-animations | ADAPT | Clear subtract-only mode; protect focus and exit behavior. |
| jakubkrehel/better-accessibility | ADOPT | Portable manual methodology; adopted as method, not copied prose. |
| squirrelscan/accessibility-audit | ADAPT | Honest automated/manual boundary; exclude cloud, billing, publishing. |
| mattpocock/diagnosing-bugs | ADAPT | Reproduction/minimization/falsification; relax universal test and human-checkpoint rules. |
| mattpocock/codebase-design | REFERENCE | Deep-module concepts, subordinate to ORION contracts and architecture. |
| addyosmani/api-and-interface-design | REFERENCE | Contract-design ideas, ORION migration map remains authoritative. |
| anthropics/frontend-design | REFERENCE | Taste inspiration only; not module-aware. |
| leonxlnx/taste-skill | REJECT | Opinionated aesthetics/motion bundled into architecture, weak fit for evidence-first restrained UI. |
| pbakaus/shape | REFERENCE | Structured brief discovery; interviews must not block where docs answer. |
| pbakaus/polish | REFERENCE | Finishing checklist, subordinate to ORION ship gates. |
| pbakaus/critique | REFERENCE | Review idea; scoring/persona method risks false precision. |
| pbakaus/audit | REFERENCE | Broad technical audit source; preserve ORION-specific acceptance. |
| pbakaus/typeset | REFERENCE | Typography source subordinate to existing design system. |
| pbakaus/colorize | REJECT | Mandating added color may conflict with themes and semantic tokens. |
| nexu-io/color-expert | REFERENCE | Large reference corpus claim not independently validated here. |
| nexu-io/odui-check | REFERENCE | Useful parity-audit shape, tied to Open Design UI. |
| emilkowalski/animation-performance | REFERENCE | Use only when profiling suggests motion performance issue. |
| addyosmani/performance-optimization | REFERENCE | Broad workflow, needs measured runtime scope. |
| addyosmani/browser-testing-with-devtools | REFERENCE | Browser evidence only; DevTools MCP optional, not desktop acceptance. |
| addyosmani/accessibility-engineering | REFERENCE | Secondary source, not line-by-line reviewed in this pass. |
| wshobson/wcag-audit-patterns | REFERENCE | Secondary a11y source; selected manual method more directly inspectable. |
| mattpocock/tdd | REFERENCE | Testing method, not universal task policy. |
| mattpocock/domain-modeling | REFERENCE | Use ORION domain docs/contracts as primary sources. |
| mattpocock/prototype | REFERENCE | Prototype can inform; cannot replace parity or ship checks. |
| vercel-labs/composition-patterns | REFERENCE | React-specific, subordinate to typed slots and existing components. |
| shadcn/improve | REJECT | Read-only adviser duplicates audits and encourages broad plans. |
| rams-design/rams | REJECT | Score-based review duplicates internal audit without calibrated ORION criteria. |
| mattpocock/engineering | REFERENCE | Broad workflow router; not UI-specific and would overlap repo instructions. |
| mattpocock/improve-codebase-architecture | REFERENCE | Architecture audit may help separate work; ORION architecture map remains source of truth. |
| pbakaus/animate | REFERENCE | General motion direction; selected Emil skills split audit/add/remove more cleanly. |
| pbakaus/layout | REFERENCE | Layout checklist only; use ORION panel and responsive constraints. |
| pbakaus/distill | REFERENCE | Reduction principle is a prompt, not a mandate to remove dense operational UI. |
| emilkowalski/emil-design-eng | REFERENCE | Useful craft philosophy; overlaps implementation and motion methods. |
| jakubkrehel/better-typography | REFERENCE | Typography method may be useful; ORION typography tokens take precedence. |
| jakubkrehel/better-colors | REFERENCE | Color guidance subordinate to theme semantics and contrast evidence. |
| pbakaus/optimize | REFERENCE | Apply only after identifying a measured performance problem. |
| millionco/improve-react | REFERENCE | React-specific audit; optional tooling and broader code scope. |
| addyosmani/frontend-ui-engineering | REFERENCE | General UI engineering guide, subordinate to ORION contracts and module ownership. |
