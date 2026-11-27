// The farmer: he chases from behind and never gives up. His gap to the
// turkey shrinks whenever the turkey stumbles and grows when it sprints clean.
// Near a hay bale the turkey can hide: the farmer stops, searches the bale,
// then stomps on — but the breather costs him ground. In the kitchen he
// corners harder, closing the gap faster than on the farm.
export class Farmer {
  constructor() {
    this.x = 30;
    this.groundY = 448;
    this.width = 66;
    this.height = 96;
    this.mode = 'chase'; // chase | search | corner
    this.searchUntil = 0;
    this.gap = 150; // pixels behind the turkey's tail
    this.stomp = 0;
    this.angry = 0;
  }

  get caughtUp() { return this.gap <= 6; }

  // Called every frame: returns nothing, updates gap and mode.
  update(dt, now, turkey, nearHayBale, zone, speed) {
    this.stomp += dt * (this.mode === 'search' ? 3 : 9);
    if (this.mode === 'search') {
      if (now >= this.searchUntil) {
        this.mode = zone === 'kitchen' ? 'corner' : 'chase';
        this.gap = Math.max(60, this.gap - 10);
      }
      return;
    }
    const cornerBoost = this.mode === 'corner' ? 26 : 0;
    const chaseRate = 14 + speed * 0.012 + cornerBoost;
    // A clean sprint slowly opens the gap; the farmer never falls far behind.
    this.gap = Math.min(190, this.gap + chaseRate * dt * 0.35);
    if (turkey.hiding && nearHayBale) {
      this.mode = 'search';
      this.searchUntil = now + 1.6;
      this.gap = Math.min(190, this.gap + 55);
      this.angry = now + 1.6;
    }
  }

  stumblePenalty() {
    this.gap = Math.max(0, this.gap - 46);
  }

  sprintBonus() {
    this.gap = Math.min(190, this.gap + 8);
  }

  reset() {
    this.gap = 150;
    this.mode = 'chase';
    this.searchUntil = 0;
  }
}
