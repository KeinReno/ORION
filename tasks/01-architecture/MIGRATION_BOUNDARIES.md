# Migration boundaries and safe sequence

## Runtime-baseline gate — 2026-11-28

The prior sequence is planning guidance only. Current verdict is **BLOCKED** for broad redesign acceptance: PostgreSQL cannot initialize in the available Windows child-process context, so no authenticated UI or persisted state was exercised. Do not use the screenshots as a visual baseline for authenticated modules; they only baseline the profile-loading failure. Before migration tasks 03–06 make module-level behavior decisions, capture their own verified screens against a working isolated backend or explicitly mark the missing evidence as a prerequisite.

Default Tauri dev build also requires the declared `resources/` source path. An audit-only CLI overlay let the native debug shell open without changing source config; the installer/resource packaging contract remains unverified. Do not copy the overlay into product configuration without a separate decision and packaging proof.

**Baseline:** `2804ca3b2e348026b21944e95c2a661af6e70c7f`

## Scope boundary

- Product: standalone ORION Rust only. No Classic import/migration assumptions.
- Allowed in an architecture modernization: gradual separation/refactor inside existing ownership, characterization tests, documentation and public contracts needed by a specific slice.
- Not authorized by this audit: visual redesign, broad database/schema redesign, new deployment topology, marketplace, third-party plugin runtime, replacement graph editor, Rust business-logic migration, destructive cleanup or data migration.
- Existing development design-task proposal cannot silently change normative module ownership. For an absent extension point use `NEW_EXTENSION_POINT_REQUIRED` and create an Extension Proposal before implementation.

## Safe sequence

### 0. Baseline and invariants

1. Reconfirm exact SHA, version manifest, tracked diff and user-owned untracked files. Do not include or clean unrelated artifacts.
2. Keep `2804ca3b` Rust supervision/CI hardening as protected baseline; run its relevant tests before later runtime changes.
3. Preserve current release/profile and standalone data roots; never point acceptance tests at installed `%LOCALAPPDATA%\ORION-Rust` or ordinary ORION directories.
4. Establish an explicit temp/local-app-data override that also permits PostgreSQL on Windows. No schema or migration should run before the environment is confirmed outside both product data roots.

### 1. Resolve correctness finding independently

- Implement `TD-01` as focused API conditional write with same payload and conflict contract; no DB schema migration.
- Add deterministic concurrent test on scratch DB; test primary and second-window UI conflict/reload.
- Run RLS, workspace isolation, API typecheck and Architect save tests.

### 2. Stabilize the shell boundaries

- Capture behavior tests for panel registry, Dockview layout serialization, secondary dock, windows and default-full panel availability.
- Extract one concern per change (state hook/service), do not change the shell's product responsibility or URL/storage keys.
- Keep accessibility and native multi-window checks on actual Tauri; browser smoke supplements, never substitutes.

### 3. Follow governing module ownership map

- Choose one extracted feature per patch/PR from `docs/AI_REFACTOR_MIGRATION_MAP.md`.
- Create/verify typed slot or contract before moving implementation.
- Update generated manifests/registries through their generators; verify `module-registry --check` and `module-docs:check`.
- Preserve built-in default-full settings, legacy panel identity, data rows and plugin-off host behavior.

### 4. Strengthen contracts and SDK only when needed

- Do not prebuild SDK packages speculatively. Extract G24/API package only with a migration consumer and contract tests.
- Avoid changing shared schema/API fields while doing ownership moves.
- Public contract, RLS, data model or cross-module ownership change requires ADR/Extension Proposal and compatibility matrix first.

### 5. Expand validation per boundary

- Static: typecheck, lint, architecture-check, module-registry/plugin-contract checks.
- API/data: isolated synthetic DB, migrations, RLS cross-user/workspace, update conflict and restore rehearsal.
- Browser UI: E2E for allowed route transitions, default-full and plugins-off.
- Desktop: actual Tauri dev/release window; process startup, native commands, health, persistence over restart, detached windows and monitor-specific flows.
- Release: staged resources/installer separately; packaged installed startup is not inferred from dev mode.
- Performance: baseline measurements (startup, API latency, repository scan time, graph node counts/render FPS) before optimization.

## Regression exclusions

Do not:

- Delete or rewrite user data, disabled-module data, document files, layouts, architecture diagrams, workflow runs or agent records during modernization.
- Reclassify modules/plugins, change defaults, or combine extraction with redesign.
- Use development API/Postgres defaults (`4000`, `5433`, `55432`) or reuse the already present user data folder for test data.
- Treat code-map regex edges as authoritative compiler dependency truth.
- Merge authored Architect diagram, source analyzer graph and team workflow graph.
- Claim desktop acceptance from a browser screenshot or claim backup acceptance from the Rust restore stub.
- Run integration suite if its target DB cannot be proven disposable.

## Current blockers to stronger acceptance

| ID | State | Evidence | Needed to clear |
|---|---|---|---|
| MB-01 | BLOCKED | Isolated `initdb` exited 1: `could not change permissions ... Permission denied` on newly created worktree scratch path. No listener or connection to installed/user DB used. | A Windows temp/profile location where embedded Postgres may apply its directory security settings, validated by an empty isolated cluster; alternatively approved external disposable fixture procedure. |
| MB-02 | BLOCKED | `platform-map --component development` and a subsequent `platform-map:check` attempt failed because esbuild could not read parent path (`Access is denied`); attempted copy path was absent in this worktree. | Correctly locate the resolved esbuild binary, copy that binary into an allowed scratch directory and rerun; no product change implied. |
| MB-03 | UNVERIFIED | Authenticated/native flows and persistence were not exercised. Tauri window was real and rendered login/backend-unavailable state. | Clear MB-01, start isolated API and seed only synthetic fixture identities/data, then run focused UI/E2E and restart checks. |
| MB-04 | UNVERIFIED | Tauri dev initially failed because required configured `src-tauri/resources/` stage was absent. Dev-only native shell built after creating an empty directory in disposable worktree. Packaged resource coverage unknown. | Run documented desktop staging/build with actual payload resources in scratch, then inspect actual installer/runtime separately. |
| MB-05 | UNVERIFIED | No load/performance profiling was run for repository analyzer, React Flow graphs, shell startup or API. | Profile representative synthetic small/medium/large repos and graph fixtures; compare to a recorded baseline. |

## Completion handoff

The audit is `READY_FOR_DESIGN` for an architectural/modernization proposal constrained by `PROTECTED_CONTRACTS.md`. Any design that depends on authenticated behavior, DB write semantics beyond source contracts, installer resources or measured performance must clear its listed blocker before implementation acceptance.
