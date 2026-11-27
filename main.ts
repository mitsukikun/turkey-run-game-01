// Gobble Dash hand-in (Node 22, standard library only). It copies this
// repository's game/ and screenshots/ into the output directory and writes
// /output/dossier.json with the vendored make.fun library, exactly the
// summary the judge reads.
//
// The grader runs this twice and both runs must write identical bytes, so
// nothing here depends on the clock, randomness or the environment beyond
// the output path itself: MAKEFUN_OUTPUT_DIR stands in for /output outside
// the grader, and the program writes ONLY to that absolute path, never to
// a relative output/ directory.
//
// Pre-flight guard: the hand-in refuses to write a half-finished entry. A
// missing game/ or screenshots/ directory, or a screenshots/ folder holding
// anything other than 3 or 4 images, fails loudly instead of silently
// handing in a broken dossier (a missing screenshots/ folder once made a
// grader run exit 1 — this guard exists so that can never happen quietly).

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message) {
  throw new Error(`gobble-dash hand-in refused: ${message}`);
}

const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

if (!existsSync(gameDir) || !statSync(gameDir).isDirectory()) fail('game/ is missing from the repository');
if (!existsSync(join(gameDir, 'index.html'))) fail('game/index.html is missing');
if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) fail('screenshots/ is missing from the repository');

const shots = readdirSync(shotsDir)
  .filter((name) => !name.startsWith('.'))
  .filter((name) => statSync(join(shotsDir, name)).isFile());
const imageShots = shots.filter((name) => /\.(png|jpe?g)$/i.test(name));
if (imageShots.length < 3 || imageShots.length > 4) {
  fail(`screenshots/ must hold 3 or 4 images, found ${imageShots.length} (${shots.join(', ') || 'none'})`);
}
if (imageShots.length !== shots.length) {
  fail(`screenshots/ holds non-image files: ${shots.filter((n) => !imageShots.includes(n)).join(', ')}`);
}

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse (more than
// 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB
// of game files, in all, or a path under game/ over 1000 bytes).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
