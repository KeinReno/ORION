# Theme System

## Existing contract

The repository theme engine (`packages/ui/src/theme-engine.ts`) defines versioned palettes and the semantic color roles canvas, surface, elevated, hover, primary/secondary/subtle text, border, accent, accent foreground, focus, success, warning, danger, info, and tint. `packages/ui/src/theme.css` defines legacy aliases for these roles, the Onest/IBM Plex font stacks, spacing, radii, component aliases, and 120/180 ms motion.

Built-in palettes currently include KAIDEN Precision, Obsidian, Midnight, Emerald, Crimson, and Arctic. Their values and names are implementation evidence; changing them requires a separate product decision and visual parity work.

## Approved layering

1. **Primitive:** existing color palette values, spacing scale, type scale, radii, elevation, and motion values.
2. **Semantic:** `bg.canvas`, `bg.surface`, `bg.elevated`, `text.primary`, `text.secondary`, `text.subtle`, `border.default`, `accent.base`, `accent.hover`, `accent.foreground`, `focus.ring`, `status.*`, and `interactive.selected`.
3. **Component:** aliases only where a component has a genuinely distinct need, such as `sidebar.bg`, `tab.active`, `inspector.border`, `graph.edge`, or `notification.warning`.
4. **Context:** global user theme, optional workspace override, density/radius/effect preferences, and temporary preview. Scope variables to their root; a panel theme must not repaint the application chrome.

## Behavior

- Preview is temporary until the user applies it; cancel restores the prior effective theme.
- Density, radii, and effects remain independent preferences rather than multiplying theme variants.
- Theme names and saved theme values persist under the existing theme contract. A theme is declarative data; imported executable CSS or JavaScript is not accepted.
- Plugins inherit semantic tokens and may register typed visual contributions. They must not set global variables or import host internals.
- Preserve the emblem across every theme.
- Honor contrast, focus-visible, hover, disabled, selection, and reduced-motion requirements in every palette.

## Approved direction and theme preferences

Precision Orbit is the approved visual language and uses the current KAIDEN Precision palette and hierarchy. The six existing theme presets remain user-selectable color preferences; they do not introduce competing geometry, typography, or component behavior. Do not add/rename presets as part of this contract. Palette correctness across real module states and saved user choices remains a runtime visual check for Agent 05.
