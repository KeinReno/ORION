# Source provenance and execution review

Дата: 2026-11-28. SHA зафиксированы read-only git ls-remote HEAD. GitHub API был rate-limited; Deft MCP и чтение raw license использованы вместо clone.

| Skill | Deft and upstream source | Repository SHA | Root license | References/tools/risks |
|---|---|---|---|---|
| Impeccable | [Deft](https://usedeft.dev/skills/pbakaus/impeccable/impeccable), [source](https://github.com/pbakaus/impeccable/blob/2fc5e1459efbbf06d92c7306517c286bf12490cf/cursor-plugin/skills/impeccable/SKILL.md) | pbakaus/impeccable 2fc5e1459efbbf06d92c7306517c286bf12490cf | Apache-2.0 | Deft lists 30 references. Launcher may download a self-contained binary; executable capture/context/hooks. Not run. |
| Reference Design Contract | [Deft](https://usedeft.dev/skills/nexu-io/reference-design-contract), [source](https://github.com/nexu-io/openmotion/blob/05a28737dc8e12da3909219b81eda812c99a112e/library/design/skills/reference-design-contract/SKILL.md) | nexu-io/openmotion 05a28737dc8e12da3909219b81eda812c99a112e | Apache-2.0 | checklist.md read; no scripts. |
| Build Design System | [Deft](https://usedeft.dev/skills/arla6ka/build-design-system), [source](https://github.com/arla6ka/skills/blob/1ce5304466db2ba47a7a7524603e86df77c702bd/skills/build-design-system/SKILL.md) | arla6ka/skills 1ce5304466db2ba47a7a7524603e86df77c702bd | MIT | glossary/taste/tokens/components read from pinned source. check-system.mjs and oklch.mjs inspected, not run. Checker writes in init modes and uses temp files/child processes. |
| Design Audit | [Deft](https://usedeft.dev/skills/bencium/design-audit), [source](https://github.com/bencium/bencium-marketplace/blob/00261c116a1daa02c7ade19d9ad2a6820a75913a/design-audit/skills/design-audit/SKILL.md) | bencium/bencium-marketplace 00261c116a1daa02c7ade19d9ad2a6820a75913a | MIT | design-principles.md/audit-template.md mentioned; expected raw paths returned 404 at pinned revision. |
| Redesign | [Deft](https://usedeft.dev/skills/nexu-io/redesign-skill), [source](https://github.com/nexu-io/openmotion/blob/05a28737dc8e12da3909219b81eda812c99a112e/library/design/skills/redesign-skill/SKILL.md) | nexu-io/openmotion same SHA | Apache-2.0 | Upstream taste-skill attribution; no files/tools listed. |
| Plan Design Review | [Deft](https://usedeft.dev/skills/nexu-io/plan-design-review) | openmotion 05a28737dc8e12da3909219b81eda812c99a112e; attributed gstack 9befb56288fcf4948353c19820e0cf157108aa71 | Apache-2.0 host; MIT gstack | Pinned gstack README read; exact rubric source unresolved. |
| UI Review | [Deft](https://usedeft.dev/skills/arla6ka/ui-review), [source](https://github.com/arla6ka/skills/blob/1ce5304466db2ba47a7a7524603e86df77c702bd/skills/ui-review/SKILL.md) | arla6ka/skills same SHA | MIT | criteria.md read from pinned source. |
| Improve Animations | [Deft](https://usedeft.dev/skills/emilkowalski/improve-animations), [source](https://github.com/emilkowalski/skills/blob/64eb3deb9a5fbfa041faf783e0bc3fd635872e9c/skills/improve-animations/SKILL.md) | emilkowalski/skills 64eb3deb9a5fbfa041faf783e0bc3fd635872e9c | MIT | AUDIT.md and PLAN-TEMPLATE.md read; read-only. |
| Animate | [Deft](https://usedeft.dev/skills/emilkowalski/animate), [source](https://github.com/emilkowalski/skills/blob/64eb3deb9a5fbfa041faf783e0bc3fd635872e9c/skills/animate/SKILL.md) | emilkowalski/skills same SHA | MIT | RECIPES.md read; skill edits code. |
| Remove Animations | [Deft](https://usedeft.dev/skills/emilkowalski/remove-animations), [source](https://github.com/emilkowalski/skills/blob/64eb3deb9a5fbfa041faf783e0bc3fd635872e9c/skills/remove-animations/SKILL.md) | emilkowalski/skills same SHA | MIT | No references/executables listed. |
| Better Accessibility | [Deft](https://usedeft.dev/skills/jakubkrehel/better-accessibility), [source](https://github.com/jakubkrehel/skills/blob/672ae44ace6aaed65b86cbb1e2fd6fbea0e79578/skills/better-accessibility/SKILL.md) | jakubkrehel/skills 672ae44ace6aaed65b86cbb1e2fd6fbea0e79578 | MIT | Six references read via Deft; no CLI. |
| Accessibility Audit | [Deft](https://usedeft.dev/skills/squirrelscan/accessibility-audit), [source](https://github.com/squirrelscan/skills/blob/b0a6a596009deae77e8b99666af348093dde2c51/skills/accessibility-audit/SKILL.md) | squirrelscan/skills b0a6a596009deae77e8b99666af348093dde2c51 | MIT | README read. CLI/cloud MCP; cloud may bill, publish, store site and schedule. Not used. |
| Diagnosing Bugs | [Deft](https://usedeft.dev/skills/mattpocock/diagnosing-bugs), [source](https://github.com/mattpocock/skills/blob/bbadaa631c37af594e5a05c9cefacd9956136b18/skills/engineering/diagnosing-bugs/SKILL.md) | mattpocock/skills bbadaa631c37af594e5a05c9cefacd9956136b18 | MIT | Suggests tests/scripts/traces/fuzz/bisect. None run. |

## Other requested source repositories

| Repository | Pinned SHA |
|---|---|
| pbakaus/impeccable | 2fc5e1459efbbf06d92c7306517c286bf12490cf |
| nexu-io/openmotion | 05a28737dc8e12da3909219b81eda812c99a112e |
| arla6ka/skills | 1ce5304466db2ba47a7a7524603e86df77c702bd |
| emilkowalski/skills | 64eb3deb9a5fbfa041faf783e0bc3fd635872e9c |
| bencium/bencium-marketplace | 00261c116a1daa02c7ade19d9ad2a6820a75913a |
| garrytan/gstack | 9befb56288fcf4948353c19820e0cf157108aa71 |
| jakubkrehel/skills | 672ae44ace6aaed65b86cbb1e2fd6fbea0e79578 |

## Format and discovery references

- Deft catalog: https://usedeft.dev/
- Deft MCP: https://usedeft.dev/docs/mcp — read-only skill directory; tool order used: topic discovery, browse, search, then get_skill.
- Codex skill authoring/discovery: https://developers.openai.com/codex/skills/ — required metadata, progressive disclosure and .agents/skills discovery.
- Agent Skills specification: https://agentskills.io/specification — directory structure and frontmatter constraints.

## Safety boundary

Read-only Deft calls, git ls-remote and public raw source/LICENSE reads only. No clone, script execution, external audit, credentials, ORION upload or Codex configuration edit. A repository root license does not establish that all bundled assets/dependencies share its terms. Missing Bencium references and unresolved gstack rubric remain gaps. SHA reflects refs checked 2026-11-28; branch heads can move.

## Primary SKILL.md integrity hashes

The files were fetched read-only from the pinned raw URLs. Deft and pinned raw character counts matched for all 13 priority SKILL.md files.

| Source | Characters | SHA-256 |
|---|---:|---|
| impeccable | 12694 | CFF92AB730D129D88AAF28DD3F4517E87E20460C4EA5512E33376836D35D140D |
| reference-design-contract | 5188 | 56D5E0C077263CD30F586FFA763FEC5CAEBDEE2821FA9653E86C3376B937E222 |
| build-design-system | 9143 | 3D96072BF2F714023125600DCA52BC341B1AEEE54DE1168CD5798EBFBC32473D |
| design-audit | 6149 | E72FD12942AFCFA1028F36E7EBBBB59B0394989E8ACDAE65B2232FA0D4D0CD0B |
| redesign | 15623 | 32E1120E93201150BE7AA52243954E5DC6FA5F6C3DDC4AC0F75491178EF2F0FC |
| plan-design-review | 1255 | 25F756C3AD02C2EEED31C50D93D879821C7267A54C40F5E9F46F3689D69F9948 |
| ui-review | 5462 | EB5B3C60AA9A187EF7A7CCFF4BE10DBE82368E59DC76F841E428CD4AF2FDA653 |
| improve-animations | 8611 | 632BE90E04261192112571B05ABD5708FBB846808A4A7780717EE206DAA6C6F6 |
| animate | 12039 | 4CE49EA635EC175B45552BAE070EA07B2D6AA5367047994250C1C095B71C8585 |
| remove-animations | 11409 | 228D98A3D05637F2FF8FC2D1C2BD88C14783C8C901105CAC39A7AE24A4D3E408 |
| better-accessibility | 10475 | 7F943812C4F3E89372FC2B094F73148DC1EB424676E8532DD57730B89016E32A |
| accessibility-audit | 6455 | 808DACB7F3F3993C29088D39F798163D99CFC2086FBBE397E098682EE78F2756 |
| diagnosing-bugs | 8661 | 849198DF88CDB65FD0D97236604C1FCA7FF2F22D2F705F9724A800D0266B118D |

