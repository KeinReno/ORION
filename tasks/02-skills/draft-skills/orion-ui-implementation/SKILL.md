---
name: orion-ui-implementation
description: Implement a scoped UI change in ORION while preserving current behavior, persisted data, module ownership, and default-full experience. Use after the user intent and architecture seam are clear.
---

# ORION UI Implementation

## Apply when

A clear request requires changing frontend code, styles, components or UI states within a named ORION scope.

## Required algorithm

1. Read AGENTS.md and applicable product/UI docs. Locate the module owner, component contract, nearby tests/checks and current rendered behavior.
2. Inspect git status and target files; preserve unrelated and generated work. Identify the exact user action and the current/desired state transition.
3. Confirm the seam follows public contracts and typed slots. If ownership/slot is missing, hand off to orion-ui-architecture.
4. Implement the smallest change that completes the user outcome. Preserve copy/data and add no hidden business logic or storage.
5. Cover loading, empty, error, denied, deleted, conflict and disabled-extension states where relevant. Preserve unsaved input and accessible control behavior.
6. Run only checks required by repository instructions or explicitly requested for this task. Do not infer that a build is visual acceptance.
7. Review the diff for unrelated changes, changed API/ownership, hardcoded styling and data loss. Hand off evidence and unverified surfaces.

## Inputs and outputs

Inputs: user-approved behavior, target files/module, public contracts, design-system rules, existing state behavior and required checks.

Outputs: scoped code change, concise diff summary, checks actually run/results, relevant render/flow evidence, remaining unknowns.

## Prohibitions

- No opportunistic redesign, refactor, schema change or cross-module dependency.
- No deletion or migration of persisted data unless explicitly required and planned.
- No importing another module's internals or bypassing plugin slots.
- No claim of browser, desktop, persistence or parity acceptance from typecheck/build alone.
- No tests/checks solely because an external skill recommends them; repository requirements still apply.

## Completion

The requested action reaches its intended state; relevant failure/recovery states are considered; diff remains scoped; evidence names the surface checked and what was not checked.

## Sources

ORION AGENTS.md, Constitution, Migration Map and Frontend Workspace Spec govern. Adapted from [UI Review](https://usedeft.dev/skills/arla6ka/ui-review) and [Diagnosing Bugs](https://usedeft.dev/skills/mattpocock/diagnosing-bugs).

## Examples

Correct: “Add the requested empty-state action through the owning module contract and confirm it stays absent when the optional contribution is disabled.”

Incorrect: “While touching the panel, replace the navigation, add a new state library and migrate its data.”
