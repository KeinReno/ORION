# Текущая карта ORION Rust

## Runtime verification addendum — 2026-11-28

Runtime baseline remains `2804ca3b2e348026b21944e95c2a661af6e70c7f`. The Tauri debug shell genuinely opened with the web frontend at `localhost:3011`; its profile screen then surfaced API unavailability. `localhost:14000` refused requests for `/workspaces/me`, `/system/mode`, and `/auth/accounts`. The PostgreSQL prerequisite failed during initdb ACL/permission setup in an isolated scratch path, so the normal startup sequence never reached Prisma migrations, Nest API, or the Rust runtime process. Authenticated state, persistence, RLS, and application module navigation are **BLOCKED**, not inferred from the static map.

The previous source-derived topology remains useful as a map, but it is not a verified live service graph. The one observed navigation/surface is `/login` profile selection. For live screen evidence and missing routes, see `LIVE_MODULE_INVENTORY.md` and `SCREEN_INVENTORY.md`.

**Baseline:** `2804ca3b2e348026b21944e95c2a661af6e70c7f` · 2026-11-27

## Система в целом

```mermaid
flowchart LR
  U[Пользователь] --> W[Windows Tauri 2 shell]
  W --> WV[WebView2 / React 18 + Next 14]
  WV --> UI[shared @orion/ui + core-react]
  WV --> API[NestJS API :14000]
  UI --> REG[panel registry + module/extension slots]
  REG --> MOD[17 core modules + 4 generated modules]
  API --> MODAPI[Core API + modules-ext services]
  MODAPI --> PRISMA[Prisma 5]
  PRISMA --> PG[(PostgreSQL :55442 dev / edition-configured runtime)]
  W --> RUST[Rust supervisor / Tauri commands]
  RUST --> PROC[packaged API + PostgreSQL process supervision]
  RUST --> DIAG[Rust localhost diagnostics :14099]
  MODAPI --> STORE[filesystem document storage]
```

Diagram is ownership/dependency map, not a claim that each box is a separate OS process in development. Packaged lifecycle and dev scripts differ.

## Process and data ownership

| Layer | Owner | Responsibility confirmed in source |
|---|---|---|
| Desktop host | `apps/desktop/src-tauri` (Tauri 2) | App window, capabilities/plugins, deep links, native browser helpers and packaged startup lifecycle. Native UI loads local frontend; dev URL is `localhost:3011`. |
| Rust runtime | `orion-rust` | Edition config, paths/ports, process and payload supervisors, logging, health/profile/diagnostics HTTP endpoints. Main diagnostic router is bound to IPv4 loopback. No domain REST models or direct Prisma client. |
| Web UI | `apps/web` and `packages/{core,core-react,ui}` | Auth and workspace routes; panel shell; registry; domain module UI; extension slots and windows. Query/cache hooks and API adapters live in shared packages. |
| Domain API | `apps/api` | NestJS composition; controllers/services per domain; authorization; Prisma; background jobs and integrations. Development/Architect APIs are ordinary API controllers, not Tauri IPC. |
| Contracts | `packages/shared-types` | Zod request/response schemas, module IDs/manifests, graph and Agent Hub types used by frontend/API. |
| Persistence | PostgreSQL + Prisma + filesystem | Relational/domain data and JSON graph payloads in PostgreSQL. RLS policies and transaction-scoped `app.current_user_id` are present. Documents stored via configured `STORAGE_DIR`. |

## Launch topology and config boundaries

- Tauri manifest: `apps/desktop/src-tauri/tauri.conf.json:4-20`; product version `0.2.8`, dev frontend `http://localhost:3011`, desktop default window 1280×800 (minimum 960×640), dynamic main window built by Rust (`create: false`). CSP permits only declared local frontend/schemes plus loopback hosts.
- Isolated development script: `scripts/orion-rust-dev.mjs` selects web `3011`, edition API `14000`, PostgreSQL `55442`, Rust diagnostic `14099`, and validates forbidden stock ports. It initializes and migrates a distinct data root, writes `.env.rust`, starts API/web and optional runtime. It is safe only if the data root is confirmed unique; default `%LOCALAPPDATA%\ORION-Rust` already existed on the host, so this audit redirected `LOCALAPPDATA` into worktree scratch. `initdb` then failed while changing permissions.
- Packaged install data is resolved by Rust edition/profile code; do not equate dev `orion-rust-dev` topology with installed runtime or release installer.
- Tauri debug mode and release mode include different Rust startup behavior (`apps/desktop/src-tauri/src/main.rs` cfg gates); successful dev WebView does not validate packaged supervisor startup.

## Request, identity and persistence path

```mermaid
sequenceDiagram
  participant UI as React panel
  participant Client as @orion/core API client
  participant API as Nest controller/service
  participant DB as Prisma/PostgreSQL
  UI->>Client: schema-validated command/query
  Client->>API: local HTTP request / bearer identity
  API->>DB: withUser transaction
  DB-->>API: RLS-scoped rows
  API-->>Client: DTO/contract response
  Client-->>UI: query/cache update
```

`PrismaService.withUser` sets `app.current_user_id` transaction-locally (`apps/api/src/common/prisma.service.ts:45-58`). Membership checks exist in workspace services. This is the observed current architecture; the audit did not test all tables/policies or all APIs against a live DB.

## UI navigation and window map

- `apps/web/app/(app)/layout.tsx` is the authenticated application shell and maintains the primary and secondary Dockview APIs, workspace/session state, navigation, panel opening, layouts and detached windows. It is 1615 lines in the checked source.
- `apps/web/lib/panel-registry.ts:170-306` composes shell, module and generated panel definitions. Base panel wrappers in `panel-components.tsx` add error boundary, agent frame and object/workspace context. Extension panel contribution uses typed host registry/slot contracts.
- App Router routes include login/register/account/invite/spaces/phone and app routes dashboard/tasks/notes/calendar/open. Domain panels are typically opened inside the dock, not mounted as independent Next page routes. Detached panel and sidebar routes use `/panel/[panelId]`, `/panel/secondary`, `/panel/nav-sidebar/...`.
- Workbench surfaces can be opened in a secondary dock or OS window through shell helpers; same API is expected to own data, rather than copies of persisted domain state.

## Facts vs limits

- **Observed native:** Tauri built and opened a real Windows window from isolated debug worktree; screenshot showed login card with backend error and title `ORION Rust`.
- **Not observed:** authenticated workspace UI, API responses, persistence, Architect graph rendering or any native plugin action.
- **Proven from source:** Rust runtime is supervisor/diagnostic perimeter; Nest API owns product-domain logic; PostgreSQL is the relational store.
