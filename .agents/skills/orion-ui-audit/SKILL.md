---
name: orion-ui-audit
description: Review a built ORION screen or flow for visual hierarchy, state coverage, responsiveness, and interaction quality using rendered evidence. Use for a critique or screen-level QA; use release-gate for ship-readiness and acceptance.
---

# ORION UI Audit

## Apply when

The user asks for UI critique, usability review, visual QA, interaction review, or readiness of an existing screen/flow.

## Required algorithm

1. Read current task scope, ORION frontend spec, design system, target owner and stated acceptance.
2. Select exact routes/screens, widths and states. Include panel/container widths, not only browser viewport; include themes and plugin-enabled/disabled state when in scope.
3. Capture rendered UI from fresh navigation for each comparison. Record runtime/build identity and data state where known.
4. Walk primary task and traps: keyboard, focus close/restore, empty/loading/error/denied, interrupted input, narrow layout, reduced motion, touch path.
5. Report each finding with severity, criterion, exact control/location, width/state, evidence and confidence. Separate observed from inferred and label not verified.
6. Prioritize user-blocking and data/interaction defects before polish. Recommend scoped fixes owned by the correct module.
7. Write verdict last; do not change source in audit-only mode.

## Inputs and outputs

Inputs: target route/flow, running build or screenshot fixtures, viewport and panel constraints, themes, state fixtures, acceptance.

Outputs: evidence-linked audit report, captures or fixture references, severity order, unverified checklist and implementation handoff.

## Prohibitions

- No screenshot-only claim about persistence, API or installed desktop behavior.
- No changing code in an audit-only request.
- No numeric taste score without calibrated criterion.
- No treating a design description/DOM text as proof of rendered appearance.
- No expanding into unrelated screens.

## Completion

Every critical finding is reproducible from its evidence; primary flow and relevant states/widths are covered or listed as unverified; verdict agrees with blockers.

## Sources

ORION docs/FRONTEND_WORKSPACE_SPEC.md and release evidence rules govern. Adapted from [UI Review](https://usedeft.dev/skills/arla6ka/ui-review) and Impeccable audit.

## Examples

Correct: “At 390px panel width, Save moves below the visible viewport and keyboard focus is on the hidden action; blocker, capture settings-narrow.png.”

Incorrect: “The settings page looks cramped.” No location, state, size or evidence is supplied.
