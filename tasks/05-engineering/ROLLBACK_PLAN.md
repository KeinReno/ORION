# Rollback Plan

Keep future implementation items separate and revert only the failed owner scope. Preserve user data, preferences, persisted Dockview/sidebar layout and unrelated working-tree changes.

| Area | Failure signal | Rollback |
|---|---|---|
| Tokens | theme drift or missing variable | restore prior aliases/names; leave preferences intact |
| Primitive | keyboard/visual regression or consumer errors | restore that primitive family only |
| Overlay/motion | focus/Escape/announcement/reduced-motion failure | revert transition/preset; retain independently passing semantic fix |
| Shell extraction | layout, shortcut, draft guard or multi-window failure | restore old composition; preserve stored layout |
| Architect optimization | fixture mismatch, autosave/history loss or p95 regression | revert only renderer optimization; preserve diagram data |
| Loading | blank wait, delay, lost retry/error | immediately restore previous loading sequence |
| Shared tokens | default-full/plugin visual mismatch | revert consumer mapping; do not disable plugin or delete data |

Recovery: record failing SHA/environment/symptom/trace; classify UI vs native/backend vs persistence; revert smallest commit/disable existing reversible flag; recheck startup, target flow and persisted layouts with same fixture/profile; add regression coverage before retry.

This task changes no API/schema/IPC/Rust/Tauri capability or user data. UI rollback does not authorize rolling back backend migrations. Never clean unrelated or generated untracked files.
