# Typography

## Families

| Role | Family | Use |
|---|---|---|
| Interface | `Onest Variable`, `Segoe UI Variable`, `Segoe UI`, `sans-serif` | Navigation, labels, prose, controls, headings; supports Russian and Latin |
| Technical | `IBM Plex Mono`, `Cascadia Mono`, `Consolas`, `monospace` | Paths, diffs, IDs, code, aligned numeric values |

These stacks are already present in `packages/ui/src/theme.css` and the app self-hosts Cyrillic-complete font assets. The Precision Orbit prototype loads those same local font files, then falls back to the named system family if unavailable.

## Approved scale

The current system exposes display 24 px, title 18 px, body 15 px, label 13 px, and micro 11 px at the 16 px root size. The existing compact preference changes the root to 14 px and overrides `--font-*`; use the computed variables instead of hardcoding a second scale. Keep dense metadata secondary and do not use it for critical instructions.

| Token | Size / line height | Weight | Typical use |
|---|---:|---:|---|
| `type.display` | 24 / 32 px | 600 | One primary workspace heading |
| `type.title` | 18 / 26 px | 600 | Module or dialog title |
| `type.section` | 15 / 22 px | 600 | Panel heading and object title |
| `type.body` | 15 / 22 px | 400 | Main reading text and form values |
| `type.label` | 13 / 18 px | 500 | Navigation, field labels, dense list rows |
| `type.micro` | 11 / 16 px | 400–500 | Metadata, secondary counts, keyboard hints; never critical instructions alone |
| `type.code` | 12 / 19 px | 400 | Identifiers, paths, diffs |

## Russian content rules

- Use sentence case and natural Russian wording; avoid forced uppercase except short navigation group labels.
- Give task, project, and workspace names a flexible width. Clamp only when the full value remains available by focus, selection, or an accessible name.
- Keep dates and numeric values grouped with their labels; use tabular numerals for aligned columns where the loaded font supports them.
- Avoid all-caps paragraphs, tracking on body copy, and micro text for warnings or required actions.
- Long words and paths may wrap at separators; do not cause horizontal page overflow.
