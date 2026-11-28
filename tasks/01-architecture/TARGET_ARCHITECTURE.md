# Target architecture for gradual modernization

## Runtime evidence correction — 2026-11-28

Keep the target incremental and preserve current module ownership. The target is not yet an implementation-ready acceptance baseline: runtime verification reached the native shell/profile screen only. Before visual/design work treats module behavior as confirmed, establish an isolated PostgreSQL + API + synthetic-user path; otherwise design artifacts risk describing source intent rather than rendered authenticated behavior. The only captured screen is the backend-unavailable profile chooser (`screenshots/01-login-web.png`); no authenticated visual state is available.

The one code-path issue rechecked here is Architect layout concurrency. CAS is a plausible focused fix, but runtime reproduction is **BLOCKED**. Treat it as a proven source-level race and a not-yet-measured live risk; do not claim empirically observed user data loss.

**Baseline:** `2804ca3b2e348026b21944e95c2a661af6e70c7f`  
**Authority:** approved `docs/PLATFORM.md`, `ORION_CONSTITUTION.md`, `docs/MODULES_AND_PLUGINS.md`, `docs/AI_FIRST_EXTENSION_ARCHITECTURE.md`, `docs/AI_REFACTOR_MIGRATION_MAP.md`. This target records the next safe design boundary; it does not supersede those normative documents.

## Target shape

```mermaid
flowchart TD
  Shell[Core Shell: identity, workspace, routing, windows]
  Contracts[Public contracts / typed SDK / events]
  Design[Design System: @orion/ui]
  Registry[Module + contribution registries]
  CoreAPI[Core API: auth, workspace, storage, sync, system]
  Modules[Base Modules: domain APIs + module UI]
  Slots[Typed extension points]
  Plugins[Plugins: optional contributions]
  Runtime[Tauri/Rust host & process supervisor]
  DB[(PostgreSQL + RLS)]
  Files[(Managed document files)]
  Shell --> Contracts
  Shell --> Design
  Shell --> Registry
  Registry --> Modules
  Registry --> Slots
  Slots --> Plugins
  Modules --> Contracts
  Plugins --> Contracts
  Modules --> CoreAPI
  CoreAPI --> DB
  CoreAPI --> Files
  Runtime --> Shell
  Runtime --> CoreAPI
  Runtime -->|launch, supervise, diagnose| Shell
```

Allowed ownership direction remains **Core → Contracts / SDK → Modules → Extension Points → Plugins**. Arrows into concrete plugins are forbidden. Cross-module communication goes through public contracts/events/bridges.

## Target invariants

1. **Core Shell owns composition:** app-wide workspace/user/window/panel lifecycle and generic navigation; it does not import domain module internals.
2. **Design System owns UI language:** reusable components/tokens and accessibility behavior; modules use the shared language without duplicating shell chrome.
3. **Registries own composition:** panel/module/plugin contributions are typed, generated or registered through supported extension points. Generated outputs are never hand-maintained.
4. **Core API owns shared services:** identity, workspace membership, database/user scope, files, sync, backup and shared system needs. Domain API remains with its owning module.
5. **Modules own domain behavior/data contracts:** each module's APIs and UI can be understood through its public contract and extension points. Physical microservices are not required by this goal.
6. **Plugins own optional additions:** optional behavior attaches through typed slots. Runtime isolation/marketplace/package signing remain future proposals until approved and implemented.
7. **Rust remains the local host boundary:** Windows lifecycle/process supervision, packaged payloads, diagnostics and explicitly authorized native commands. It does not duplicate Nest domain business logic.
8. **Data safety outranks extraction speed:** persisted IDs/schema/RLS and storage layout stay stable. A schema/data change requires explicit migration and restore coverage.
9. **Parity before redesign:** with default-full built-ins enabled, currently rich ORION behavior persists. Visual redesign is a separately accepted objective.

## Current-to-target deltas

| Area | Current | Target direction |
|---|---|---|
| UI shell | Central shell composes all panels; 1615-line layout file; generic registry already exists | Extract stateful shell concerns behind characterization-tested hooks/services without changing ownership or persisted layout format. |
| Backend | NestJS modular monolith with many modules sharing Prisma/Postgres | Continue module boundaries at service/contracts. Do not split deployables without measured operational need. |
| Extension | Same-process runtime with typed local contracts/slots | Strengthen public API/SDK and registry; keep current runtime behavior. Separate plugin runtime needs Extension Proposal. |
| Rust vs domain | Rust supervises packaged API/Postgres and hosts diagnostics; API implements domain | Keep this separation; avoid adding direct Rust database access or duplicate domain API. |
| Architect | Three distinct graph models, separate persistence semantics | Keep separate and harden existing write contracts, including atomic layout revision CAS. |
| Test/acceptance | unit/type/static checks available; authenticated isolated native stack blocked in this audit | Add a repeatable disposable Tauri+Postgres fixture path; use synthetic rows and distinguish native/package/browser checks. |

## UI/system audit criteria applied

Using Impeccable and React Flow guidance as review criteria (not code changes): inspect the visible state hierarchy, loading/error/empty states, native shell consistency, keyboard/accessibility affordances, reusable components, flow-node render stability and memoization, expensive list/graph rendering, and measured response time. Current native screen evidence covers only login/backend-error state; authenticated interface quality/performance is **UNVERIFIED**. The audit found source support for explicit graph caps and visible truncation warnings, but no runtime performance measurements; do not label performance as a defect without profiling.

## Architecture acceptance for future work

- A module panel can be disabled without the host shell failing; default-full remains feature-complete.
- Authenticated requests remain scoped by user, workspace and grant; API schemas and stable errors match existing consumers.
- Rust startup supervision remains the only local process lifecycle owner; release payload health/shutdown behavior remains compatible.
- Graph IDs/persistence remain separate and layout conflicts are explicit across windows.
- Rollout can be partial: each extraction is independently reversible and maintains stored data/UI behavior.
