# Software Testing Live: Christmas Special (game) — design

Status: draft for approval. Date: 2026-11-30. Recording: 2026-12-10.
Starting point: a copy of `~/dev/defend-the-indefensible` (single-file party game, comic-book styling, Web Audio klaxon).

## Intent and why

A game-show style web game for a recorded Christmas special of *Software Testing Live* (Ben Dowen and the Ministry of Testing). The show socialises testing and quality engineering. The game's job is to give two guests small, fun challenges so they **talk about testing topics** on camera. Winning is not the point; drama and conversation are.

## Theme: Santa's delivery team ships Christmas

Santa runs an agile team of software-engineer elves. Every gift is a **feature**, and the team must **deliver and ship it by the release date: 25 December**. The game is half sleigh delivery, half an agile team getting a Christmas release out of the door. Quality engineering is how they make it on time.

- The guests are on Santa's team, working toward the shared goal. There is **no opponent and no "vs"**.
- Language mixes the two worlds: presents delivered / features shipped, Christmas Eve code freeze, release day, the Elf Product Owner, the sleigh pipeline.

## Setting

- Ben hosts; two guests play **together, accumulating progress** toward shipping Christmas.
- The screen is shared on the recording alongside video of the host and guests. It must read well at video resolution: big type, high contrast, no tiny controls.
- **The host presses every button** on the guests' behalf. No multiplayer, no accounts, no backend.

## Goals

- 12 challenges on a home screen, shown as **Christmas presents** (numbered like the 12 days of Christmas) with trees, decorations and toys, evolving the original's comic-book look (halftone, bold outlines, pop-art).
- 6 round types, 2 challenges each (12 total).
- Each challenge has its own countdown timer.
- A shared **delivery progress meter**: Santa's progress toward shipping on 25 December.
- After each answer, the screen reveals the result **and why**, plus a "talk about" prompt for the host.
- Static site, deployed to Netlify.

## Non-goals

- Multiplayer, per-guest scores, opposing teams, leaderboards, persistence across devices.
- Authoring UI. Content is edited in a data file.
- Mobile layout.

## Anti-goals (failures even if it "works")

- Feels like a quiz with a hard pass/fail. Answers earn presents, not right/wrong.
- The timer punishing the guests. Time's up must never affect progress.
- Fiddly interactions (drag and drop, tiny targets) that make the host fumble live.
- Content that is boring or wrong about testing; each answer's "why" must be accurate and discussable.

## The six round types (2 challenges each)

