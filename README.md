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

- **Home:** pick a present. Delivered presents go grey, and the sleigh moves toward "SHIP IT: 25 DEC".
- **Challenge:** start the timer, take the players' answer, and press **LOCK IT IN**. The reveal shows the presents earned, why, and a talking point.
- **CODE FREEZE!** appears when the timer runs out. It is for pacing only: it never changes the score, and the players can still answer.
- **Release day:** once all 12 presents are delivered, a button opens the ending screen.
- **Host panel:** press **H** to nudge the presents count (−1/+1) or reset the show. Progress is saved in the browser, so a refresh mid-show keeps your place.

## The rounds (two of each)

| Round | How it scores |
|---|---|
| Multiple choice | best answer 2, defensible 1, trap 0 |
| Emoji sleigh ride | name it within the first half of the emojis for 2, later for 1 |
| Boundary hunt | 1 per boundary value picked (picks are capped) |
| Match-up | 1 per correct pair |
| Spot the bug | critical 2, cosmetic 1, red herring 0 (picks are capped) |
| Myth or fact / hot take | myth/fact options scored like multiple choice; for the hot take, the host picks the verdict |

## Make it yours

- **Names:** edit `js/cast.js`. Content can use `{host}` and `{players}`.
- **Questions:** edit `js/content.js`. Run `npm test` afterwards: the content test checks every challenge has the right shape.

## Tests

```bash
npm test   # Node 20+, no dependencies
```

## Deploy

Static site, no build. On Netlify, connect the repo; `netlify.toml` publishes the repo root.

## License

MIT, see [LICENSE](LICENSE).
