# Architecture reconciliation — Task 01.2

Pinned baseline: `2804ca3b2e348026b21944e95c2a661af6e70c7f`. The eight original architecture reports already existed in the primary checkout with different content/hashes from the audit-worktree versions. They were not overwritten. This is the conflict-safe delta for runtime findings and should be read alongside the existing `ARCHITECTURE_AUDIT.md`, `CURRENT_SYSTEM_MAP.md`, `MODULE_INVENTORY.md`, `DEPENDENCY_MAP.md`, `TECHNICAL_DEBT.md`, `PROTECTED_CONTRACTS.md`, `TARGET_ARCHITECTURE.md`, and `MIGRATION_BOUNDARIES.md`.

## Corrections and confirmations from runtime

1. Native Tauri release is launchable from the built release executable when its runtime payload is staged beside it. It provisioned isolated PostgreSQL, applied migrations, started API, reported ready and served health `ok/database ok`.
2. The first native data-root attempt was deliberately rejected due shared-group ACL. A fresh private LocalAppData data root succeeded. Preserve the security check.
3. Authored Architect diagram graph persistence is protected by a SQL revision predicate and row-count check; live two-client test returned `200/409`, revision `2→3`. Any prior report describing this graph endpoint as an unguarded read-then-write is superseded. Separate repository map layout code is not the same endpoint and remains **UNVERIFIED** pending a repository fixture concurrency test.
4. Agent04 browser evidence reports 49/49, but the audit worktree's selected run was 48/49 and focused rerun showed offline UI state. Do not claim the environment mismatch solved without reproducing it. This does not undo native Tauri health evidence.
5. Direct Tauri runtime launch succeeded; final installer bundling failed because a file was locked (`os error 32`). Installer acceptance is not established.
6. Only three native screenshots were persisted. Agent04/browser screenshots are linked separately and must not be labeled native captures.

## Preserved boundaries

- No working code, schema, dependencies, runtime/API/IPC contracts, or business logic was modified.
- No new commit, push or merge was made. Both checkouts stayed at the pinned commit; tracked change count is zero.
- Existing primary architecture documents and user-owned untracked files were preserved.
- Native and E2E data were confined to a fresh local runtime profile and separate `orion_e2e` DB.

## Read order for design/modification

1. Read the existing eight documents and this reconciliation.
2. Use `RUNTIME_BASELINE.md`, `ENVIRONMENT_DIAGNOSTICS.md` and `EVIDENCE_MANIFEST.json` to separate live native, browser and blocked installer evidence.
3. Use `ARCHITECT_CONCURRENCY_REPORT.md` before touching Architect persistence; diagram CAS is protected behavior, repository-layout concurrency is an open verification task.
4. Follow `AGENTS.md`, `docs/PLATFORM.md`, `docs/STATUS.md` and `docs/AI_REFACTOR_MIGRATION_MAP.md`; runtime evidence does not grant permission to redesign or reclassify modules.