1. **Multiple choice.** Options earn different numbers of presents (e.g. 2 best, 1 defensible, 0 trap).
2. **Emoji topic.** Name the testing topic from a string of emojis. Emojis reveal one at a time; naming it with fewer revealed delivers more presents.
3. **Boundaries.** Given a rule (e.g. "each child may wish for 1–10 gifts"), tap the values that are the boundary/edge cases. Each correct edge delivers individually.
4. **Match-up.** Link testing terms to their descriptions by clicking pairs. Each correct pair delivers, so partial credit is natural.
5. **Spot the bug.** A small Christmas-themed spec or UI is shown (e.g. the elves' gift-order form); click what is wrong. Critical bug = full, cosmetic = half, red herring = 0.
6. **Myth or fact / hot takes.** One challenge is true/false-style (a defensible "it depends" can earn half). The other is a hot-take variant nodding to the original game (an opinion to react to; delivery set by the host choosing among preset outcomes, since it can't be auto-marked).

## Progress: presents delivered

- Every answer or action delivers a number of presents (e.g. 2 / 1 / 0). There are no strict wrong answers.
- The meter is an **accumulator**: Santa's sleigh moving along a delivery route / release burn-up toward "SHIP IT: 25 DEC". It only ever goes forward, apart from host corrections.
- Target = the maximum presents possible across all 12 challenges.
- The host can apply a manual nudge (up/down) when reasoning earns more than the screen gave.
- Rounds may feel "a little unfair" in an amusing, friendly way, framed as delivery-team realities: a last-minute change request from the Elf Product Owner, scope creep, a sneaky decoy answer. Always comic and visible, never a hidden penalty.

## Timer

- Per challenge, not global. Adjustable duration (original had 1–10 minute −/+ buttons; builder picks sensible defaults for short challenges, likely 30–120 s).
- On expiry: a **festive "time's up"** moment (e.g. "CODE FREEZE!" with a bauble shattering and a sleigh-bell klaxon), then the guests can still answer. **No effect on progress.** Its purpose is pacing the recording.

## Flow

1. Home: 4×3 grid of numbered presents under the show banner, the delivery meter across the top. Delivered presents go dim and show a tick.
2. Click a present: challenge page with type tag, countdown, prompt, interactive area.
3. Host commits the answer: screen reveals per-option/per-item results, presents delivered, the **why**, and a "talk about" prompt.
4. "Back to the tree": meter advances, present marked delivered.
5. End state when all 12 are opened: a release-day screen. Every ending is a celebration, scaled by progress (e.g. full: "Shipped on Christmas Day!"; partial: "Shipped, with a Boxing Day hotfix"). Exact tiers and copy left to the builder.

State is kept in memory and mirrored to `localStorage` so an accidental refresh mid-recording doesn't wipe the show. Provide a host-only reset.

## Constraints

- Static site on Netlify; vanilla HTML/CSS/JS; no build step, no backend, no framework.
- Reuse from the original: comic styling, Google Fonts, Web Audio synthesised alarm (no audio files).
- Content (the 12 challenges' prompts, options, presents values, "why" text, "talk about" prompts) lives in one data file; the first draft is written by Claude, then edited by Ben.
- Must be served over HTTP (ES modules), not opened from `file://`.
- Content must be safe for work, on-theme (Santa's elf engineering team), accurate about testing practice.
- Content draws on Ben's blog (https://www.dowen.me.uk/) where it fits: exploratory and collaborative testing, "automated checks" vs automation, modelling ("zooming in and out", how to test anything in 5 steps), QE vs tester roles, "feature complete, so what?", yak shaving, testing mobile vs web, software stack layers, testing notes, Tester of The Day / community.

## Approaches considered

1. **Single `index.html`.** Closest to the original and simplest to deploy, but six engines, 12 challenges of content and styling in one 2–3k-line file is hard to edit and test.
2. **Small static site, no build (chosen).** `index.html`, `styles.css`, `content.js`, one JS module per round type, and a shared shell for timer/progress/reveal. Netlify serves as is. Content separate from code; each round type testable alone. Cost: slightly more structure, needs HTTP serving.
3. **Vite + framework.** Best component model, but adds a build step, dependencies and Netlify build config for a one-off episode. Rejected as more machinery than needed.

Ben picked 2.

## Decided by Ben

- Layout A for home: banner with a 4×3 grid of present-styled cards, decorations and toys around them.
- Six round types as above; Ben named multiple choice, emoji topic, boundaries and match-up; spot the bug and myth-or-fact/hot-takes were agreed in discussion.
- Theme: Santa and his software-engineer elves; gifts are features; shipping on 25 December.
- No opposing team: an accumulator of **presents delivered**, with the meter as Santa's delivery progress.
- Host presses all buttons.
- Answers earn half or full delivery, with a reveal showing result and why.
- Per-challenge timer; festive time's up that doesn't affect progress and still allows an answer.
- Built in one go today, ready for Ben's review straight away. No phased schedule.

## Claude's calls (check these)

- Presents scale 2 / 1 / 0 per answer as the default.
- Meter drawn as the sleigh's route / release burn-up, ending at "SHIP IT: 25 DEC".
- "CODE FREEZE!" as the time's-up wording.
- Friendly unfairness framed as change requests and scope creep.
- `localStorage` mirroring and a host reset.
- Emoji-topic scoring by progressive reveal.
- Hot-take variant delivered by host-chosen preset outcomes.
- Host-only controls (manual nudge, reset, hot-take outcome buttons) sit in a small host panel toggled with the `H` key, hidden by default so the recorded screen stays clean. Core flow works with the mouse alone.
- Output goes in a new repo copied from the original, so the original stays untouched.
- Netlify: the build stops at a static-ready repo (plus `netlify.toml` if useful). Ben connects the site and deploys.

## Left to the builder

- Exact visual design of presents, decorations, sleigh meter, time's-up animation and sounds.
- Default timer lengths per round type.
- File and module layout within the chosen approach.
- Release-day ending tiers and copy.
- The 12 challenges' content, as a first draft for Ben to edit.
- Testing approach for the round engines and progress logic.
