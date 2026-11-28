# Design System Integration

## Current sources

apps/web/DESIGN.md is the human-readable incumbent product contract. CSS variables in apps/web/app/globals.css and packages/ui/src/theme.css, runtime preferences in packages/ui/src/theme-engine.ts/theme-provider.tsx, and types in design-tokens.ts already implement parts of the system. Task 03.2 has approved **Precision Orbit**. The single implementation contract is `03-design/DESIGN_CONTRACT.md`; its component state matrix is `03-design/COMPONENT_SPECIFICATION.md`. The former Midnight Grid and Arctic Reading comparison is historical only. Reconcile duplicate tokens; do not add a competing file or reset user settings.

## Proposed hierarchy

1. Keep DESIGN.md as the reviewed human contract, after Agent 03/owner direction.
2. Keep runtime CSS variables and theme engine as active semantic values.
3. Keep design-tokens.ts as typed access aligned to runtime names.
4. Tailwind consumes semantic variables; it does not establish a second palette.
5. CSS Modules own module layout and graph-specific states; use shared tokens when semantics align.
6. Add consistency lint only after the inventory reveals deterministic rules.

## Inventory domains

| Domain | Existing evidence | Work |
|---|---|---|
| Colors | --orion-*, --kaiden-*, data-accent, data-surface, data-orion-design; theme engine palettes | Map aliases and verify every preset; semantic status colors remain distinct. Preserve all six current themes. |
| Typography | Onest Variable, IBM Plex Mono, --font-* and compact root scaling | Capture computed values, fallback and Cyrillic coverage. |
| Spacing/geometry | Tailwind utilities, YAML spec, local CSS values | Extract recurring values only; retain Dockview/graph engine geometry. |
| Surface/elevation | solid/glass mode, blur, shell background | Profile WebView2 and lower-power systems before expanding blur. |
| Focus | component-level rules and semantic colors | Define shared visible keyboard focus and test contrast. |
| Motion | Theme CSS currently declares 120/180 ms and Framer/local CSS use additional values | Treat 120/180 ms as the existing contract. Inventory usage before proposing additions; do not replace mechanically. |

@orion/ui owns controls, overlays, theme and motion utilities. The app shell owns registry, routing, window lifecycle and persistence. Modules/plugins own domain content and use public typed slots. Dockview/React Flow remain third-party engines behind existing boundaries.

## Acceptance

- One documented runtime source per semantic token; theme aliases remain traceable.
- Existing six palettes, accent, surface, density and saved preferences render consistently.
- No unknown extension slots or internal plugin imports; existing architecture checks pass.
- New token has a consumer and theme test; no unused palette expansion.
- Screenshot matrix covers shell, overlay, form, list/table, notification and Architect at relevant themes/densities.
- Owner approval is recorded: **Precision Orbit** is the single approved visual direction. Visual values must follow `03-design/DESIGN_CONTRACT.md` and `03-design/DESIGN_TOKENS.json`.

## Task 05.1 token-scope check

The original isolated harness found root-only `--orion-color-*` aliases could remain at legacy values under a scoped Precision `ThemeProvider`. The source bridge now emits the nine compatibility aliases from canonical `--kaiden-*` tokens via `themeVariables()` and `themeDocumentVariables()`; `theme.css` and the root precision selector preserve non-provider consumers. Task 05.2 Stage A reports 74 token/theme test passes across three files, package typechecks, focused app E2E, and actual browser checks confirming root Precision parity plus the nested Arctic preview aliases. Portal-specific computed styles, broader consumers, and native WebView2 acceptance remain separate checks; see [TASK_05_2_STAGE_A_REPORT.md](TASK_05_2_STAGE_A_REPORT.md).

### Resolved alias contract for PR05-01 (Agent 03.2 + Agent 05)

- `packages/ui` owns the canonical scoped palette: `--kaiden-*` values from `themeVariables()` / `themeDocumentVariables()`.
- `--orion-color-{canvas,surface,elevated,hover,text,secondary,subtle,border,border-strong}` remain compatibility aliases for existing Tailwind, shell, Dockview, and editor consumers. In a `ThemeProvider` scope, emit each alias on that same scope using the final value from its `--kaiden-*` source token (a variable reference or equal resolved channel value is valid); do not rely on an alias computed only on `:root` to follow descendant overrides.
- Keep the `html[data-orion-design="precision"]` root bridge for host screens that use the root theme path without a `ThemeProvider`. Its values must source root `--kaiden-*` values instead of duplicating palette RGB values.
- Include the aliases in the public `ThemeVariables` type and in both built-in and data-document variable resolution. Preserve the existing accent/status `--orion-*` variables and their semantic roles; this bridge does not merge status colors into the accent.
- Validate legacy fallback, the Precision provider, all six `THEME_PRESETS` including imported/custom theme documents, nested scopes, portal propagation through `useThemeScopeProps()`, and the root precision selector independently. Stage A reports unit coverage for six theme presets and browser evidence for root Precision plus nested Arctic; portal computed-style proof remains open. `ThemeId` currently enumerates only legacy/Precision and is not evidence for coverage of the six data-driven presets.
- Source wiring and focused tests are reported complete in Task 05.2 Stage A. Keep persisted preferences and root selector behavior intact. Before treating the bridge as release accepted, verify browser computed styles for the portal scope and representative consumers, then complete the separate native WebView2 gate. Visual implementation follows the approved Precision Orbit contract as its own scoped slice.
