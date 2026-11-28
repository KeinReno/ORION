# Concept Comparison

**Historical decision record for Task 03.1.** All concepts used the same ORION shell, content, controls, and capabilities. The owner has since selected Precision Orbit. This comparison is retained to explain the choice; it is not an implementation specification. The sole handoff source is [DESIGN_CONTRACT.md](DESIGN_CONTRACT.md).

| Concept | Palette source | Visual read | Best fit | Trade-off |
|---|---|---|---|---|
| **Precision Orbit** | Current `KAIDEN Precision` theme | Object-led compact shell, persistent selected-object inspector, graphite surfaces, warm text, gold focus/action, orbital line detail only near brand/entry contexts | Strongest continuity with KAIDEN identity; clear, compact desktop work | Dark baseline; gold needs disciplined contrast and must never become a universal status color |
| **Midnight Grid** | Existing `Midnight` theme | Grid-first technical surface, square panels, monospaced metadata, stronger pane boundaries, blue focus/accent | Architect and Workbench where spatial relationships and code context lead | Less directly connected to the documented gold/graphite identity; blue accents can merge with informational states if aliases are careless |
| **Arctic Reading** | Existing `Arctic` theme | Light neutral canvas, wider section rhythm, title-first reading, line-grid diagram, quieter surfaces | Long reading sessions, bright environments, users who prefer light UI | Thin borders and secondary text need contrast review; pale surfaces can flatten panel hierarchy |

## Owner decision

**Selected: Precision Orbit.** It extends the already documented KAIDEN Precision identity while keeping the familiar dense desktop shell. Midnight Grid and Arctic Reading were not selected. Their screenshots are historical comparison evidence, not directions to combine or implement.

## Prototype interaction

The current approved prototype in [prototypes/index.html](prototypes/index.html) displays Precision Orbit only. It switches among the Dashboard, Architect, Workbench, Settings, and Tasks surfaces; the views are static and do not call the application API or save data. The former concept switcher and current-ORION selection page are preserved only as historical 03.1 material.

## Limits of evidence

The reference-product review used official public product documentation for projects, collaboration, canvas editing, quick links, property inspection, and visualization/state options. It informs interaction principles only. No visual asset, logo, text, metric, or full screen layout was copied. Detailed source links and the keep/change/do-not-copy mapping are in [DESIGN_CONTRACT.md](DESIGN_CONTRACT.md).
