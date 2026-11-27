# Gobble Dash — The Turkey's Great Escape

An original turkey escape game for the make.fun `turkey-run-game-01` bounty.
You are the turkey. Thanksgiving dinner is coming for you — run!

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network requests, no build step.

- **SPACE / ↑ / W / click** — jump (press again mid-air for a double jump)
- **↓ / S** — slide under the hanging cleavers
- **P** — pause, **M** — mute, **R** — restart after an end screen

Dodge the farmer's ovens, fences, hay bales, cleaver racks and gravy
puddles. Grab corn (+100), cranberries (+50) and golden feathers (+250).
Three hearts — every stumble lets the farmer close in. Reach the Freedom
Forest at 1,500 m to escape; get caught and it's dinner time.

## What is in here

- `game/` — the playable game (plain HTML + ES modules, Canvas 2D, all art
  drawn in code, all sounds synthesised with WebAudio)
- `main.ts` — the entry program: copies `game/` and `screenshots/` to the
  output dir and writes `dossier.json` with make.fun's `buildDossier`
- `screenshots/` — real renders of the running game
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT. See `LICENSE`.

> Built with Muse in a single session; screenshots are real renders of the running game.
