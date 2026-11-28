# Isolated Technical PoCs

Five PoCs are compiled and assembled in `harness/`, outside product app and package sources. The harness uses the installed, lockfile-resolved Next/React stack and the actual `@orion/ui`, Dockview, React Flow, Framer Motion and theme CSS. `harness/node_modules` is a junction to `apps/web/node_modules`; no dependencies or manifest lock changes were made. Its Next production build passed.

| PoC | Source | Reused implementation |
|---|---|---|
| Tokens | `tokens-poc.tsx` | ThemeProvider, KAIDEN CSS contract and existing Tailwind aliases |
| Shell | `shell-poc.tsx` | Current host regions and layout shell composition boundary |
| Controls | `components-poc.tsx` | `Button` and `Input` from `@orion/ui` |
| Graph | `graph-poc.tsx` | `@xyflow/react` 12 with deterministic node/edge fixtures and viewport virtualization |
| Motion | `motion-poc.tsx` | Framer Motion plus `@orion/ui` MotionLevelProvider contract |

Run locally from this directory with the repository's already installed dependencies:

```powershell
..\..\..\..\apps\web\node_modules\.bin\next.cmd build
..\..\..\..\apps\web\node_modules\.bin\next.cmd start -p 3199
node measure.cjs
```

`measure.cjs` requires the checked-in root `@playwright/test` package and the existing Chromium installation. Evidence files are in `artifacts/`. These metrics are harness-only; see `../PERFORMANCE_BASELINE.md` for limitations.

Compile/runtime results and integration issues are in `../VALIDATION_REPORT.md`. No sketch is a proposed final screen, and no visual concept was applied to the app.
