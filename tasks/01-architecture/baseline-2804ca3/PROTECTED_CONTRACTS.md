# Protected contracts and components

## Runtime follow-up — 2026-11-28

No contract was modified. Preserve the auth/profile API (`GET /auth/accounts`), `/system/mode`, workspace membership checks and transaction-local RLS setup, the three distinct graph domains, the `DevelopmentArchitectLayout` schema/revision token, and the React Tauri shell. The selected test URL did not have a running API, so these protections are source-proven only and their live outcomes are **BLOCKED**.

`architectLayoutInputSchema.expectedRevision` is currently optional while the React Workbench sends the observed revision. Any CAS fix must account for all clients before making this field required, keep `withUser` RLS scope and repository membership checks, preserve initial revision semantics, and return a typed conflict without overwriting the winner. See `ARCHITECT_CONCURRENCY_REPORT.md` for an implementation/test contract. The report changes no code.

**Baseline:** `2804ca3b2e348026b21944e95c2a661af6e70c7f`

This is the explicit do-not-break list for subsequent modernization. A change to an item needs its owning proposal/ADR, compatibility story and tests; ordinary UI cleanup is not authorization to change it.

## Protected without change absent explicit approval

| Component / contract | Source of truth | Must preserve |
|---|---|---|
| Product identity as standalone ORION Rust | `orion-rust/edition.json`, Tauri config and release docs | No ORION Classic migration or path/data reuse. Keep Rust product data root and reserved ports separate from regular ORION. |
| Rust process supervisor and packaged payload contract | `orion-rust/src/supervisor.rs`, `rust_payload_supervisor.rs`, `rust_api_supervisor.rs`, `lifecycle.rs`; `apps/desktop/src-tauri/src/main.rs` | Process ownership, child identity checks, readiness/health contract, graceful stop/containment and fail-closed conditions. The just-created baseline commit contains hardening and should remain intact unless a focused regression is demonstrated. |
| Diagnostic HTTP contract | `orion-rust/src/lib.rs` | Loopback binding, authentication/token treatment, current health/profile/diagnostics route/schema and edition paths. Do not add domain operations to Rust as a convenient shortcut. |
| Nest API as product domain owner | `apps/api/src/main.ts`, `app.module.ts`, domain controllers/services | Existing API routes, DTOs, authorization, error status/payload, idempotency/revision rules and domain invariants. Rust is not a shadow API. |
| User/workspace data boundary and PostgreSQL RLS | `apps/api/src/common/prisma.service.ts:45-140`, migrations, `WorkspacesService` membership checks | Per-user/per-grant transaction-local DB scope, tenant keys, workspace membership checks, policy behavior and DB role assumptions. Never move a scoped query to unscoped Prisma client. |
| Public shared schemas/types | `packages/shared-types/**` and corresponding API controller validation | Zod field names, null/optional meaning, enums, revision tokens, stable identifiers, error payloads and request/response behavior. New contract requires compatibility plan. |
| Domain ownership map | `docs/AI_REFACTOR_MIGRATION_MAP.md` | Do not reclassify Core/Base/Plugin/Bridge feature ownership in code. If map is wrong, make an ADR/Extension Proposal first. |
| Module identity and generated registration | `packages/shared-types/src/modules.ts`, `modules-ext/registry.generated.ts`, `scripts/module-registry.mjs`, API and UI generated registries | Stable module and panel IDs, enabled/disabled semantics, generated-file ownership and module visibility checks. Do not hand-edit generated content. |
| Default-full feature parity and optional defaults | `docs/AI_REFACTOR_MIGRATION_MAP.md`, module manifests | Existing always-visible features remain enabled in default-full after extraction; pre-existing optional features retain their defaults; module-off behavior cannot delete data or break host. |
| Extension host contracts | `apps/web/lib/extensions/**`, typed slots, contribution registries, host API and API extension controllers | No plugin internal imports; extensions contribute via registered typed slots. Marketplace/process isolation is not current behavior. |
| Main/secondary/detached panel route identity | `apps/web/lib/panel-registry.ts`, `panel-window.ts`, `secondary-dock-window.ts`, `/panel/*` routes | Existing panel IDs, instance IDs, surface capability, access re-checks, workspace routing and window identity. A saved `panelId` is not authorization. |
| User layout persistence | Dockview local storage keys, named layouts, secondary dock helpers | Keep user/workspace/surface keys, tolerate/sanitize older layouts, avoid destructive layout migration, preserve detached windows and layout import/export contracts. |
| Three development graphs | `DevelopmentArchitectureService`, `DevelopmentArchitectService`, workflow service and frontend surfaces | Authored architecture diagram graph is user data; code map graph is generated and its positions/viewport are layout metadata; workflow graph is a separate executable/editable workflow model. Preserve separate IDs, schemas, save behavior and revision semantics. `TD-01` is limited to code-map layout CAS. |
| API-managed filesystem documents | document services, Prisma metadata, `STORAGE_DIR`, backup docs | Preserve references/metadata and file coordination; do not mutate production files or change storage layout without migration/backup/restore rehearsal. |
| Agent Hub execution/credential/context model | `apps/api/src/modules-ext/agent-hub/**`, shared types and migrations | Credential secrecy/binding, human approvals, execution revisions, queue ownership/leases, agent/workspace scope and returned context capabilities. Do not bypass policy by calling agent endpoints directly from UI. |
| Current visual language and behavior during architecture refactor | `packages/ui`, shared CSS tokens, Platform parity rule | Architecture extraction is not redesign. Keep current rich UI and visible interactions in standard built-in configuration; UI redesign needs separate product task/decision. |

## Change gates and minimum regression proofs

1. For any layout/window change: prove primary/secondary dock, detach/re-attach, monitor routes, reload and user/workspace layout isolation.
2. For any module extraction: run `architecture-check`, `module-registry --check`, `plugin-contract-check`, default-full parity and plugin-off host smoke.
3. For any persistence/model change: synthetic DB; RLS cross-user/workspace negative tests; old data read/migration path; API restart and restore rehearsal.
4. For any API or shared schema change: generated clients/types, controller validation, stable error status/payload, idempotency/revision and all known callers.
5. For any Rust/Tauri change: cargo format/tests/clippy plus actual Windows Tauri start/stop/health and packaged resource/installer verification as separate evidence.
6. For Architect graph change: preserve graph-kind separation, export/import/binding semantics, CAS conflicts and generated-map truncation warning.

A passing typecheck/build does not replace these behavioral proofs.
