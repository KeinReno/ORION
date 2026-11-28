# ORION UI skill architecture

## Purpose and authority

Give agents compact, model-independent workflows while preserving:

Core → Contracts / SDK → Modules → Extension Points → Plugins.

Skills guide work; they add no runtime behavior or architecture permission.

Follow AGENTS.md reading order. Current Stage 0 is redesign completion and stabilization. STATUS is the implementation record. Constitution and Migration Map own module/plugin boundaries, parity and preservation. Frontend Workspace Spec supplies UX direction and open slices. Read the target module's MODULE.md and AI_CONTEXT.md, public contracts and SDK. Use platform-map/capabilities only for discovery, not as acceptance.

No internal cross-module imports, plugin-to-Base dependency or arbitrary insertion. Missing contribution point means NEW_EXTENSION_POINT_REQUIRED and an Extension Proposal.

## Selective route

Request
  -> Research when references/evidence need synthesis
  -> Architecture or design-system contract when ownership/visual rules change
  -> Implementation for scoped code
  -> Relevant UX, a11y, motion or UI audit
  -> Visual comparison where appearance changed
  -> Release gate for consolidated evidence

This route is selective, not mandatory ceremony for every tiny copy/CSS change. Pick one primary skill; add only the independent evidence skills needed for the scope, without repeating the same check.

| Internal skill | Owns | Handoff |
|---|---|---|
| orion-design-research | Reference evidence, provenance, observed/inferred facts, brief | Architecture or DS contract |
| orion-ui-architecture | Layout/component/extension ownership and contracts | Design system or implementation |
| orion-design-system | Tokens, themes, primitives, component states and coverage | UI implementation |
| orion-ui-implementation | Scoped code and behavior preservation | Relevant audit |
| orion-ux-engineering | User goals, action semantics, states, recovery, keyboard/touch | Implementation and audit |
| orion-motion-engineering | Motion decision, tokens, reduced motion, frequency/performance | Add or remove implementation mode |
| orion-accessibility | WCAG semantics and manual assistive paths | Implementation/release gate |
| orion-ui-audit | Evidence-backed rendered review | Scoped fix list |
| orion-visual-regression | Comparable screenshot baseline/delta | Release gate |
| orion-release-gate | Consolidated surface-separated proof and blockers | User-facing report |

## Shared evidence contract

Label claims as observed behavior, current contract, user-approved target, inference/hypothesis, or not verified. Keep API, browser, build, installed startup, health, persistence, network, visual and physical-device proof separate. Tests/build alone do not establish user experience.

## Multi-review and handoff

Do not assume multiple agents are available. Independent reviewers may report separately; coordinator deduplicates by location/evidence. Every handoff includes target, files, constraints, owner, outputs and acceptance. Avoid numeric taste scores.

## Draft discovery path

This package is isolated at tasks/02-skills/draft-skills and is intentionally undiscoverable from normal repo-root work. If accepted, copy individual skill folders into repo root .agents/skills/<name>/. Official Codex docs checked 2026-11-28 say repo skills are found under .agents/skills from current working directory through repository ancestors. Do not use global ~/.agents/skills or edit ~/.codex/config.toml.

