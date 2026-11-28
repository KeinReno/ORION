# Component State Specification — Precision Orbit

**Approved contract:** [DESIGN_CONTRACT.md](DESIGN_CONTRACT.md). This file inventories state behavior for existing shared UI components; it does not create a new API or grant permission to change module logic.

## Shared rules

- Render the state the component actually has. Never infer saved, online, enabled, selected, error-free, or permission from color alone.
- Use `@orion/ui` primitives and the runtime semantic token map. The component/module that owns the action owns its business state; the shell owns surrounding geometry.
- Preserve native semantics and keyboard behavior. For custom composites, keep one coherent keyboard model and state name.
- Where an action is busy, prevent duplicate activation only if its existing API supports busy state. Keep geometry and label stable; expose busy feedback and final success/error through text/icon as already supported.
- A state is “not applicable” when the underlying component has no such behavior. Do not add a new feature to manufacture the state.

## State matrix

| Existing family | Rest / hover | Focus / active or selected | Disabled / busy | Empty / loading / error |
|---|---|---|---|---|
| `Button`, `IconButton` | Transparent/neutral surface; hover uses existing semantic hover token. Primary action uses accent once per local group. | Visible focus ring on every theme; pressed/selected reflects actual action state, not pointer hover. | Keep label/icon and control bounds; existing pending spinner/status blocks repeat submission and reports final result. Icon-only gets accessible name. | An async button may expose pending/success/error via existing `ButtonStatus`; nearby inline error remains readable. |
| `Input`, `Textarea`, `Select`, field controls | Border/background from semantic surface roles; label remains visible. | Focus border plus visible focus ring. Invalid state associates message with field and conveys error beyond color. | `disabled` stays noninteractive and distinct from read-only; both preserve readable value. | Blank is not an error unless validation says so; busy is used only when the current caller has that state. |
| Menus, dropdowns, context menus, command surface | Closed surface is quiet; hover/focused option uses selected tone. | Correct open/expanded state; keyboard active option; Escape dismisses; focus returns to invoker per current primitive. | Unavailable command is named and disabled, not simply hidden because its color changed. | No-results text, loading and errors occupy the same context where the existing menu supports them. |
| Modal, Sheet, Popover, ConfirmDialog | Closed surfaces add no invisible focus target. | Initial focus, focus containment and return follow the current overlay primitive; destructive action is explicit. | Submit busy keeps form context and prevents duplicate action where provided. | Validation error, submission error/success and cancel are distinct and do not replace each other. |
| Shell navigation, sidebar, workspace/module tabs | Inactive text and icons remain legible; hover is a low-key tint. | Selected route has accent seam and tonal surface; `aria-current`/selected state follows the existing model. Folder uses expanded state. | Disabled/unavailable item retains reason/name when current feature exposes it. | Loading/empty/error for navigation data uses existing shell status path, not fake rows. |
| Lists, tables, selectable cards | Row divider and stable alignment carry scanning; hover is not selected state. | Selection has background/border/text distinction and semantic selection. Keyboard focus is separate from current selection. | Row action disables independently where possible; do not disable the entire row unless ownership requires it. | Existing list state may be loading, empty, filtered-empty or error. Explain a filter-empty state; provide recovery only if already available. |
| Tree / project/file navigation | Indentation/connector is structural; never a permission cue. | Expand/collapse communicates `aria-expanded`; selected entity has a separate selected state. | Unavailable node remains named and not actionable. | Empty/loading/error can render only for supported source state. |
| PanelShell, PanelHeader, inspector | Reuse canvas/surface/elevated semantic roles; reserve shadow for overlays. | Active context follows current selected entity; focus order follows visible layout. | A collapsed/resized panel remains keyboard reachable through existing controls. | Inspector distinguishes no selection, loading, and error. Do not show a blank fabricated inspector. |
| Architect diagram (architecture/workflows) | Canvas grid is subordinate; default nodes/edges use stable contrast. | Selected node and selected edge each have a visible non-color cue and relevant existing inspector. Zoom/fit/undo/redo labels are available to assistive technology. | Undo/redo controls disable only when the actual history state disallows them. Read-only/busy status follows the existing model. | Editor loader/error, empty graph, no selected object, unresolved/unbound code reference, and save/conflict failure use the real model state and explanatory text. |
| Workbench / Dockview | Inactive tab and pane edges remain discernible; splitter has a usable hit target. | Active group/tab and focus ring are distinct; file dirty state is textual/symbolic as well as chromatic. | Existing close/drag/resize actions retain keyboard and pointer parity where implemented. Preserve dirty guard. | Each panel shows its own true loading/empty/error state; do not replace unavailable content with healthy-looking placeholders. |
| Status, badges, toast, autosave | Status role not confused with accent; counter badges do not inherit meaning from hue. | Persistent alert is associated with its action/field; transient announcement uses current live-region behavior. | Pending/saved state reflects actual request; do not report optimistic success before persistence. | Success/info/warning/error/offline have distinct text/shape/icon. Persistent errors remain reachable beyond a disappearing toast. |
| Skeleton/loaders/empty panels | Reserve layout only when the caller has loading content. | Focus does not move into decorative placeholders. | Disabled rest state is not represented as a loader. | Loader exposes status and respects reduced motion; empty state explains current absence and uses only existing next action. |

## Shell and graph composition

Detailed layout ownership and approved geometry are in [DESIGN_CONTRACT.md](DESIGN_CONTRACT.md): Application Shell, Architect, Workbench, and permitted reflow. Static screenshots show the selected Precision Orbit concept; their illustrative records are not production content.

## Motion and accessibility

Use existing `MotionLevelProvider` and `useMotionSpring` for animated `@orion/ui` controls. `prefers-reduced-motion` wins and leaves the final state clear. Focus, naming, error association, keyboard path, zoom/reflow, and contrast must be checked on actual consumers; screenshots or component source alone do not establish WCAG acceptance.

## Capture states for later implementation

For each applicable captured surface, record route, build/commit, module profile, theme, density, fixture, viewport, panel width, selected/focused state, and reduced-motion preference. At minimum, the selected contract screenshots cover the five prototype surfaces at 1280×800, 1600×900 and 1920×1080. Add real application loading/empty/error and keyboard states as separate captures during Task 05; do not synthesize them into the prototype.
