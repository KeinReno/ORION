# Dependency map

## Runtime / generator verification addendum — 2026-11-28

The static package relationship map remains source-derived. Platform-map is now verified operational with a local Windows workaround: using the native `@esbuild/win32-x64` executable copied unchanged into a scratch path and setting `ESBUILD_BINARY_PATH` makes `pnpm platform-map:check` report `Platform map: OK`; `pnpm platform-map --component orion-dev` resolves the Architect descriptor. The default child executable location beneath pnpm `node_modules` fails with `Access is denied` in this process context. Exact OS security subsystem is **UNVERIFIED**. This is an environment/tool-launch restriction, not evidence that the generated catalog is stale. See `ENVIRONMENT_DIAGNOSTICS.md`.

The frontend dependency graph is installed from the lockfile, but live feature dependencies cannot be verified without the API/database. Tauri v2 dev startup compiled and launched only after a temporary CLI config overlay removed the absent resource folder entry; this does not validate package resources or release bundling.

**Baseline:** `2804ca3b2e348026b21944e95c2a661af6e70c7f`

## Workspace graph

```mermaid
flowchart TD
  Desktop[apps/desktop — Tauri 2] --> Web[apps/web — Next 14 / React 18]
  Web --> CoreReact[packages/core-react]
  Web --> Core[packages/core]
  Web --> UI[packages/ui]
  Web --> Types[packages/shared-types]
  Web --> Habitat[packages/habitat]
  API[apps/api — NestJS] --> Core
  API --> Types
  API --> Habitat
  Desktop --> Rust[orion-rust — runtime supervisor]
  UI --> Types
  CoreReact --> Core
  Core --> Types
  ExtWeb[apps/web/modules-ext] --> UI
  ExtWeb --> Types
  ExtApi[apps/api/src/modules-ext] --> Types
```

Arrows indicate package/source dependencies, not service calls. At runtime the webview calls the local API over HTTP; Rust starts/monitors native runtime processes and exposes a separate loopback diagnostics listener. Generated module registries compose module providers/panels into API and UI hosts.

## Executable boundary map

| Caller | Target | Mechanism | Contract |
|---|---|---|---|
| Tauri WebView | NestJS | HTTP API client | Zod request/response types from `@orion/shared-types`; browser API base/desktop API config. |
| Tauri UI | Rust native host | `invoke` for explicitly registered commands | Only `browser_open` / `browser_control` appear in `main.rs` handler in audited source; capability policy under `apps/desktop/src-tauri/capabilities`. |
| Tauri release shell | Rust runtime | supervised bundled payload and local health contract | Edition ports/paths, process identity, readiness and shutdown; no direct DB domain API. |
| NestJS domain service | PostgreSQL | Prisma transactions | Membership + RLS/user local setting; schema and migrations define compatibility boundary. |
| API / document services | document filesystem | configured `STORAGE_DIR` and document metadata | Filesystem object paths/data lifecycle; DB and filesystem state require coordinated backup/recovery. |
| module UI | host UI and API | panel registry, typed extension slots/host API | Contribution IDs, module ids, data-scope, permissions and panel-surface contracts. |

## Dependency facts

- Root package manager is pnpm 9.12 workspaces. `pnpm -r list --depth -1` lists root plus `@orion/api`, `@orion/desktop`, `@orion/web`, `@orion/core`, `@orion/core-react`, `@orion/habitat`, `@orion/shared-types`, `@orion/ui`.
- API package uses NestJS and Prisma Client 5.22. Web uses Next 14, React 18, TanStack Query 5, `dockview-react` 4.7, `@xyflow/react` 12.12 and Tailwind 3.4 (manifests/lockfile are the source of truth for resolved versions).
- `cargo tree --manifest-path orion-rust/Cargo.toml --offline --depth 1` shows Rust runtime direct dependencies: Axum 0.8.9, Tokio 1.54.1, serde/serde_json, ed25519-dalek, sha2, chrono, getrandom, base64. Direct list is not full transitive SBOM.
- `apps/api/prisma/schema.prisma` is the authoritative relational schema; migrations carry RLS policy creation/updates. `packages/shared-types` is shared contract package, not a second datastore.

## Boundaries to keep

1. **Rust ↔ API:** keep supervisor/runtime responsibilities in Rust; domain rules and DB access remain API-owned unless a separately approved ADR changes the boundary.
2. **Web ↔ API:** preserve typed HTTP API and authorization behavior. UI state/cache is not authoritative persisted state.
3. **Module ↔ host:** use public SDK/contracts and registered typed slots. Do not import another module’s internal panel/service.
4. **Tenant scope ↔ DB:** transaction-local user/grant scope and RLS are security contracts; never move queries to an unscoped client as a refactor shortcut.
5. **Diagram ↔ code map:** preserve the distinction between persisted authored graph and generated analysis graph; their storage semantics differ.
6. **Documents ↔ filesystem:** preserve API-managed file path and DB metadata lifecycle; schema/data migration requires separate backup and restoration coverage.

## Dependency risks / limits

- The Tauri frontend and API share compile-time types but have separate runtime lifecycle. A green web typecheck does not validate Rust commands, release resources or packaged child process supervision.
- Workspace-local extensions currently share one frontend process; a module registry/default profile is not a security sandbox or downloadable plugin manager.
- `platform-map --component development` failed because esbuild could not read the parent directory. Ownership was cross-checked manually in registries and source, not generated by that blocked command.
