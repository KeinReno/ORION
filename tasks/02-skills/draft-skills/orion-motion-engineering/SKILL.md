---
name: orion-motion-engineering
description: Decide whether and how an ORION interaction should animate, or safely remove existing motion. Use for transitions, feedback, motion consistency, reduced-motion behavior, or animation performance.
---

# ORION Motion Engineering

## Apply when

The request adds, audits, adjusts or removes animation, transition, gesture feedback, autoplay or motion-related performance.

## Required algorithm

1. Record the requested mode: audit-only, add, tune or subtract. An audit may identify a scoped fix; implement it in the same task only when the request authorizes changes, and record the mode and scope.
2. Inspect existing ORION motion tokens, framework/library, target surface, input method and documented tradeoffs.
3. Decide whether motion serves state indication, spatial continuity, feedback or explanation. Frequency is a review priority, not an automatic verdict.
4. Choose the simplest existing mechanism and token. Define target property, duration/curve, origin, interruption, exit and focus behavior.
5. Specify reduced-motion behavior in the same change. Disable large/looping movement or replace it with an appropriate minimal state cue.
6. If removing motion, check unmount timing, visibility, focus and dependent callbacks; list motion that remains.
7. Verify actual interaction at relevant keyboard/pointer/touch surface. Measure performance only when there is an observed performance concern.

## Inputs and outputs

Inputs: motion request/misbehavior, existing tokens/code, surface frequency, user preferences and available runtime.

Outputs: motion decision, token/behavior spec, reduced-motion plan, scoped diff or read-only findings, evidence and limitations.

## Prohibitions

- No animation “for polish” without a user-facing purpose.
- No new library for a transition an existing primitive can handle.
- No parallel easing/duration system or copied upstream values as ORION tokens.
- No deletion of a dependency in subtract mode.
- No claiming performance from CSS inspection without measurement.

## Completion

Mode and purpose are clear; existing motion system is extended; interruption/exit and reduced motion work; removed motion does not break state; evidence matches target surface.

## Sources

ORION motion tokens and accessibility rules govern. Adapted from [Animate](https://usedeft.dev/skills/emilkowalski/animate), [Improve Animations](https://usedeft.dev/skills/emilkowalski/improve-animations), [Remove Animations](https://usedeft.dev/skills/emilkowalski/remove-animations) and [Better Accessibility](https://usedeft.dev/skills/jakubkrehel/better-accessibility).

## Examples

Correct: “Audit-only: the command palette opens by keyboard; inspect whether transition delays repeat use, and report before proposing code.”

Incorrect: “Animate every row on hover and add a new motion package for a quick fade.”
