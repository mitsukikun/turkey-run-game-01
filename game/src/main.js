// Gobble Dash — the great turkey escape. One file runs the whole game:
// title → run → caught / escaped, with score, distance, lives and the
// farmer always one stumble behind you.
import { GobbleSound } from './audio.js';
import { GobbleInput } from './input.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { GobbleWorld, ESCAPE_DISTANCE, zoneAt, knifeTip } from './world.js';
import { GobbleRender } from './render.js';
import { applyShotState } from './shots.js';

const canvas = document.getElementById('game');
const render = new GobbleRender(canvas);
const sound = new GobbleSound();
const world = new GobbleWorld();
const turkey = new Turkey();
const farmer = new Farmer();

const game = {
  screen: 'title', // title | play | paused | caught | escaped
  score: 0,
  lives: 3,
  best: 0,
  time: 0,
  scroll: 0,
  flash: '',
  flashUntil: 0,
  farmerLine: '',
  cornStreak: 0,
};

const input = new GobbleInput(canvas, (action) => {
  sound.unlock();
  if (action === 'mute') { sound.toggleMute(); return; }
  if (game.screen === 'title' && (action === 'jump' || action === 'start')) { startRun(); return; }
  if ((game.screen === 'caught' || game.screen === 'escaped') && (action === 'jump' || action === 'restart' || action === 'start')) { startRun(); return; }
  if (action === 'restart' && game.screen !== 'title') { startRun(); return; }
  if (action === 'pause' && (game.screen === 'play' || game.screen === 'paused')) {
    game.screen = game.screen === 'play' ? 'paused' : 'play';
    return;
  }
  if (game.screen !== 'play') return;
  if (action === 'jump' && turkey.jump(game.time)) sound.jump();
  if (action === 'duck') {
    const hay = world.nearestHayBale(turkey.x);
    if (hay && !turkey.hiding) {
      turkey.hideInHay();
      sound.hide();
      game.flash = 'HIDDEN! The farmer searches…';
      game.flashUntil = game.time + 1.6;
    } else {
      turkey.duck(true);
    }
  }
});

function startRun() {
  world.reset();
  turkey.y = turkey.groundY;
  turkey.jumping = false;
  turkey.hiding = false;
  turkey.ducking = false;
  farmer.reset();
  game.score = 0;
  game.lives = 3;
  game.cornStreak = 0;
  game.screen = 'play';
  game.flash = 'RUN! The farmer is coming!';
  game.flashUntil = game.time + 1.5;
}

function endRun(kind) {
  game.screen = kind;
  game.best = Math.max(game.best, game.score);
  if (kind === 'caught') {
    game.farmerLine = 'Farmer: "Gotcha, dinner! …Wait, where did it go?"';
    sound.caught();
  } else {
    game.farmerLine = 'Farmer: "Come back! …Fine. You win this year, bird."';
    sound.escaped();
  }
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function hazardHitsTurkey(h) {
  const tb = turkey.hitBox();
  if (h.kind === 'knife') {
    // The blade sweeps down to head height: it only catches a standing
    // turkey whose head is in the blade's path. Ducking saves you.
    if (turkey.ducking || turkey.hiding) return false;
    const tip = knifeTip(h, game.time);
    return tip.y > turkey.y + 8 && Math.abs(tip.x - turkey.centreX) < 34;
  }
  if (h.kind === 'hay') return false; // hay is shelter, never a hit
  return boxesOverlap(tb, { x: h.x + 4, y: h.y, w: h.w - 8, h: h.h });
}

function hurtTurkey(cause) {
  if (!turkey.takeHit(game.time)) return;
  game.lives -= 1;
  game.cornStreak = 0;
  farmer.stumblePenalty();
  if (cause === 'oven') { sound.burn(); game.flash = 'OUCH! Hot oven!'; }
  else { sound.thud(); game.flash = 'THUD! The farmer gains on you!'; }
  game.flashUntil = game.time + 1.2;
  if (game.lives <= 0) endRun('caught');
}

function update(dt) {
  game.time += dt;
  if (game.screen !== 'play') return;
  if (input.duckHeld && !turkey.hiding) turkey.duck(true);
  else if (!input.duckHeld && !turkey.hiding) turkey.duck(false);

  world.update(dt);
  turkey.update(dt, game.time);
  game.scroll += world.speed * dt;

  const hay = world.nearestHayBale(turkey.x);
  if (turkey.hiding && !hay) turkey.comeOut();
  farmer.update(dt, game.time, turkey, !!hay, zoneAt(world.distance).name, world.speed);
  if (farmer.caughtUp) { endRun('caught'); return; }

  // Score ticks up with distance; corn is worth 50 a cob, more in a streak.
  game.score += Math.floor(world.speed * dt * 0.12);
  for (const corn of world.corns) {
    if (!corn.taken && Math.abs(corn.x - turkey.centreX) < 34 && Math.abs(corn.y - (turkey.y + 30)) < 46) {
      corn.taken = true;
      game.cornStreak += 1;
      game.score += 50 + Math.min(50, game.cornStreak * 5);
      sound.corn();
    }
  }
  for (const h of world.hazards) {
    if (!h.passed && h.x + h.w < turkey.x) {
      h.passed = true;
      game.score += 25;
      farmer.sprintBonus();
    }
    if (!h.passed && hazardHitsTurkey(h)) hurtTurkey(h.kind);
    if (game.screen !== 'play') return;
  }
  if (world.distance >= ESCAPE_DISTANCE) endRun('escaped');
}

function draw() {
  const ctx = render.ctx;
  const zone = zoneAt(world.distance);
  render.clear(zone);
  render.drawGround(ctx, zone, game.scroll);
  for (const corn of world.corns) render.drawCorn(ctx, corn);
  for (const h of world.hazards) render.drawHazard(ctx, h, game.time);
  if (game.screen !== 'title') {
    render.drawTurkey(ctx, turkey, game.time);
    render.drawFarmer(ctx, farmer, turkey.x, game.time);
  } else {
    // Title screen: hero turkey mid-stride, farmer looming at the left edge.
    render.drawTurkey(ctx, turkey, game.time);
    render.drawFarmer(ctx, farmer, turkey.x + 120, game.time);
  }
  if (game.screen === 'play' || game.screen === 'paused') {
    render.drawHud(ctx, {
      score: game.score,
      distance: world.distance,
      lives: game.lives,
      speed: world.speed,
      zoneName: zone.name,
      farmerGap: farmer.gap,
      farmerMode: farmer.mode,
      muted: sound.muted,
    });
  }
  if (game.time < game.flashUntil && game.screen === 'play') {
    render.drawToast(ctx, game.flash);
  }
  if (game.screen === 'title') render.drawTitle(ctx, game.best);
  if (game.screen === 'paused') render.drawPaused(ctx);
  if (game.screen === 'caught' || game.screen === 'escaped') {
    render.drawEnd(ctx, game.screen, game.score, world.distance, game.best, game.farmerLine);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

// Screenshot states render through this same loop: ?shot=title|play|
// kitchen|caught|escaped stages a real game state, then the loop draws it.
applyShotState(game, world, turkey, farmer, startRun, endRun);
requestAnimationFrame(frame);

// Expose a tiny handle so automated play-tests can read the live state.
window.__gobble = { game, world, turkey, farmer, startRun };
