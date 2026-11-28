# Module and workspace inventory

## Live verification correction — 2026-11-28

The route/module list below is a **source inventory**, not a list of live-tested screens. The isolated run reached only profile selection and an unavailable-backend error. No test user/workspace was created because initdb failed; therefore Workbench, Architect, settings, RLS, workspace switching, persistence/recovery, agent integrations, and all other authenticated modules were not reachable. Mark all those runtime claims **BLOCKED** until a scratch database can be initialized and a synthetic account can authenticate. `LIVE_MODULE_INVENTORY.md` separates source visibility from live access.

**Baseline:** `2804ca3b2e348026b21944e95c2a661af6e70c7f`

## Application routes / workspaces

| Surface | Source | Function |
|---|---|---|
| `/`, `/login`, `/register`, `/account`, `/invite`, `/spaces`, `/phone` | `apps/web/app/**/page.tsx` | Session, registration, invite, workspace choice and phone-oriented entry. |
| `/dashboard`, compatibility `/tasks`, `/notes`, `/calendar`, `/open` | `apps/web/app/(app)/**` | Dashboard root, compatibility redirects and typed/open navigation. |
| `/panel/[panelId]`, `/panel/secondary`, `/panel/nav-sidebar/**` | `apps/web/app/panel/**` | Detached panels, second dock and monitor-aware navigation surface. |
| Panel host | `apps/web/app/(app)/layout.tsx` | Persistent Dockview shell; route is a container rather than a separate page for every domain module. |

## Core module IDs

`packages/shared-types/src/modules.ts:11-31` declares these 17 toggleable domain module IDs:

`tasks`, `notes`, `knowledge`, `calendar`, `documents`, `projects`, `time`, `planning`, `finance`, `habits`, `lists`, `inventory`, `markets`, `opportunities`, `home`, `contacts`, `health`.

Core-owned surfaces such as dashboard, inbox, search, notifications, sync, settings and browser are not domain module IDs. Module registry and manifest generator own IDs/defaults; module enablement is not authorization (`docs/MODULES_AND_PLUGINS.md`, `packages/shared-types/src/modules.ts`).

| Module | UI/API owning paths (high-level) |
|---|---|
| tasks | `apps/web/panels/TasksPanel.tsx`, `apps/api/src/tasks`, shared task contracts |
| notes | `apps/web/panels/NotesPanel.tsx`, `apps/api/src/notes`, shared note schemas |
| knowledge | `apps/web/panels/KnowledgePanel.tsx`, `apps/api/src/knowledge` |
| calendar | `apps/web/panels/CalendarPanel.tsx`, `apps/api/src/calendar` |
| documents | `apps/web/panels/DocumentsPanel.tsx`, document preview panes, `apps/api/src/documents`, filesystem storage |
| projects | `apps/web/panels/ProjectsPanel.tsx`, project workspace/views, `apps/api/src/projects` |
| time / planning | `apps/web/panels/TimePanel.tsx`, `apps/web/panels/planning`, `apps/api/src/time`, `apps/api/src/planning` |
| finance | `apps/web/panels/FinancePanel.tsx`, `apps/api/src/finance*` |
| habits / lists / inventory | corresponding `apps/web/panels/*`, `apps/api/src/habits`, `lists`, `inventory` |
| markets / opportunities | corresponding `apps/web/panels/*`, `apps/api/src/markets*`, `opportunities*` |
| home / contacts / health | corresponding panel families and API areas `apps/api/src/home`, `contacts`, `health` |

Inventory list denotes ownership locations from source tree, not detailed feature acceptance. Some panels have subviews owned by default-enabled contributions in the migration map; follow that map instead of reclassifying them.

## Generated catalog modules

Generated registration is wired through `packages/shared-types/src/modules-ext/registry.generated.ts`, `apps/api/src/modules-ext/modules.generated.ts`, and `apps/web/lib/panel-registry.ts`.

| ID | Role/source family | UI/API location |
|---|---|---|
| `agent-hub` | Agent profile, credentials, assignment, execution, runtime leases, trace, approvals and context | `apps/web/modules-ext/agent-hub`, `apps/api/src/modules-ext/agent-hub` |
| `chat-archive` | Conversation archive integrations and panels | `apps/web/modules-ext/chat-archive`, `apps/api/src/modules-ext/chat-archive` |
| `orion-dev` | Development Workbench contribution | `apps/web/modules-ext/orion-dev`, `apps/api/src/modules-ext/orion-dev` |
| `pet-care` | Pet-care module | `apps/web/modules-ext/pet-care`, `apps/api/src/modules-ext/pet-care` |

These are generated in-repository modules. Their presence does not prove downloadable plugin packages or process isolation. `docs/MODULES_AND_PLUGINS.md` explicitly defers Plugin Runtime/marketplace/package lifecycle.

## Global shell panels

`apps/web/lib/panel-registry.ts:170-306` includes dashboard, inbox, overview, shared, tasks, calendar, notes, knowledge, projects, home, health, contacts, goals, project surfaces, time, habits, opportunities, lists, finance, inventory, markets, browser, assistant, visual, documents, sync, send, settings, generated module panels, extension host, and generic section-view host. Some are hidden or instanced rather than primary navigation entries. Registry flags (module/plugin IDs, `hideFromNav`, `instanced`, `navParent`, surfaces) are contracts consumed by shell and detached-window routes.

## Architect / Orion Dev

`OrionDevPanel.tsx` lazy-loads the module’s three major surfaces; workspace and role gates are applied at module panel boundary:

1. **Codebase map / Git history** — `ArchitectWorkbench.tsx`; registered local git repository, structural scan, source/import graph and git history. Analysis is not an authoritative AST/compiler dependency graph; analyzer comment explicitly states regex-level imports and omission is tolerated. Scan limit is 5000 files with truncation warning.
2. **Authored architecture** — `ArchitectureCanvas.tsx`; user-owned nodes, edges, positions, bindings, viewport persisted as `DevelopmentArchitectureDiagram`. This diagram is writable business data.
3. **Team workflows** — `WorkflowsPanel.tsx`; separate React Flow workflow graph with its own schema/API and edits.

Do not unify them into a single graph model or use source-derived map as canonical persistence. `DevelopmentArchitectLayout` is a distinct record for code-map node positions/viewport and optional project schema. Revision race is `T-01`.

## Workbench / Agent Hub

Agent Hub is both API integration surface and UI for human oversight. Backend families include assignment, credentials, worker claim/report, lifecycle transitions, runtime registry/leases, approvals/delegation, trace and memory/context. The agent API controller has its own scoped credential/session authentication path; user APIs use workspace membership and `withUser`. Context responses are capability-filtered (`agent-hub-memory.service.ts`). These cannot be assessed as live runtime behavior without DB and synthetic identities; runtime dispatch implementation/availability must be confirmed per connector before any design claim (`UNVERIFIED`).

## Shared and extension components

- `packages/ui`: shared design-system components, Sidebar, Dockview Workbench and panel primitives.
- `packages/core`, `packages/core-react`: API, contracts adapters and shared React context/hooks.
- `apps/web/lib/extensions`: current typed plugin/extension registry, host API and contribution slots; extensions are dynamically loaded into the same frontend runtime.
- `apps/web/lib/panel-components.tsx`: common panel wrapper and contexts.
- `packages/shared-types`: schema/types shared across UI and API.

## Ownership warning

The normative chain is Core → Contracts/SDK → Modules → Extension Points → Plugins. Plugin/SDK package extraction is future work (G24 in current docs), not current functionality. Cross-module communication uses public contracts/events/bridges; do not introduce internal concrete-plugin imports.
