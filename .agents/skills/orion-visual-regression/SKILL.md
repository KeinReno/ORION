---
name: orion-visual-regression
description: Compare ORION UI screenshots across a scoped visual change, theme, viewport, panel size, state, or default-full/plugin-disabled profile. Use when a visual change needs parity or regression evidence; do not use for logic-only work or update goldens without inspecting the difference.
---

# ORION Visual Regression

## Apply when

A UI change alters layout, typography, tokens, components, responsive behavior, theme rendering, or refactor parity.

## Required algorithm

1. Choose the baseline from the last accepted state and identify commit/build, route, theme, profile, data fixture, viewport and panel dimensions.
2. Check baseline freshness against current code/tokens/assets. If stale or mismatched, do not bless it; record the disagreement.
3. Capture baseline and candidate under identical navigation, data, dimensions, theme and state. Include representative empty/error or interaction states when relevant.
4. Compare by inspection and, if available, the project's existing pixel/diff tool. Review diffs at full resolution; ignore only documented nondeterministic regions.
5. Classify each delta: intended, regression, baseline stale, or inconclusive. Tie intended deltas to approved requirement.
6. Repeat after fixes using the same capture configuration. Store artifacts only in task-approved local locations.
7. Report surfaces not captured, including desktop or plugin-disabled profile, separately.

## Inputs and outputs

Inputs: accepted baseline or fixture, candidate build, route/state/theme/profile matrix, diff method and project visual conventions.

Outputs: capture metadata, before/after references, delta classification, exclusions with reasons, unresolved mismatch and tested-surface list.

## Prohibitions

- No auto-accepting or updating baseline merely to make a diff green.
- No comparing unlike data, theme, viewport, route or runtime states.
- No broad mask that hides actual layout/content changes.
- No claiming behavioral, accessibility, desktop or persistence acceptance from screenshots.
- No running uninspected external comparison scripts.

## Completion

The baseline is accepted and relevant; captures are comparable; every significant difference is classified; residual/unseen surfaces are reported.

## Sources

Adapted from [Build Design System](https://usedeft.dev/skills/arla6ka/build-design-system), [UI Review](https://usedeft.dev/skills/arla6ka/ui-review), and Impeccable's visual-regression freshness guidance. Use ORION project-owned capture tooling.

## Examples

Correct: “Theme and panel width match; the header wrap is a regression in candidate capture; disabled-plugin profile was not captured.”

Incorrect: “Update the golden: the diff is expected,” without showing whether product intent authorized that change.
