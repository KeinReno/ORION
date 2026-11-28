# Live module inventory — Task 01.2

This inventory separates native Tauri observation from Chromium E2E evidence. “Verified” means a real screen or route was observed at the pinned baseline; an E2E spec name does not mean every state of that module was exhausted.

| Area | Evidence in this audit | Status / limit |
|---|---|---|
| Application Shell / workspace | Native app opened; separate test workspace shown in sidebar, tabs and module groups; dashboard greeting identified the synthetic user | Native verified; `screenshots/01-2-tauri-dashboard.png` |
| Dashboard / analytics | Native dashboard and analytics cards rendered; Agent04 dashboard-analytics-links E2E | Verified selected states; not every analytics drill-down |
| Architect authored diagrams | Native graph editor, two nodes, inspector, minimap, canvas controls and saved indicator; synthetic graph persisted; API two-client CAS checked | Verified; see concurrency report |
| Architect repository map/layout | Source confirms separate map/layout APIs and repository requirement | Runtime repository connection/layout concurrency not exercised; **UNVERIFIED** |
| Settings / appearance | Native Settings > Appearance rendered, showing density, menu position, nav state, tab policy, animation and sound preferences | Native verified; settings were not mutated |
| Tasks, calendar, documents, notes | Agent04 E2E specs `tasks-screens`, `calendar-screens`, `documents-screens`, `notes-screens` passed in the 19-case batch | Browser selected states; not native-specific parity |
| Projects / task context / planning notes | Agent04 `planning-project-notes` and `task-object-context` evidence | Selected context/link flows exercised; browser-only |
| Goals | Agent04 `goals-atlas` E2E evidence | Selected flow; not a complete domain audit |
| Lists / contacts / pet care | Agent04 `lists`, `lists-inventory`, `contacts`, `pet-care` E2E evidence | Selected CRUD/screen paths; not a full domain audit |
| Agent presence / resources | Agent04 `agent-presence`, `resources-panel` E2E files | Selected local UI paths; external agent/provider connectivity not exercised |
| Themes, view restoration, shell surfaces, assistant chat, plugins | Agent04 `theme-foundation`, `view-state-restore`, `surfaces`, `assistant-chat`, `plugins-ext` evidence | Selected paths; external AI requests use a test-local fake endpoint where configured |
| Workbench | Shell context and agent-related panels are visible through module navigation; Task04 evidence covers agent presence/resources | Full Workbench lifecycle and external integration are **UNVERIFIED** in this native run |
| Other registered modules | No claim of exhaustive screen enumeration | **UNVERIFIED**; consult the current module registry before scoped changes |

Agent04 logs record 49/49 overall. In the isolated audit worktree the selected run produced 48/49, and the focused precision-shell rerun encountered an explicit offline page state. Do not merge these observations into a single clean 49/49 claim. See `EVIDENCE_MANIFEST_01_2.json` for paths.
