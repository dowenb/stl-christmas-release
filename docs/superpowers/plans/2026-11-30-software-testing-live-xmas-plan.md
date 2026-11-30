# Software Testing Live: The Christmas Release — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static, host-driven Christmas game-show page: 12 presents (6 round types × 2), each a timed testing challenge that delivers presents toward Santa's elf team shipping on 25 December.

**Architecture:** A static site with no build. `index.html` holds three views (home, challenge, ending), and `js/app.js` wires them together. Pure logic (scoring, state, timer) lives in small ES modules unit-tested with `node --test`. Five round renderers in `js/rounds/` cover the six round types: myth/fact and hot take reuse the choice renderer. Content lives only in `js/content.js`.

**Tech Stack:** HTML, CSS, vanilla JS ES modules, Web Audio API, Google Fonts (Bangers, Comic Neue), Node 24 built-in test runner (`node --test`), no npm dependencies.

**Spec:** `docs/superpowers/specs/2026-11-30-software-testing-live-xmas-design.md` (moved into the repo in Task 1 from `~/dev/stl-xmas-design/`).

## Global Constraints

- Repo: new directory `~/dev/stl-christmas-release`, fresh `git init`. `~/dev/defend-the-indefensible` is read-only: copy from it, never edit it.
- Personal identity, set repo-local in Task 1 before the first commit: `git config user.name "Ben Dowen"` and `git config user.email "33220797+dowenb@users.noreply.github.com"`. The global config is the work identity (`ben.d@mimica.ai`) and must not appear in this repo's history.
- Remote: `github.com/dowenb/stl-christmas-release`, created and pushed in Task 6 with Ben's go-ahead.
- No build step, no backend, no framework, no npm dependencies. `package.json` exists only for `"type": "module"` and `"test": "node --test"`.
- Served over HTTP (ES modules). Local check: `python3 -m http.server 8000` from the repo root.
- Netlify: `netlify.toml` with `publish = "."` and no build command. Ben connects the site.
- The host presses every button. Interactions are clicks only: no drag and drop. Targets are at least 48px tall, and body text is at least 22px at 1920×1080.
- No opponent and no "vs" anywhere in the copy. Progress is **presents delivered**. The meter is Santa's sleigh/release route ending at **"SHIP IT: 25 DEC"**.
- Time's up shows **"CODE FREEZE!"**, never changes presents, and the round stays answerable.
- Content: safe for work, on-theme (Santa's software-engineer elves; gifts = features; release day 25 Dec), and accurate about testing.
- `localStorage` key `stl-xmas-v1`. Every access is wrapped in try/catch, and the game works without it.
- Host panel toggled with the `H` key and hidden by default. It holds the presents nudge (−1/+1) and "Reset show".

## Review Focus

1. **Refresh mid-recording:** delivered presents stay dim and the meter is unchanged. Owned by Task 1 (`loadState`/`saveState` round-trip) and Task 6 (browser check).
2. **`localStorage` missing, throwing, or holding corrupt JSON:** the game starts fresh and doesn't crash. Owned by Task 1 (throwing storage and garbage JSON tests).
3. **A present opened twice, or "Lock it in" pressed twice:** presents are counted once and the latest result wins. Owned by Task 1 (`recordResult` replaces) and Task 4 (lock button disables after the first press).
4. **Host nudges pushing the total below 0 or above the maximum:** the meter clamps to between 0 and the maximum. Owned by Task 1 (`delivered` clamps).
5. **The timer expiring after the answer is locked, or after leaving the page:** no CODE FREEZE overlay or alarm appears on the home screen or after the reveal. Owned by Task 3 (`pause` prevents expire) and Task 4 (the app stops the timer on lock and on navigation).

---

## File Structure

```
stl-christmas-release/
  index.html              views: #home, #challenge, #ending, #freeze overlay, #host panel
  css/styles.css          comic styles ported from the original + presents/meter/rounds
  js/app.js               view switching, home grid, meter, reveal panel, host panel, ending
  js/content.js           CHALLENGES (12 items) — the only file Ben edits for questions
  js/scoring.js           pure: presents for an answer, max per challenge
  js/state.js             pure: results, nudge, clamp, persistence, meter day, ending tier
  js/timer.js             createTimer
  js/audio.js             sleighBellAlarm() (Web Audio, ported klaxon)
  js/rounds/index.js      ROUNDS: type -> renderer
  js/rounds/choice.js     choice, myth, hottake
  js/rounds/emoji.js
  js/rounds/boundaries.js
  js/rounds/match.js
  js/rounds/bug.js
  tests/scoring.test.js  tests/state.test.js  tests/content.test.js  tests/timer.test.js
  docs/superpowers/specs/…design.md   docs/superpowers/plans/…plan.md
  package.json  netlify.toml  README.md  LICENSE  .gitignore
```

## Content schema (pinned; Tasks 1, 2, 4 and 5 depend on it)

Every challenge: `{ id: 1..12, type, title, prompt, seconds, why, talkAbout }` plus type fields:

| type | extra fields | presents rule (`scoring.js`) | max |
|---|---|---|---|
| `choice`, `myth`, `hottake` | `options: [{ text, presents }]` (presents ∈ 0,1,2) | the chosen option's `presents` | highest option |
| `emoji` | `emojis: string[]` (4–6), `answer: string` | solved and revealed ≤ `ceil(n/2)` → 2; solved later → 1; gave up → 0 | 2 |
| `boundaries` | `values: number[]` (chips shown), `edges: number[]` (subset) | 1 per distinct selected value in `edges`. Selection capped at `edges.length` | `edges.length` |
| `match` | `pairs: [{ term, description }]` (4) | 1 per term linked to its own description | `pairs.length` |
| `bug` | `picks: number`, `hotspots: [{ id, label, presents, note }]` | sum of the selected hotspots' `presents`. Selection capped at `picks` | sum of the top `picks` presents |

`myth` options are exactly "Myth", "Fact", "It depends". `hottake` options are the host's on-screen verdicts (e.g. "Convinced the elves 🎁🎁"). Showing verdicts on screen instead of in the host panel is a plan call: it's better television.

---

### Task 1: Repo scaffold + scoring and state logic

**Files:**
- Create: `~/dev/stl-christmas-release/{package.json,netlify.toml,.gitignore,LICENSE}`, `js/scoring.js`, `js/state.js`, `tests/scoring.test.js`, `tests/state.test.js`
- Move: `~/dev/stl-xmas-design/*design.md` → `docs/superpowers/specs/`, `*plan.md` → `docs/superpowers/plans/`

**Interfaces:**
- Produces (`js/scoring.js`):
  - `scoreAnswer(challenge, answer) -> number`. `answer` by type: choice/myth/hottake `{ optionIndex }`; emoji `{ solved: boolean, revealed: number }`; boundaries `{ selected: number[] }`; match `{ links: Array<[termIndex, descIndex]> }` (`descIndex` is the original pair index); bug `{ selected: string[] }`.
  - `maxPresents(challenge) -> number`, `totalMax(challenges) -> number`.
- Produces (`js/state.js`):
  - `createState() -> { results: {}, nudge: 0 }`
  - `recordResult(state, id, presents) -> state`, a new object that replaces any earlier result for `id`.
  - `isDelivered(state, id) -> boolean`
  - `applyNudge(state, delta) -> state`
  - `delivered(state, max) -> number`, the sum of results plus nudge, clamped to between 0 and `max`.
  - `routeDay(deliveredCount, max) -> 1..25`, calculated as `1 + Math.round(24 * deliveredCount / max)`.
  - `endingFor(deliveredCount, max) -> { title, line }`. Tiers by fraction: ≥0.9 "Shipped on Christmas Day!"; ≥0.6 "Shipped, with a Boxing Day hotfix"; ≥0.3 "Shipped to most of the world (beta)"; else "Shipped anyway. It's Christmas!". Each tier gets one jolly `line` of the builder's choice.
  - `loadState(storage) -> state` and `saveState(storage, state) -> void`, using key `stl-xmas-v1`. Both use try/catch. `loadState` returns `createState()` when storage is null, throws, or holds bad JSON.

- [ ] **Step 1:** Create the repo directory, copy `LICENSE` and `.gitignore` from the original, run `git init`, set the repo-local personal `user.name`/`user.email` (Global Constraints), and add `package.json` (`{"name":"stl-christmas-release","private":true,"type":"module","scripts":{"test":"node --test"}}`), `netlify.toml` (`[build]\n  publish = "."`), and the moved spec and plan.
- [ ] **Step 2: Write the failing tests** in `tests/scoring.test.js`, with one inline fixture per type:
  - choice option `{presents:1}` → 1
  - emoji with 4 emojis: `{solved:true,revealed:2}` → 2, `{solved:true,revealed:3}` → 1, `{solved:false,revealed:4}` → 0
  - boundaries with edges `[0,1,10,11]`: selected `[1,10,5]` → 2; duplicate `[1,1]` → 1
  - match: links `[[0,0],[1,2],[2,1],[3,3]]` → 2
  - bug with hotspots presents 2/1/0 and `picks:2`: selected `['a','b']` → 3; `maxPresents` → 3
  - `totalMax` sums correctly

  Write `tests/state.test.js` with:
  - `recordResult` twice for the same id counts once
  - `delivered` clamps at 0 and at `max` after nudges
  - `routeDay(0,24)` = 1 and `routeDay(24,24)` = 25
  - the `endingFor` tier boundaries at 0.9, 0.6 and 0.3
  - a `loadState`/`saveState` round-trip through a `Map`-backed fake storage `{getItem,setItem}`
  - `loadState` on storage whose `getItem` throws → fresh state
  - `loadState` on `'{garbage'` → fresh state
  - `loadState(null)` → fresh state
- [ ] **Step 3:** Run `npm test`. Expected: FAIL (modules missing).
- [ ] **Step 4:** Implement `js/scoring.js` and `js/state.js` to the interfaces above.
- [ ] **Step 5:** Run `npm test`. Expected: all pass.
- [ ] **Step 6:** Commit with the message `feat: scaffold repo with scoring and state logic`.

### Task 2: The 12 challenges

**Files:**
- Create: `js/content.js` (`export const CHALLENGES = [...]`), `tests/content.test.js`

**Interfaces:**
- Consumes: the schema above, plus `maxPresents` from Task 1.
- Produces: `CHALLENGES`, which is consumed by `app.js`.

Topics are pinned so the content is decided. Draw on Ben's blog themes and Santa's-elf-team framing:

| id | type | topic |
|---|---|---|
| 1 | choice | The elves' gift-order form accepts quantity 0: best first move (boundaries, risk) |
| 2 | emoji | Exploratory testing (🧭🗺️🔦🧝) |
| 3 | boundaries | "Each child may wish for 1–10 gifts": edges 0, 1, 10, 11 |
| 4 | match | Unit / integration / end-to-end / exploratory testing ↔ descriptions |
| 5 | bug | Sleigh route planner UI: e.g. 30 Feb delivery date (critical), "Rudolf" typo (cosmetic), price in £ (herring); `picks: 2` |
| 6 | myth | "Automated tests mean we don't need testers": "It depends" leaning to Myth (automated *checks* vs testing) |
| 7 | choice | Feature works on Santa's laptop, release is 25 Dec. Is it "done"? ("That shiny new feature works, so what?") |
| 8 | emoji | Yak shaving (🐃✂️⏰😩) |
| 9 | boundaries | "Sleigh load limit: 0.5–500 kg" (non-integer edges, e.g. 0.4, 0.5, 500, 500.1) |
| 10 | match | Testing terms: regression / smoke / flaky test / test oracle ↔ descriptions |
| 11 | bug | Mobile gift-tracker app vs web, e.g. layout breaks on small screen (critical), offline crash (critical), emoji font (cosmetic), dark mode on (herring); `picks: 2` |
| 12 | hottake | "Testing on Christmas Eve, in production, is the only real testing", with three host verdicts worth 2 / 1 / 0 |

Every challenge has an accurate `why` (2–3 sentences) and a `talkAbout` prompt (one question to the guests). `seconds` defaults: choice 60, myth 45, hottake 90, emoji 60, boundaries 90, match 90, bug 90.

- [ ] **Step 1: Write the failing test** `tests/content.test.js`, asserting:
  - there are 12 items with ids exactly 1..12
  - type counts are choice 2, emoji 2, boundaries 2, match 2, bug 2, and myth 1 plus hottake 1
  - every item has non-empty `title`, `prompt`, `why` and `talkAbout`, and `seconds` > 0
  - option presents ∈ {0,1,2}, and each choice/myth/hottake has at least one option worth 2
  - myth option texts are exactly `["Myth","Fact","It depends"]`
  - each emoji item has 4–6 emojis
  - each boundaries item has `edges ⊆ values`, and `values` has more entries than `edges`
  - each match item has 4 pairs
  - each bug item has `picks < hotspots.length`, at least one hotspot worth 0, and unique hotspot ids
  - `maxPresents(c) > 0` for every item
- [ ] **Step 2:** Run `npm test`. Expected: FAIL (`content.js` missing).
- [ ] **Step 3:** Write `js/content.js` to the table above.
- [ ] **Step 4:** Run `npm test`. Expected: all pass.
- [ ] **Step 5:** Commit with the message `feat: draft the 12 Christmas QE challenges`.

### Task 3: Timer and alarm

**Files:**
- Create: `js/timer.js`, `js/audio.js`, `tests/timer.test.js`

**Interfaces:**
- Produces:
  - `createTimer({ seconds, onTick(remaining), onExpire() }) -> { start(), pause(), reset(seconds?), add(deltaSeconds), remaining(), running() }`. It ticks once a second, calls `onExpire` exactly once when it reaches 0, and then stops. `add` never takes the remaining time below 0.
  - `sleighBellAlarm() -> void`. This ports `klaxon()` from `defend-the-indefensible/index.html:517` with a festive bell timbre, and is a no-op if `AudioContext` is unavailable.

- [ ] **Step 1: Write the failing tests** in `tests/timer.test.js`. Use `mock.timers.enable({ apis: ['setInterval'] })` from `node:test`, and check that:
  - a 3 s timer ticks 2, 1, 0 and calls `onExpire` exactly once
  - `pause()` at 2 s, then advancing 10 s, means no expiry
  - `add(15)` extends the remaining time, and `add(-999)` leaves 0
  - `reset(30)` stops the timer and sets `remaining()` to 30
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement `js/timer.js` and `js/audio.js`.
- [ ] **Step 4:** Run `npm test`. Expected: all pass.
- [ ] **Step 5:** Commit with the message `feat: per-challenge timer and sleigh-bell alarm`.

### Task 4: App shell, home, meter, reveal, ending, host panel, and the choice round

**Files:**
- Create: `index.html`, `css/styles.css`, `js/app.js`, `js/rounds/index.js`, `js/rounds/choice.js`

**Interfaces:**
- Consumes: `CHALLENGES`, the scoring/state functions (Task 1), `createTimer` and `sleighBellAlarm` (Task 3).
- Produces the round renderer contract that Task 5 implements:
  - `render(el, challenge, onLocked)`. The renderer draws its play area and its own "Lock it in" button into `el`. On lock, it disables further input, marks its own items (green = 2, amber = 1, red/dim = 0, with presents badges), and calls `onLocked(answer)` once with the `answer` shape from Task 1.
  - `ROUNDS = { choice, myth: choice, hottake: choice, emoji, boundaries, match, bug }`. Task 4 ships only `choice`, and Task 5 fills in the rest.

Behaviour:
- **Home** is layout A: the banner "SOFTWARE TESTING LIVE: THE CHRISTMAS RELEASE", the meter, and a 4×3 grid of comic present cards numbered 1–12 with titles. Delivered presents are dim and show ✔. Decorations (⭐❄️🧸🚂🎄) sit around the grid.
- **Meter:** a sleigh 🛷 moves along a route from "1 DEC" to "SHIP IT: 25 DEC". The label reads `N of MAX presents delivered`, with `routeDay` shown under the sleigh.
- **Challenge view:** type tag, title, prompt, round area, and a timer with start/pause/reset/±15 s.
  - The timer is created from `challenge.seconds`.
  - When it expires, the CODE FREEZE overlay appears (ported starburst plus `sleighBellAlarm()`). It is dismissed with a click and has no effect on presents.
  - The app stops the timer on lock and on leaving the view.
- **Reveal:** on `onLocked`, the app runs `scoreAnswer` → `recordResult` → `saveState` and shows the reveal panel: "🎁 ×N delivered!", `why`, and "Talk about: …". The "Back to the tree ▶" button returns home with the meter updated.
- **Reopening a delivered present** shows the round fresh. Locking again replaces the earlier result.
- **Ending:** once all 12 are delivered, a "Release day" button appears on home. It shows the `endingFor` title and line, the final count, and a confetti or snow burst.
- **Host panel:** the `H` key toggles a small fixed panel with presents −1/+1 (`applyNudge` → `saveState` → re-render the meter) and "Reset show" (`confirm()`, then `createState()` and save). It is hidden by default.

- [ ] **Step 1:** Port the comic base styles (fonts, halftone, outlines, the `pop` and `popIn` keyframes, and the boom starburst including `starPoints`/`fitBoomText`) from the original into `css/styles.css` and `app.js`. Then build the views above with the choice renderer.
- [ ] **Step 2:** Run `npm test`. Expected: all pass (no regressions).
- [ ] **Step 3: Manual check.** Run `python3 -m http.server 8000` and open http://localhost:8000. Then:
  1. Open present 1, pick an option and lock it. The reveal shows its presents, `why` and talk-about.
  2. Press lock a second time. Nothing happens.
  3. Go back. Present 1 is dim and the meter has moved.
  4. Reload. The state is kept.
  5. Set the timer to 0 with −15 s and start it. CODE FREEZE appears. Dismiss it, and you can still lock.
  6. Start a timer and go home before it expires. No overlay appears.
  7. Press `H`, nudge −1 past 0. It clamps.
  8. Reset. All presents return.
- [ ] **Step 4:** Commit with the message `feat: home, meter, challenge shell, reveal, ending and host panel`.

### Task 5: Emoji, boundaries, match and bug rounds

**Files:**
- Create: `js/rounds/emoji.js`, `js/rounds/boundaries.js`, `js/rounds/match.js`, `js/rounds/bug.js`
- Modify: `js/rounds/index.js` (register them), `css/styles.css`

**Interfaces:**
- Consumes: the renderer contract from Task 4 and the answer shapes from Task 1.

Behaviour (all clicks):
- **emoji:** the first emoji is shown and the rest are hidden as 🎁. The buttons are "Reveal next", "They got it! 🎉" (locks `{solved:true, revealed}`) and "Show answer" (locks `{solved:false, revealed}`). The answer appears on lock.
- **boundaries:** `values` are shown as chips in shuffled order. Taps toggle selection, capped at `edges.length` with an "N picks left" counter. On lock, edges are revealed, including any that weren't picked.
- **match:** terms sit on the left and shuffled descriptions on the right. Click a term, then a description, to link them; both show the same number badge, and clicking a linked item unlinks it. On lock, correct links turn green and the right pairings are shown.
- **bug:** `hotspots` are rendered as rows of a mock elf-app card. Taps toggle selection, capped at `picks`. On lock, each hotspot shows its `note` and presents.

- [ ] **Step 1:** Implement the four renderers and register them.
- [ ] **Step 2:** Run `npm test`. Expected: all pass.
- [ ] **Step 3: Manual check** at http://localhost:8000. Play presents 2, 3, 4, 5, 8, 9, 10 and 11, once with a strong answer and once with a weak or partial one. Check that:
  - the presents in the reveal match the rule table
  - the selection caps hold
  - the reveal shows the correct answers
- [ ] **Step 4:** Commit with the message `feat: emoji, boundaries, match and spot-the-bug rounds`.

### Task 6: End-to-end check and README

**Files:**
- Modify: `README.md` (rewrite for this game: how to run locally, how to edit `js/content.js`, keys `H`, Netlify deploy notes)

- [ ] **Step 1:** Use Playwright at 1920×1080 against http://localhost:8000 to play all 12 presents. Take screenshots of the home screen, one reveal for each round type, CODE FREEZE, and the ending. Reload mid-run and confirm the state is kept. Check that the console has no errors.
- [ ] **Step 2:** Run `npm test`. Expected: all pass.
- [ ] **Step 3:** Write the README.
- [ ] **Step 4:** Commit with the message `docs: README for the Christmas Release game`.
- [ ] **Step 5:** Run `git log --format='%an <%ae>' | sort -u`. Expected: only `Ben Dowen <33220797+dowenb@users.noreply.github.com>`.
- [ ] **Step 6 (needs Ben's go-ahead):** Publish to the personal account, then switch back to the work account:
  ```bash
  gh auth switch -u dowenb
  gh repo create dowenb/stl-christmas-release --<public|private> --source . --push
  gh auth switch -u dowenb-mimica
  ```
  Expected: `gh repo view dowenb/stl-christmas-release` shows the repo, and `gh auth status` shows `dowenb-mimica` active again.
