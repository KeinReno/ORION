# Skill installation plan

## Current state

- Ten validated skills now live in both tasks/02-skills/draft-skills and repo-local .agents/skills. Four pre-existing same-name snapshots were replaced with the reviewed draft versions; they contained no sidecar files.
- Codex discovery was confirmed in a fresh CLI process; explicit invocation and sampled implicit routing passed. Model-selected routing is not guaranteed to be deterministic across models; see SKILL_VALIDATION_LOG.md.
- No global settings or ORION source modules were changed.

## Format verified

Checked official Codex skill docs and Agent Skills spec on 2026-11-28. A skill is a directory with SKILL.md; required YAML fields are name and description. Name must be lowercase letters, digits and hyphens, 1–64 chars, match folder, and not begin/end with or repeat hyphens. Description must be non-empty, max 1024 chars, and say what it does and when to use. References/scripts/assets are optional progressive-disclosure resources. Scripts are not necessary for these workflows. Codex repository discovery uses .agents/skills in current directory and ancestor folders through repo root.

All ten names meet syntax constraints. Drafts contain no executable scripts, allowed-tools or model-specific invocation metadata.

## Review and installation record

1. Excluded unsupported Bencium and plan-design-review claims from active drafts. Remaining arla6ka helper scripts and unresolved upstream references remain research-only; none are installed or executed.
2. Reviewed every draft against current ORION rules for module ownership, disabled-plugin/default-full parity, data retention, scope and evidence boundaries.
3. Agent 06 approved installation after the trigger and provenance fixes recorded in SKILL_VALIDATION_LOG.md.
4. Installed only the ten reviewed SKILL.md files under repo-local .agents/skills/<skill-name>/. No scripts or global settings were installed or changed.
5. The local quick validator passed all ten drafts and installed copies. Fresh-process prompt inspection confirmed all ten repo-local names/descriptions are discoverable.
6. Explicit invocation and sampled implicit routing passed; positive/negative activation scenarios and the model-routing limits are recorded in SKILL_VALIDATION_LOG.md.
7. Maintain source provenance with pinned revisions in SOURCE_PROVENANCE.md.

## Version pinning and worktree distribution

The reviewed ten-skill snapshot is `2026.11.28.1`, with per-file SHA-256 values in [SKILLSET_MANIFEST.json](SKILLSET_MANIFEST.json). Run `pwsh -File tasks/02-skills/sync-skills.ps1 -Target <checkout-root>` to verify only; add `-Apply` to copy and `-Force` only to replace a reviewed mismatch. The utility was tested in an isolated fixture, but no files were copied into Agent01's active worktree. See [SKILL_VALIDATION_LOG.md](SKILL_VALIDATION_LOG.md) for workspace state and Agent06's isolation agreement.

## Agent activation and release-gate evidence

Explicit invocation probes ran on the actual Agent01/04/05 workstream artifacts in read-only fresh sessions; results and scope boundaries are in [SKILL_VALIDATION_LOG.md](SKILL_VALIDATION_LOG.md). Agent01's separate worktree remains missing the skill set and is currently occupied by its desktop/API/database runtime. Per the agreed isolation rule, do not sync to that worktree until it is idle and its owner acknowledges the change. Agent04/05 use the main checkout. Therefore cross-worktree rollout is prepared but not fully accepted.
