---
name: orion-release-gate
description: Consolidate scope-specific UI release evidence for ORION and report what passed, failed, or remains unverified. Use when acceptance, ship-readiness, or a release checklist is explicitly requested; do not equate build/tests with installed or visual acceptance.
---

# ORION Release Gate

## Apply when

The user explicitly requests release readiness, acceptance, a ship verdict, parity confirmation, or a consolidated handoff for UI work.

## Required algorithm

1. Read current release/deployment guidance, STATUS, AGENTS.md and the task acceptance scope. Record the tested commit/build.
2. Build a requirement-to-evidence ledger. Include only checks applicable to the task and repository-required checks.
3. Separate lint/typecheck/tests/build, architecture/plugin contract, API/integration, browser flow, desktop/installed startup, persistence/restart, visual/theme/profile, network/health, and physical device evidence.
4. Verify default-full parity and disabled-extension behavior when extraction/composition is in scope; confirm user data remains preserved.
5. Confirm each result belongs to this exact candidate and environment. Mark blocked, failed, passed or not run; explain inherited/unrelated checkout failures separately.
6. Assess unresolved blockers, manual checks and remaining risks. Do not relax a gate because a tool is unavailable.
7. Report verdict as ready for review, accepted for the tested scope, blocked, or partial; state what the verdict does not cover.

## Inputs and outputs

Inputs: task acceptance criteria, build/commit identity, repository commands, test/runtime reports, browser/desktop captures, data/profile setup.

Outputs: requirement evidence matrix, per-surface result, blocker list, not-verified list and bounded verdict.

## Prohibitions

- No invented test results or implying unrun checks passed.
- No mixing API, browser, build, installed app, persistence, visual and physical-device proof.
- No claiming default-full parity without checking the relevant composition.
- No deleting user data or altering a working installation to make acceptance easier.
- No external publication/upload as part of a release gate.

## Completion

Each acceptance criterion has evidence or an explicit gap; evidence matches candidate identity; inherited failures are separated; verdict is bounded to tested surfaces and environments.

## Sources

ORION AGENTS.md, docs/DEPLOYMENT_READINESS.md when release work applies, docs/STATUS.md and Constitution govern. Adapted from [UI Review](https://usedeft.dev/skills/arla6ka/ui-review), [Accessibility Audit](https://usedeft.dev/skills/squirrelscan/accessibility-audit), and the ORION release QA standards.

## Examples

Correct: “Web smoke and persistence-after-restart passed on isolated data; packaged Windows startup and plugin-disabled profile were not tested; partial, ready for review.”

Incorrect: “Build succeeded, so the feature is fully accepted.”
