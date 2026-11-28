# ORION Design System — Precision Orbit

**Статус: `DESIGN_CONTRACT_APPROVED` · утверждённое владельцем направление.** См. единственный handoff-контракт в [DESIGN_CONTRACT.md](DESIGN_CONTRACT.md).

## Visual theme

Design ORION as a focused personal software environment: a persistent, recognizable shell around useful modules, objects, and workspaces. Preserve the KAIDEN emblem, always-visible enabled module icons, the workspace switcher, open-work tabs, and contextual inspectors. Precision Orbit is the sole approved direction and continues the existing KAIDEN Precision identity. Other built-in theme presets remain user preferences within this visual language, not alternative design contracts.

## Color

Use semantic roles rather than palette names in components. The repository already defines KAIDEN Precision, Obsidian, Midnight, Emerald, Crimson, and Arctic palettes. Precision Orbit uses the current Precision values; the other existing presets remain available through existing settings without changing this design contract. Preserve separate foregrounds for accent fills, text on accent, focus, and status. Never make gold the universal state color. Give state an icon, label, or shape as well as color.

## Typography

Use `Onest Variable` with the same self-hosted, Cyrillic-complete assets as the app and its platform sans-serif fallback for interface text. Use `IBM Plex Mono` for paths, identifiers, diffs, and aligned numeric data. Keep labels concise, use sentence case, and allow long Russian names to wrap or truncate with a reachable full value. The scale and content rules are specified in [TYPOGRAPHY.md](TYPOGRAPHY.md).

## Spacing

Use the existing 4 px base scale: 2, 4, 8, 12, 16, 20, 24, 32, and 48 px. Default controls to compact product density, while keeping comfortable density available as a separate preference. Reserve larger gaps for section boundaries and task changes; do not add a card around every group.

## Layout

Keep navigation and open work stable while allowing the main workspace to show a module, split panes, tabs, or a focused object. The shell owns layout; modules contribute through registered UI slots. Preserve keyboard order when panels collapse. At narrow widths, collapse the project rail and contextual inspector before hiding primary module navigation. Detailed responsive rules appear in [DESIGN_CONTRACT.md](DESIGN_CONTRACT.md).

## Components

Build component aliases on top of shared semantic tokens. Use clear hierarchy, restrained borders, and surface changes to distinguish regions. Buttons, inputs, lists, tabs, tables, trees, inspectors, diagrams, notifications, dialogs, and workspace chrome each have explicit states and behaviors in [COMPONENT_SPECIFICATION.md](COMPONENT_SPECIFICATION.md). No plugin may set global application colors or introduce an independent theme.

## Motion

Use motion only for existing state feedback or panel transitions. CSS duration tokens remain 120/180 ms; animated `@orion/ui` controls use its existing `MotionLevelProvider`/`useMotionSpring` contract. Prefer opacity and transform; avoid ambient loops, animated graph decoration, and motion that delays input. OS `prefers-reduced-motion` resolves to off while retaining a clear final state.

## Voice

Use direct, calm Russian product language. Name the object and the action: “Сохранить тему”, “Изменить статус”, “Открыть рабочую копию”. State errors with the affected action and a recovery step. Keep technical identifiers in monospace only where users need to inspect or copy them.

## Anti-patterns

- No generic SaaS dashboard made from repeated metric cards.
- No neon cyberpunk palette, pervasive gradients, glass blur on dense content, or decorative glow.
- No nested-card stacks, oversized headings, pill-shaped everything, or gratuitous rounded corners.
- No invented counts, status summaries, or capability claims in product views.
- No status conveyed by color alone; pair color with text, icon, or shape.
- No hidden enabled module icons, workspace ownership implied by color, or plugin-specific visual language.
- No copying a reference product’s logo, exact layout, copy, or proprietary visual signature.
