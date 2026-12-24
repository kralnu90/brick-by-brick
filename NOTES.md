# NOTES: handover

**Status:** v0.1.2, live at kralnugames.com/brick-by-brick/ and listed on the hub (games room, homepage tile and news) since 24 Dec 2026. `noindex` is gone, so search engines can find it. Muse playtested v0.1.0. Kris has played v0.1.1 and cleared a 1,000 pile (see Playtests).

v0.1.2 is a Kralnu Standard pass: safer updates, a reset fix and page tags. Nothing about how the game plays changed; the agreed next update below is still to do.

## Who worked on it
- Kris: ideas, design, testing
- Claude (Anthropic): code, pixel art, font, music and sounds
- Muse (Meta): producer, design brief
- Gemini: not used, so not credited

No third-party assets. The logo in Credits is Kralnu's own, from kralnugames.com.

## Playtests
**Kris, v0.1.1, 1,000-brick pile, Pixel 10**
- Took 15 to 20 minutes, about a brick a second.
- Stayed fun: "tickles a nice spot in my brain". The sounds kept Kris going, "quite therapeutic".
- A bit easy, on autopilot.
- Finding teddy was "a little underwhelming but sweet".

## Next update (agreed by Kris and Muse, not started)
Queue: File by File is built first. After it reports back, Brick by Brick gets one update that merges these ideas with Muse's Thinky Mountain brief.

Big and Ridiculous piles only:
- The rule changes every few layers, and the colour-and-shape pairs swap as you go.
- More shapes.
- Tubs shuffle at phase changes: gentle, animated, never mid-layer.

Teddy and the ending:
- Signs of life on the way down, and a burst-out rescue.
- Gold rocket for clearing 1,000, and the brick count on the end screen.

Locked: the 60-brick Cosy room is untouched. No timer, no fail state.

Not yet: a 2,000 pile. Checking its speed is fine, but don't ship it until the changes above have landed and Kris still wants bigger.

## How it works
- `js/art.js` bricks, teddy, tubs, icons and logo, all drawn in code. `js/room.js` room, rocket and sky.
- `js/game.js` pile, sorting, teddy, rocket, launch. `js/main.js` menus, settings, saving, updates.
- `js/font.js` home-made pixel font. After changing it run `tools/build_font.py`.
- `tools/build_icons.cjs` redraws the app icons from the game art.
- Pile sizes: 60 (24/20/16, the designed room), 300 (120/96/84) and 1,000 (388/336/276). The big two were Kris's request on 24 Dec 2026, on top of Muse's v0.1.1 fix-list. `LAYERS` in `game.js` sets them.
- Bricks sit in layers. One is awake (bright, pickable) if it belongs to the current rule and is in the top layer left, or is at least 75% uncovered. The rest sleep: grey, flat, eyes shut. The bottom layer only ever contains red long, blue square, yellow slope and green wheel, so no brick is impossible.
- Two gaps in the bottom layer (`HUG` in `game.js`) sit over teddy's ear and paw, and two bricks in the layer above (`PEEKS`) cover them, so both appear before the end.
- Each colour has its own picture (heart, drop, sun, leaf) on both bricks and tubs.
- Updates (`runUpdate` in `main.js`): the new version downloads in full before anything is switched, and the old offline copy is never deleted first. Any failure leaves the game as it was and offers Try again.
- Saves: `brickbybrick.save` and `brickbybrick.settings` in localStorage. A room is rebuilt from its seed plus the list of sorted bricks.

- Before/after slider: 0 is Before (buried), 100 is After (clean). In between it shows the room part-tidied.
- The bunting is a reward at 80%. There was a toy train in v0.1.0; it was removed because it looked like stray bricks.

## Releasing
1. Change the version in `js/version.js`, `version.json` and `sw.js` together, and add a What's New line.
2. If you add a file, add it to `FILES` in `sw.js`.
3. Run the tests in the README.
4. On the hub (`kralnu90.github.io`): post to `news.json` and change the version on the card in `play/index.html`.

## Known limits
- Not yet tried on an iPhone.
- iPhone browsers don't support vibration; Settings says so.
- Phones held sideways work but bricks get small. The installed app locks to portrait.
- On phones 320px wide the pixels are slightly uneven, to keep bricks big enough to tap.
- Neighbouring bricks can overlap; in 100 test piles the most hidden brick still showed 59% of itself.
