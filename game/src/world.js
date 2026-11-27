// The world: one long escape route, farmyard → barn → kitchen → freedom.
// Hazards and corn are laid out ahead of the turkey as it runs; the kitchen
// adds hot ovens and swinging carving knives, and everything gets denser.
export const ESCAPE_DISTANCE = 1400; // metres to freedom
export const ZONES = [
  { name: 'THE FARMYARD', until: 450, sky: '#f6c453', ground: '#c98a3d' },
  { name: 'THE BARN', until: 900, sky: '#e89b4d', ground: '#a8652a' },
  { name: 'THE KITCHEN', until: ESCAPE_DISTANCE, sky: '#d96f3c', ground: '#8a4a2b' },
];

export function zoneAt(distance) {
  for (const zone of ZONES) if (distance < zone.until) return zone;
  return ZONES[ZONES.length - 1];
}

// Tip of a swinging carving knife: it hangs from a kitchen rail above the
// path and sweeps down toward head height. Shared by drawing and collision.
export function knifeTip(h, now) {
  const pivotX = h.x + h.w / 2;
  const pivotY = 90;
  const angle = Math.sin(now * 3 + h.swing) * 0.55;
  const length = 360;
  return { x: pivotX + Math.sin(angle) * length, y: pivotY + Math.cos(angle) * length, angle };
}

export function difficultyAt(distance) {
  return Math.min(1, distance / ESCAPE_DISTANCE);
}

// A hazard the turkey must jump, duck under, or hide from.
export class Hazard {
  constructor(kind, x) {
    this.kind = kind; // fence | hay | oven | knife
    this.x = x;
    this.passed = false;
    this.swing = Math.random() * Math.PI * 2;
    if (kind === 'fence') { this.w = 26; this.h = 58; }
    if (kind === 'hay') { this.w = 64; this.h = 52; }
    if (kind === 'oven') { this.w = 96; this.h = 44; }
    if (kind === 'knife') { this.w = 18; this.h = 150; }
  }

  get y() { return 512 - this.h; }
}

export class Corn {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.taken = false;
    this.bob = Math.random() * Math.PI * 2;
  }
}

export class GobbleWorld {
  constructor() {
    this.reset();
  }

  reset() {
    this.distance = 0;
    this.speed = 250;
    this.hazards = [];
    this.corns = [];
    this.nextSpawnX = 880;
    this.spawnedFence = 0;
  }

  // Lay the next stretch of road just off the right edge of the screen.
  spawnAhead() {
    while (this.nextSpawnX < 960 + 600) {
      const zone = zoneAt(this.distance + this.nextSpawnX / 22);
      const d = difficultyAt(this.distance);
      const roll = Math.random();
      let kind = 'fence';
      if (zone.name === 'THE KITCHEN') {
        kind = roll < 0.34 ? 'oven' : roll < 0.68 ? 'knife' : roll < 0.84 ? 'fence' : 'hay';
      } else if (zone.name === 'THE BARN') {
        kind = roll < 0.45 ? 'fence' : roll < 0.75 ? 'hay' : 'knife';
      } else {
        kind = roll < 0.55 ? 'fence' : 'hay';
      }
      this.hazards.push(new Hazard(kind, this.nextSpawnX));
      if (kind === 'hay' && Math.random() < 0.8) {
        this.corns.push(new Corn(this.nextSpawnX + 90, 400));
      } else if (Math.random() < 0.55) {
        this.corns.push(new Corn(this.nextSpawnX + 110, 380 + Math.random() * 60));
      }
      const gap = 300 - d * 110 + Math.random() * 160;
      this.nextSpawnX += Math.max(210, gap);
    }
  }

  update(dt) {
    const d = difficultyAt(this.distance);
    this.speed = 250 + d * 170;
    this.distance += (this.speed * dt) / 22;
    const move = this.speed * dt;
    for (const h of this.hazards) h.x -= move;
    for (const c of this.corns) { c.x -= move; c.bob += dt * 5; }
    this.nextSpawnX -= move;
    this.hazards = this.hazards.filter((h) => h.x > -160);
    this.corns = this.corns.filter((c) => c.x > -40 && !c.taken);
    this.spawnAhead();
  }

  nearestHayBale(turkeyX) {
    for (const h of this.hazards) {
      if (h.kind === 'hay' && Math.abs(h.x + h.w / 2 - (turkeyX + 31)) < 60) return h;
    }
    return null;
  }
}
