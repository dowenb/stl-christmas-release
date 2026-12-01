# TODO: Ben's feedback, 2026-11-30 (for 2026-12-01)

- [x] **Home screen look:** improve the visual style of the first screen.
- [x] **Host panel off-screen:** move the host panel into a pop-up window or a separate tab, so it can sit off the shared screen.
  - Static site, so the host window and the game must stay in sync without a backend (e.g. `BroadcastChannel` between two tabs on the same origin).
- [x] **Answers for the host only:** the host tab shows the answer for the current challenge, for Ben to review before the reveal.
- [x] **Answer box sizes:** keep the answer boxes a consistent size when the answers are different lengths.
- [x] **Result on delivered presents:** replace the single "delivered" stamp with one of fully, partly, or not at all successful.
- [x] **Three endings:** one end screen for each of 3 progress ranges. The best ending must not need 100%.
  - Today there are 4 tiers at 90/60/30%; change to 3 ranges, with thresholds to agree.
- [x] **2-minute timers:** set every challenge's default timer to 2 minutes.
- [x] **Pre-start countdown:** when a challenge opens, show a configurable, themed countdown (default 3 seconds), then start the challenge timer automatically.

## Open questions to settle first

- Host view: a pop-up window or a second tab? Either way, does every host control (lock-in, timer, nudge) move there, or only the answers and nudge?
- The three ending ranges: where should the thresholds be (e.g. 0–39%, 40–74%, 75%+)?
- The pre-start countdown: where should it be configured — `js/cast.js`, a new settings file, or the host view?
