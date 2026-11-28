# File Ownership Map

| Concern | Owner files | Safe boundary |
|---|---|---|
| Visual contract | apps/web/DESIGN.md | update after Agent 03/owner review |
| Global CSS/fonts/Tailwind/Dockview overrides | apps/web/app/globals.css, tailwind.config.js | globals and library adapters only |
| Theme/tokens | packages/ui/src/design-tokens.ts, theme.css, theme-engine.ts, theme-provider.tsx | shared UI; preserve preference semantics/export compatibility |
| Controls/overlays | packages/ui/src/primitives.tsx, fields.tsx, overlays.tsx, toast.tsx, tooltip.tsx, switch.tsx, check-toggle.tsx | additive public API; consumer inventory |
| Motion | packages/ui/src/motion.ts, motion-level.tsx, visual/motion-kit.tsx | shared defaults; coordinate CSS/Framer consumers |
| Shell/workbench | apps/web/app/(app)/layout.tsx, packages/ui/src/workbench.tsx, sidebar.tsx | app owns registry/state/persistence/windows; UI owns reusable rendering |
| Durable shell behavior | apps/web/lib/panel-registry.ts, panel-components.tsx, dock-layout-key.ts, secondary-dock*, panel-window.ts, shortcuts, unsaved-drafts | behavior contract; separate change/tests |
| Architect | apps/web/modules-ext/orion-dev/ArchitectureCanvas.tsx, architecture-canvas.module.css | ORION DEV owns graph; React Flow public APIs only |
| Architect workbench | ArchitectWorkbench.tsx, architect-workbench.module.css, OrionDevPanel.tsx | ORION DEV; preserve read-only and authored/map distinctions |
| Contributions | modules-ext/*, plugins-ext/*, generated registries | module/plugin owner; typed slots; regenerate outputs |
| Engineering docs/PoCs | tasks/05-engineering/* | isolated package; not normative architecture |

No changes here to API modules, Rust runtime, Tauri capabilities/IPC, DB/schema, generated platform maps, plugin manifests, tasks/01-architecture or normative documents. Recommendations do not override PLATFORM.md, constitution, migration map or accepted ADRs.
