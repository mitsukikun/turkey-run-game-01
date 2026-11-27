// Screenshot states for Gobble Dash. Each ?shot= value stages a real game
// state — title, a live run, the kitchen, caught, escaped — and the normal
// game loop then draws it, so a screenshot is a render of the game's own
// code, never a faked image.
import { zoneAt, Hazard } from './world.js';

export function applyShotState(game, world, turkey, farmer, startRun, endRun) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return;

  if (shot === 'title') {
    game.screen = 'title';
    game.best = 2450;
    return;
  }
  if (shot === 'play' || shot === 'kitchen') {
    startRun();
    world.distance = shot === 'kitchen' ? 980 : 210;
    world.speed = shot === 'kitchen' ? 380 : 300;
    world.nextSpawnX = 560;
    world.hazards = [];
    world.corns = [];
    world.spawnAhead();
    // Stage a lively moment: corn ahead, a fence to jump, the farmer close,
    // and in the kitchen a swinging carving knife plus a hot oven in frame.
    world.corns.push({ x: 430, y: 400, taken: false, bob: 0 });
    world.corns.push({ x: 480, y: 380, taken: false, bob: 1 });
    if (shot === 'kitchen') {
      world.hazards.push(new Hazard('knife', 690));
      world.hazards.push(new Hazard('oven', 820));
    }
    game.score = shot === 'kitchen' ? 3120 : 1240;
    game.lives = shot === 'kitchen' ? 2 : 3;
    farmer.gap = shot === 'kitchen' ? 62 : 110;
    if (shot === 'kitchen') farmer.mode = 'corner';
    game.flash = shot === 'kitchen' ? 'THE KITCHEN! Mind the ovens!' : 'RUN! The farmer is coming!';
    game.flashUntil = game.time + 30;
    return;
  }
  if (shot === 'caught') {
    startRun();
    world.distance = 640;
    game.score = 1980;
    game.lives = 0;
    farmer.gap = 4;
    endRun('caught');
    return;
  }
  if (shot === 'escaped') {
    startRun();
    world.distance = 1400;
    game.score = 4860;
    game.lives = 2;
    endRun('escaped');
    return;
  }
}

export { zoneAt };
