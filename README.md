# Gobble Dash — The Great Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![make.fun · rank](https://make.fun/badge/turkey-run-game-01/mitsukikun/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard)
[![make.fun · reward](https://make.fun/badge/turkey-run-game-01/mitsukikun/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Thanksgiving is coming and the farmer wants dinner. You are the turkey — run
from the farmyard, through the barn, and out of the kitchen before the farmer
catches you or the oven does.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network, no build step, no downloads: all art is drawn in code
and all sound is synthesised with the Web Audio API.

- **SPACE / ↑ / click** — jump (fences, hay bales, hot ovens)
- **↓ / S** — duck under swinging carving knives; hold it next to a hay bale
  to hide while the farmer searches
- **P** — pause · **R** — restart · **M** — mute

Grab corn for points, clear hazards for bonuses, and watch the farmer meter:
every stumble lets him close in. Reach 1,400 m to escape the kitchen and win.
Three lives. Difficulty ramps from the farmyard to the kitchen — the farmer
gets faster, the hazards denser, and in the kitchen he corners harder.

## Structure

- `game/index.html` + `game/style.css` — page shell and styling
- `game/src/main.js` — game loop, states, collisions, scoring
- `game/src/world.js` — zones, hazard and corn generation, difficulty ramp
- `game/src/turkey.js` — the turkey's movement and physics
- `game/src/farmer.js` — the farmer's chase / search / corner AI
- `game/src/render.js` — all canvas art, HUD, title and end screens
- `game/src/input.js` — keyboard and mouse input
- `game/src/audio.js` — synthesised sound effects
- `game/src/shots.js` — screenshot states, rendered through the real loop

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to the output directory
and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
It refuses to run if `game/` or `screenshots/` is missing, or if
`screenshots/` does not hold 3 or 4 images.

MIT licensed. All art, sounds and names are original.
