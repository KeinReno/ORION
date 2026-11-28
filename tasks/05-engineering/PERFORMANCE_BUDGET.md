# Performance Budget (Provisional)

Proposals only; baseline data and owner/agent review are required before adopting as product guarantees.

| Area | Initial guard | Evidence |
|---|---|---|
| Routine action | No animation-induced wait; compare input-to-visible latency against same-machine baseline | paired browser and WebView2 action marks |
| Main thread | No new long task attributable to routine action/transition; use the profiler's documented long-task threshold consistently | trace with culprit identified |
| Dependencies | No new dependency for UI/motion plan; report compressed bundle delta and require explicit review for any increase | production-export chunk comparison |
| Architect | No regression beyond measured run-to-run noise per fixed graph size; set a stricter threshold only after baseline and owner review | paired fixture traces |
| Memory | No monotonic growth attributable to changed mounted surfaces over the fixed 30-minute loop | repeated renderer/process samples |
| Resize | No added layout thrash or visible stalls at supported sizes | fixed resize loop and trace |
| Reduced motion | No unnecessary movement beyond immediate state update; completion remains clear | OS/app preference matrix |

Establish baseline first. Store per-metric baseline, variance, sample size and artifact link before setting a numeric target. A failed guard blocks the individual change pending trace. Increase sample size for noisy measurements. Do not promise launch, interaction, bundle or memory targets without repeated Tauri WebView2 evidence and an approved budget.
