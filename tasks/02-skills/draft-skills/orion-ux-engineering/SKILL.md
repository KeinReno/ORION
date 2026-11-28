---
name: orion-ux-engineering
description: Specify user-task behavior for ORION screens, forms, navigation, dialogs, and multi-step flows. Use when action meaning, state transitions, recovery, keyboard/touch access, or data-loss risks need a contract before implementation.
---

# ORION UX Engineering

## Apply when

The user asks to define or change a flow, interaction, action consequence, input behavior, empty/error state, or multi-panel workflow. Hand the accepted behavior contract to orion-ui-implementation when code changes are requested.

## Required algorithm

1. Name the user, goal, starting context and successful end state. Mark assumptions.
2. Read existing ORION behavior/spec and identify data owner, workspace scope and permission boundary.
3. Enumerate reachable states: idle, loading, success, empty, invalid, error, denied, stale/conflict, deleted and interrupted where applicable.
4. For each action, specify trigger, exact effect, persistence, reversibility, confirmation only when consequence requires it, and feedback.
5. Define keyboard and pointer/touch routes. Every drag action has a reachable non-drag alternative; focus restoration and unsaved-input behavior are explicit.
6. Consider navigation/context changes, retry, offline/partial failure, concurrent changes and disabled modules. Do not create hidden copies of linked objects.
7. Produce an interaction contract with acceptance examples before implementation when choices affect behavior.

## Inputs and outputs

Inputs: user task, current flow/render, product rules, data/permission contracts, platform constraints.

Outputs: state/action table, edge and recovery cases, accessibility route, copy/feedback needs and acceptance criteria.

## Prohibitions

- Do not infer a new domain rule from visual convenience.
- Do not move or duplicate data across modules without an explicit contract.
- Do not make destructive/irreversible action hard to discover or undo.
- Do not add a confirmation dialog to every ordinary reversible action.
- Do not consider mouse-only completion sufficient.

## Completion

Primary and recovery journeys are reachable; action effects and data scope are clear; keyboard/touch alternatives exist; empty/loading/error/denied states are defined where relevant.

## Sources

ORION Frontend Workspace Spec and module public contracts are authoritative. Adapted from [Reference Design Contract](https://usedeft.dev/skills/nexu-io/reference-design-contract), [UI Review](https://usedeft.dev/skills/arla6ka/ui-review) and [Better Accessibility](https://usedeft.dev/skills/jakubkrehel/better-accessibility).

## Examples

Correct: “Moving a task between matrix columns changes milestone only; due date stays unchanged; keyboard users can use the card menu.”

Incorrect: “Drop the card into Later and silently push its due date to next week.”
