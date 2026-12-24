# Brick by Brick

### [▶ Play Brick by Brick](https://kralnugames.com/brick-by-brick/)

Free, in your browser, on phone or desktop. It works offline once it has loaded.

A cosy pixel-art tidy-up from Kralnu Games. One playroom, 60, 300 or 1,000 bricks, a buried teddy and a rocket.

Early version **v0.1.2**. HTML, CSS and JavaScript with no build step, no ads, no accounts and no tracking.

**Run it:** `python3 -m http.server 8123` in this folder, then open `http://localhost:8123`.

**Test it** (Playwright needed for the browser tests):

- `node tests/check.mjs` – versions, offline file list, and 3,000 random rooms are all solvable
- `node tests/pile.cjs http://localhost:8123/` – how easy the bricks are to see in random piles
- `node tests/play.cjs http://localhost:8123/ <screenshot folder> phone` – full playthrough (`phone`, `small`, `tall` or `desktop`; add `reduced` for reduced motion)
- `node tests/big.cjs http://localhost:8123/ <screenshot folder> 1000` – clears a whole big pile (`300` or `1000`)
- `node tests/pwa.cjs` – install, offline, update and Back button
- `node tests/update.cjs` – updates with a stale cache, no signal or a failed file, and resetting from the pause menu

Ideas, design and testing by Kris. Built with Claude, an AI by Anthropic. Produced with Muse, an AI by Meta.

## Links

- **Play:** [kralnugames.com/brick-by-brick](https://kralnugames.com/brick-by-brick/)
- **More games:** [kralnugames.com](https://kralnugames.com)
- **Feedback:** [hello@kralnugames.com](mailto:hello@kralnugames.com)
- **Support:** enjoying the game? You can support Kralnu Games on [Ko-fi](https://ko-fi.com/kralnu90)
- **Project notes:** [NOTES.md](NOTES.md)
