# Software Testing Live: The Christmas Release

A game-show web game for the Christmas special of *Software Testing Live*. Santa runs an agile team of software-engineer elves. Every gift is a feature, and the team must ship by **25 December**. Two players work together through 12 testing challenges, wrapped as presents, to fill Santa's delivery meter.

There are no wrong answers, just more or fewer presents delivered. After each answer, the screen explains why and gives the host a "talk about" prompt.

## Run it

It uses ES modules, so serve it over HTTP. Opening the file directly won't work.

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

After editing a file, hard-reload (Cmd+Shift+R): browsers can cache the JS modules from a local server.

Best shown full screen at 1920×1080. The host clicks everything on the players' behalf.

## Playing

- **Start:** a fresh show opens on a title screen. Press **START THE SPRINT!** and Santa and two elves sweep a wall of snow across to the tree. A refresh mid-show skips straight to the tree; a reset from the host window returns to the start screen.
- **Home:** pick a present. Played presents go grey with a stamp: delivered, partly delivered or not delivered. The sleigh moves toward "SHIP IT: 25 DEC".
- **Challenge:** a 3-2-1 countdown plays, then the 2-minute timer starts by itself. Take the players' answer and press **LOCK IT IN**. The reveal shows the presents earned, why, and a talking point.
- **CODE FREEZE!** appears when the timer runs out. It is for pacing only: it never changes the score, and the players can still answer.
- **Release day:** once all 12 presents are played, a button opens the ending screen. There are three endings: under 40%, 40–74%, and 75% or more.
- **Host window:** press **H** on the game screen to open `host.html` in its own window. Drag it to your own screen: it shows the current answer before the reveal, and has the timer controls, the presents nudge (−1/+1) and reset. Both windows must be in the same browser, on the same site. Progress is saved in the browser, so a refresh mid-show keeps your place.

## The rounds

| Round | How it scores |
|---|---|
| Multiple choice | best answer 2, defensible 1, trap 0 |
| Emoji sleigh ride | named on emoji 1 or 2 for 4, then one less per reveal (min 1) |
| Boundary hunt | 1 per boundary value picked (picks are capped) |
| Match-up (three of these) | 1 per correct pair |
| Spot the bug (one of these) | critical 2, cosmetic 1, red herring 0 (picks are capped) |
| Myth or fact / hot take | myth/fact options scored like multiple choice; for the hot take, the host picks the verdict |

## Make it yours

- **Names:** the defaults are *Host*, *Player 1* and *Player 2*, set in `DEFAULT_CAST` in `js/cast.js`. Edit them there to change what a fresh browser shows. To change them for one show without editing code, open the host window (press **H**), fill in **Names** and press **Save names**. The game screen updates straight away. Saved names stay in that browser until you change them: **Reset show** keeps them. Clear both fields and save to go back to the defaults. Content can use `{host}` and `{players}`.
- **Countdown:** `COUNTDOWN_SECONDS` in `js/cast.js` (default 3).
- **Questions:** edit `js/content.js`. Run `npm test` afterwards: the content test checks every challenge has the right shape.

## Tests

```bash
npm test   # Node 20+, no dependencies
```

## Deploy

Static site, no build. On Netlify, connect the repo; `netlify.toml` publishes the repo root.

## License

MIT, see [LICENSE](LICENSE).
