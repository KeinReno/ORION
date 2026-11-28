# Motion Specification

## Rules

Motion communicates acknowledgement, state, spatial relationship, hierarchy or meaningful attention. Frequent actions remain immediate. CSS transform/opacity is preferred for simple local transitions where it avoids layout; Framer Motion remains for presence/interruption. Do not animate Dockview sizing or graph movement during active drag. No new motion library. Every animation has a reduced-motion behavior that preserves state, focus and progress.

## Experimental timing ranges

| Class | Requested starting range | Candidate surfaces | Guard |
|---|---:|---|---|
| Micro | 80–150 ms | hover/press, status confirmation, active marker | no action delay or repeated distraction |
| Menu/panel | 120–200 ms | sheet, menu, inspector, popover | reverse mid-flight; focus/Escape immediate |
| Major | 180–280 ms | only meaningful workspace continuity | never a fake loading wait or page choreography |

Existing 03-design/THEME_SYSTEM.md declares 120/180 ms tokens; preserve those as baseline. The ranges above are experimental starting points, not a mandate or replacement token contract. Review with owner and Agent 04, then compare on WebView2.

## Surface matrix

| Surface | Candidate | Acceptance/reduced motion |
|---|---|---|
| Side panel | Local transform/opacity; avoid resizing Dockview by animation | state and focus immediate; reduced motion removes travel |
| Inspector | Existing resize model; optional content fade after layout settles | pointer capture/selection stable; no graph movement while dragging |
| Dialog | Existing overlays + Framer presence | focus and Escape immediate; no travel for OS reduce |
| Tabs | Native Dockview response; optional marker | active state synchronous; tab drag unaffected |
| Workspace | Keep lifecycle/loading sequence until behavior spec arrives | unsaved confirmation and workspace identity unchanged |
| Notifications | Existing toast/status; small entrance only | screen reader announcement does not depend on motion |
| Background operation | Existing LiveDot, AutosaveStatus, MultiStepLoader | real state/progress; avoid unnecessary offscreen loops |
| Startup/loading | Existing LoadingScreen; measure phases first | no visual wait; static status under reduced motion |
| Graph nodes/edges | React Flow states, selection/connection feedback | no per-frame decoration during pan/zoom |
| Process execution | Existing status surfaces | distinguish running/success/error/cancel; announce state |

## Available Agent 03 component states

03-design/COMPONENT_SPECIFICATION.md and the approved Precision Orbit contract require default/hover/focus-visible/pressed/disabled/busy as applicable; color is paired with text/icon/shape for saved/loading/empty/warning/error/offline; menus support keyboard navigation, Escape and focus return; panels reflow without covering primary controls; Architect states distinguish selected/focused/invalid connections without color-only meaning. The contract describes visual acceptance targets; it does not claim those states or reflow are runtime-verified. Use `03-design/DESIGN_CONTRACT.md` as the sole direction reference.

Reverse actions should reverse from current visual state. Updating a toast/status should not replay entrance. OS reduce takes precedence over expressive preference. Remove travel, parallax and decorative loops while retaining state/feedback. LoadingScreen is used in root, workspace and detached-window routes; preserve retry/error and measure service-ready, hydration, workspace-ready and first-interactive separately.
