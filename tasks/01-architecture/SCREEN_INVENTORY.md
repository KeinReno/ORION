# Screen inventory — Task 01.2

Screenshots in `screenshots/` were captured from the running Windows Tauri window `ORION Rust` through Windows UI Automation. They are native desktop captures, not Playwright browser screenshots.

| Screen | Native evidence | Observed state |
|---|---|---|
| Dashboard / shell | `screenshots/01-2-tauri-dashboard.png` | Signed-in synthetic user, workspace rail, module groups, analytics and inbox entry |
| Architect | `screenshots/01-2-tauri-architect.png` | Authored diagram, two nodes, inspector, React Flow canvas/minimap and saved indicator |
| Settings / Appearance | `screenshots/01-2-tauri-settings-appearance.png` | Density/menu/nav/tab/animation/sound preferences, unchanged |
| Startup / workspace restoration | `screenshots/01-2-tauri-dashboard-after-restart.png` | Relaunched app restored synthetic account and workspace chooser from the same isolated profile |

## Existing browser baseline (not native captures)

Agent04's Playwright files under `../04-ux/test-results/` include `dashboard-desktop-1440.png`, `dashboard-phone-390.png`, `dashboard-phone-320.png`, `architect-workflow-1440.png`, `command-palette-open-390.png`, keyboard-focus and accessibility screenshots. Use these as browser visual/behavior references only. The browser suite is the evidence source for selected modules in `LIVE_MODULE_INVENTORY_01_2.md`.

## Coverage boundary

Four native PNGs cover three surface types (Dashboard, Architect, Settings Appearance) plus the post-restart workspace chooser. Settings Profile was observed through UIA but not captured separately; no claim is made that every registered module, Workbench state, detached window, or native service-failure state has its own screenshot. Those screens remain **UNVERIFIED**. Do not use Agent03 static concept captures as current-runtime evidence.
