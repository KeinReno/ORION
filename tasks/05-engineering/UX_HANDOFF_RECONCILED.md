# UX handoff reconciled from Agent 04

**Source note:** there is no file named `UX_HANDOFF.md` in `tasks/04-ux/`. This handoff summarizes the current package rather than claiming that a missing file was read. Source documents: `UX_AUDIT.md`, `ACCESSIBILITY_REPORT.md`, `INTERACTION_CONTRACT.md`, `UX_ACCEPTANCE_SCENARIOS.md`, `STATE_AND_ERROR_HANDLING.md`, `ARCHITECT_UX_SPEC.md`, `WORKBENCH_UX_SPEC.md`, `NAVIGATION_ARCHITECTURE.md`, `KEYBOARD_SHORTCUTS.md`, and `USER_JOURNEYS.md`.

## Accepted behavior and constraints

- Keep the existing single command palette (`apps/web/lib/command-center.tsx`), opened by its button or Ctrl/Cmd+K. Do not introduce another palette.
- Keep current shell navigation, stored panel layout, detached window identities, tabs, module registry, and default-full/plugin-off behavior. Agent 01 treats these as protected contracts.
- Architect has separate architecture, codebase, and workflow models. Keep their IDs, schemas, save/reopen behavior, conflict handling, import/export, and code-map warnings separate. The `ArchitectureCanvas` is not the Workbench workflow graph.
- Preserve existing graph undo/redo, fit view, minimap, history, and context actions where they already exist.
- Workbench synthetic agent execution is not a real external-agent action; preserve the API-provided statuses and visible mock boundary.
- Precision Orbit is now owner-selected in Task 03.2 and is the only approved visual direction. Other Task 03.1 concepts are historical comparison only; use `03-design/DESIGN_CONTRACT.md` for any visual work. Preserve the existing UX-owned interaction contracts listed above.

## Confirmed open defects

### UX-01 — Workbench graph keyboard selection (P1)

Agent 04 reports a focused graph node that accepts DOM focus, but Enter/Space do not select it or open its inspector; ArrowRight does not move it. The current `WorkflowsPanel` change handler handles removal/position changes but does not establish selection from keyboard node changes. Required acceptance: keyboard select + inspect/edit, visible selected state, Escape without loss, arrow movement, accessible relationships, and a non-drag connection path. Keep the fix in `apps/web/modules-ext/orion-dev/WorkflowsPanel.tsx`; do not transfer this finding to `ArchitectureCanvas` without its own evidence.

### UX-02 — command palette Escape focus return (P2)

Agent 04 reports focus ending on `body` after Escape. Restore focus to the opener; for Ctrl/Cmd+K with no durable opener, return to a stable shell control. Cover button launch, keyboard launch, result selection, Escape, and continued Tab order. Owner: `apps/web/lib/command-center.tsx`.

## Acceptance evidence boundaries

Agent 04 reports 49/49 checks passing across three saved E2E subsets and browser inspection at 1440, 390, and 320 px. That evidence does not include a full screen-reader, zoom, contrast, or WCAG conformance audit; NVDA/JAWS/VoiceOver scenarios remain proposed acceptance. The current Task 05.1 rerun is recorded separately in `VALIDATION_REPORT.md`; it does not replace or rewrite Agent 04's historical evidence.

## Agent 04 sources

- `tasks/04-ux/UX_AUDIT.md`
- `tasks/04-ux/ACCESSIBILITY_REPORT.md`
- `tasks/04-ux/INTERACTION_CONTRACT.md`
- `tasks/04-ux/UX_ACCEPTANCE_SCENARIOS.md`
- `tasks/04-ux/STATE_AND_ERROR_HANDLING.md`
- `tasks/04-ux/ARCHITECT_UX_SPEC.md`
- `tasks/04-ux/WORKBENCH_UX_SPEC.md`
- `tasks/04-ux/NAVIGATION_ARCHITECTURE.md`
- `tasks/04-ux/KEYBOARD_SHORTCUTS.md`
- `tasks/04-ux/USER_JOURNEYS.md`
