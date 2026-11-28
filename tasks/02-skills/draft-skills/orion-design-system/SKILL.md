---
name: orion-design-system
description: Extract, refine, or extend ORION design tokens, themes, primitives, and reusable component states from the existing product. Use for shared visual-system work; do not use to invent a new brand or refactor a single feature opportunistically.
---

# ORION Design System

## Apply when

The task changes shared tokens, themes, UI primitives, reusable component APIs/states, theme parity, or documented design-system rules.

## Required algorithm

1. Read governing ORION UI documentation and current @orion/ui/theme sources. Inspect rendered incumbent surfaces and identify the owning package.
2. Record only the themes, widths, component states and consumers relevant to this change. If a relevant surface cannot render, mark that coverage missing.
3. Map raw visual values to semantic roles. Preserve color meaning and contrast; do not hardcode plugin-specific colors or assume one dark surface.
4. Specify component behavior, names, keyboard, disabled/loading/error states and prop parity before expanding usage.
5. Change the smallest shared primitive/token set. Keep domain logic in the owning module and extension composition in registered slots.
6. Pilot on a representative consumer. Compare before/after at equivalent theme, width, data and state; expand to other consumers only when the shared change can affect them. Identify intentional and accidental deltas.
7. Report coverage, exemptions and unmigrated consumers; propose staged migration separately if scope grows.

## Inputs and outputs

Inputs: current tokens/themes, UI package contracts, consuming surfaces, baseline captures or fixtures, acceptance target.

Outputs: token/component delta, usage map, behavior/state contract, before/after evidence or explicit capture gap, coverage ledger and scoped migration plan.

## Prohibitions

- No invented palette/type scale when a governed ORION system exists.
- No mass migration, codemod or checker script without source review and explicit scope.
- No claiming theme parity from one screenshot.
- No component API expansion without checking call sites and public contract ownership.
- Preserve existing behavior; architecture refactor is not redesign.

## Completion

Each changed token has a semantic role; component behavior and accessible naming are defined; relevant themes/states were compared or reported unverified; consumers and residual gaps are listed.

## Sources

ORION docs/FRONTEND_WORKSPACE_SPEC.md and packages/ui are primary. Adapted methods: [Build Design System](https://usedeft.dev/skills/arla6ka/build-design-system), [Reference Design Contract](https://usedeft.dev/skills/nexu-io/reference-design-contract), [Impeccable](https://usedeft.dev/skills/pbakaus/impeccable/impeccable).

## Examples

Correct: “Replace this hardcoded muted text with the existing semantic token; compare light/dark theme contrast and disabled state.”

Incorrect: “Add a new orange palette because the panel looks flat,” without product approval, token analysis or theme checks.
