---
name: orion-ui-architecture
description: Decide where an ORION UI capability, component, layout, or extension belongs and define its public contract before implementation. Use when changing module ownership, cross-module UI composition, shared primitives, or extension points.
---

# ORION UI Architecture

## Apply when

Work changes component ownership, shared shell/layout, module or plugin boundaries, public UI contracts, registered contribution slots, or interaction between modules.

## Required algorithm

1. Read AGENTS.md in its mandatory order, then target MODULE.md/AI_CONTEXT.md, relevant public contract/SDK and migration map. Consult the generated platform-map entry when it identifies the target owner or public seam; use it as navigation, not runtime acceptance.
2. Describe existing owner, callers, data owner, default-full behavior and plugin-disabled behavior from current code/docs. Separate observed structure from target intent.
3. Place work in Core, Base Module, Plugin, or Module Bridge only by the authoritative migration map. Do not reclassify mapped behavior.
4. Trace dependencies and public seams. Plugins use typed registered slots/contracts; modules do not import concrete plugins or neighboring internals.
5. Specify component API, states, ownership, permissions, data references, theme behavior, keyboard path and disabled-extension behavior.
6. If no appropriate contract/slot exists, stop the implementation plan at NEW_EXTENSION_POINT_REQUIRED and prepare an Extension Proposal.
7. State parity, migration/data-preservation concerns and the smallest reviewable implementation slice.

## Inputs and outputs

Inputs: request, governing docs, target module docs, contracts/SDK, platform map, relevant code and existing behavior.

Outputs: ownership decision with citations, dependency/slot map, proposed public contract, states, parity/data constraints, open decisions and scoped implementation handoff.

## Prohibitions

- No concrete plugin imports from Base or Core.
- No arbitrary React insertion points, internal cross-module imports or silent ownership changes.
- No new persistent model or migration inferred from a visual request.
- The generated index is navigation, not runtime acceptance or permission.
- Do not redesign UX as a side effect of architecture extraction.

## Completion

The owner and public seam are explicit; dependency direction is valid; disabled/default-full behavior and preserved data are specified; any missing extension point is called out.

## Sources

ORION Constitution, docs/MODULES_AND_PLUGINS.md, docs/AI_FIRST_EXTENSION_ARCHITECTURE.md and docs/AI_REFACTOR_MIGRATION_MAP.md govern. External framing: [API and Interface Design](https://usedeft.dev/skills/addyosmani/api-and-interface-design) and [Build Design System](https://usedeft.dev/skills/arla6ka/build-design-system).

## Examples

Correct: “Projects owns this view; register it through the typed project-view contribution. That slot is absent, so propose it before coding.”

Incorrect: “Import ProjectWorkspacePanel internals from the plugin because it is the quickest insertion point.”
