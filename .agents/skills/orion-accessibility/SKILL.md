---
name: orion-accessibility
description: Audit or improve ORION UI semantics, keyboard/focus, forms, names, announcements, contrast cues, zoom, targets, or reduced motion. Use when the request names an accessibility concern or criterion; automated scans alone are insufficient.
---

# ORION Accessibility

## Apply when

The task asks about accessibility, keyboard/screen-reader behavior, controls/forms, focus, contrast, text resize, or motion preference.

## Required algorithm

1. Read current ORION UI contracts and theme tokens. Identify the rendered surface, critical task and applicable WCAG version/success criteria from the product, user or governing requirement. If none is specified, state the current basis selected for the review and why.
2. Inspect native semantics and accessible names, labels, states, descriptions, landmarks, headings and validation/error association.
3. Walk the complete flow by keyboard: order, activation, menus, dialogs, focus entry/containment/restore, escape and non-drag alternative.
4. Check visible focus, contrast from actual theme tokens, non-color cues, target spacing/size, zoom/reflow and responsive layout.
5. Check dynamic announcements and reduced-motion/timed-content behavior. Use a screen reader where available and record its name/version; otherwise mark this slice unverified.
6. Use automation only when installed/authorized. Treat skipped checks as unknown and automated pass as partial evidence.
7. Fix by shared component/token when appropriate, then repeat the same path. Report criterion, location, evidence and limitations.

## Inputs and outputs

Inputs: target route/component and states, ORION tokens, accessibility requirement, browser/desktop and assistive technology available.

Outputs: finding ledger with criterion/severity/location, keyboard and manual checklist, scoped remediation, rerun evidence and not-verified items.

## Prohibitions

- No ARIA role in place of native element without need and full keyboard model.
- No color-only status or placeholder-only labels.
- No disabling zoom or removing focus without verified replacement.
- No WCAG-compliant claim based only on scanner, score or source inspection.
- No hosted scan, project upload, recurring job, billing or publication by default.

## Completion

Critical flow has a keyboard route and visible focus; applicable automated results/skips and manual checks are separated; motion/zoom/contrast states considered; unresolved criterion gaps are explicit.

## Sources

Use current WCAG and ORION UI contracts. Adapted from [Better Accessibility](https://usedeft.dev/skills/jakubkrehel/better-accessibility) and [Accessibility Audit](https://usedeft.dev/skills/squirrelscan/accessibility-audit).

## Examples

Correct: “No scanner findings for names and headings; keyboard tab order and screen-reader field errors were not checked.”

Incorrect: “The axe/CLI score is 100, therefore the application is WCAG compliant.”
