# Frontend Architecture

## Observed stack and implications

| Layer | Current source | Implication |
|---|---|---|
| App | Next 14.2.15, React 18.3.1, TypeScript 5.6 | Keep framework and routing. Versions are from apps/web/package.json. |
| Styling | Tailwind 3.4, global CSS, CSS Modules, CSS vars | Keep these modes; clarify ownership instead of adding a styling runtime. |
| Shared UI | packages/ui/src/*, public exports in index.ts | Extend existing primitives, overlays, shell, theme and motion assets. |
| Shell/workbench | app/(app)/layout.tsx, packages/ui/src/workbench.tsx, Dockview 4.7 | Keep persisted layouts, tab/split behavior and detached-window flows. |
| Graph | modules-ext/orion-dev/ArchitectureCanvas.tsx, @xyflow/react 12.12 | Keep React Flow and current model/autosave contracts; profile before optimizing. |
| Motion | Framer Motion 11.11 plus local CSS transitions/keyframes | Normalize policy through existing @orion/ui helpers; no extra motion library. |
| Desktop | Tauri 2, Windows WebView2, min window 960×640 | Browser evidence is not desktop evidence; include WebView2, CSP and multi-window paths. |
| Validation | Playwright, package tests, architecture/plugin checks | Use focused behavior and visual coverage plus required repository checks. |

## Ownership boundaries

- apps/web/app/layout.tsx owns root metadata, providers and global stylesheet loading.
- apps/web/app/(app)/layout.tsx owns session/workspace lifecycle, navigation/panel composition, persisted dock layout, shortcuts, secondary docks/windows, backgrounds and context. Agent 01 measures this file at 1,615 lines. It is a high-coupling composition root; characterize behavior before extracting presentation.
- packages/ui/src/workbench.tsx and sidebar.tsx own reusable Dockview/sidebar presentation adapters.
- packages/ui/src/theme-provider.tsx, theme-engine.ts, design-tokens.ts and theme.css own runtime theme behavior and semantic shared tokens.
- packages/ui/src/motion-level.tsx and motion.ts provide app-wide motion preference/transitions; CSS and component-level hooks also participate.
- apps/web/lib/panel-registry.ts, panel-components.tsx and extension host APIs own registry composition. Plugins use registered typed slots/public contracts only.
- apps/web/modules-ext/orion-dev/ArchitectureCanvas.tsx owns graph editing; ArchitectWorkbench.tsx owns repository map/Git/comparison composition. Keep authored graphs distinct from heuristic repository maps.

## Architect observations

The current canvas uses React Flow controlled nodes/edges, memoized node types, React hooks, save scheduling/history and existing API contracts. The architecture handoff protects three distinct graphs: authored diagram, approximate generated code map, and executable workflow graph. Keep their IDs, schemas, save semantics and revisions separate; preserve code-map truncation warnings, export/import/binding behavior and CAS conflict handling. CSS has local keyframes and a reduced-motion rule. Source inspection does not establish graph scale, UI latency, WebView2 rendering cost, startup, memory or long-session behavior.

## Risks

1. Agent 01 explicitly protects current app behavior and saved layout format. Any split must preserve storage keys, shortcut dispatch, cross-window sync, close confirmation and unsaved-draft guards; characterize first and extract one concern per change.
2. Dockview/React Flow own pointer, sizing, focus, drag and keyboard behavior; shell animation must not interfere with resize or graph gestures.
3. Reduced motion is handled in the shared provider and in local CSS/hooks; audit combinations before changing effective behavior.
4. Theme, surface, density and accent preferences are persisted; token work must preserve all of them.
5. Agent 03’s static prototypes and component state contract are finalized. The owner approved Precision Orbit; `03-design/DESIGN_CONTRACT.md` is the sole visual implementation canon, while other Task 03.1 options are historical comparison only.

## Target boundary (proposed)

Next shell (routing, persistence, composition) → @orion/ui (shared tokens, controls, overlays, motion) → registered modules/plugins (typed slots and public contracts). Dockview and React Flow remain behind their existing adapters. Core stays unaware of concrete plugins; do not import module internals across boundaries.

## Research reviewed

Deft search/read covered the requested Impeccable operations (extract, optimize, harden, animate, audit, polish), redesign-skill, build-design-system, Emil motion/design engineering and better-accessibility, plus performance, React, motion and code-quality topics. This agrees with the 02-skills evaluation: adapt broad redesign/checklist and motion methods to ORION; use accessibility keyboard/screen-reader methodology; don't copy scripts or aesthetic recipes blindly. Keep the modes distinct: improve-animations is a read-only audit/handoff, animate is a single-feature implementation method, remove-animations is subtract-only. The 02-skills evaluation explicitly warns not to treat its frequency heuristics as rules. Shared guidance: inspect incumbent UI; derive values from shipped UI; measure before optimizing; animate meaningful state only; protect keyboard/reduced-motion behavior; cover edge cases. Links: [Impeccable](https://usedeft.dev/skills/pbakaus/impeccable/impeccable), [Redesign existing projects](https://usedeft.dev/skills/nexu-io/redesign-skill), [Build a design system](https://usedeft.dev/skills/arla6ka/build-design-system), [Emil design engineering](https://usedeft.dev/skills/emilkowalski/emil-design-eng), [Improve animations](https://usedeft.dev/skills/emilkowalski/improve-animations), [Review animations](https://usedeft.dev/skills/emilkowalski/review-animations), [Better accessibility](https://usedeft.dev/skills/jakubkrehel/better-accessibility).

| Impeccable operation | Application to ORION |
|---|---|
| extract | Identify repeated primitive/state patterns in @orion/ui before extracting; preserve callers and verify visual/behavior parity. |
| optimize | Profile current route and workload first; optimize an evidenced bottleneck, then rerun the same trace. |
| harden | Exercise empty/error/offline/long Russian text/permission/reduced-motion/resizing states from the existing state contracts. |
| animate | Add only for explicit acknowledgement, continuity or state; use existing 120/180 ms tokens first and allow interruption. |
| audit | Code-level verifiable checks; rendered and native acceptance remain separate evidence. |
| polish | Refine spacing/alignment within the incumbent or later owner-approved visual system; this does not authorize redesign. |
| clarify / document | Resolve missing behavior through contracts and produce a traceable handoff; do not infer from nearby implementation. |

**Performance analysis tools selected:** Chrome DevTools Performance/Memory for repeatable browser traces; React Profiler for render attribution; Playwright traces for deterministic interactions; Windows process counters or WPR/WPA for process/renderer memory and startup when available; Tauri launcher logs for backend-ready timestamps. These answer different questions. Browser tools do not establish WebView2 startup, native window or detached-surface performance. The Deft optimize-web-animations guidance is a useful later profiler workflow, not evidence that the current app is slow. Task 05.1 measured only its isolated production harness; see PERFORMANCE_BASELINE.md. Full application, memory-session and native WebView2 profiling remain blocked/unverified.

Official references reviewed: [React](https://react.dev/), [React Flow](https://reactflow.dev/), [Tauri 2](https://v2.tauri.app/). Their current docs may describe newer versions than this checkout; implementation must use installed-version APIs.

