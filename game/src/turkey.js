// The turkey: a runner that auto-sprints, jumps with gravity, ducks low, and
// can slip into a hay bale to hide. Hits cost a life and knock it forward.
export class Turkey {
  constructor() {
    this.x = 170;
    this.groundY = 448;
    this.y = this.groundY;
    this.vy = 0;
    this.width = 62;
    this.height = 64;
    this.jumping = false;
    this.ducking = false;
    this.hiding = false;
    this.invulnerableUntil = 0;
    this.flap = 0;
    this.hurtFlash = 0;
  }

  get feetY() { return this.y + this.height; }
  get centreX() { return this.x + this.width / 2; }

  jump(now) {
    if (this.jumping || this.hiding) return false;
    this.jumping = true;
    this.vy = -640;
    this.ducking = false;
    return true;
  }

  duck(on) {
    if (this.jumping) return;
    this.ducking = on;
  }

  hideInHay() {
    this.hiding = true;
    this.ducking = true;
    this.jumping = false;
    this.vy = 0;
    this.y = this.groundY;
  }

  comeOut() {
    this.hiding = false;
    this.ducking = false;
  }

  takeHit(now) {
    if (now < this.invulnerableUntil) return false;
    this.invulnerableUntil = now + 1.6;
    this.hurtFlash = now + 0.5;
    return true;
  }

  update(dt, now) {
    this.flap += dt * (this.jumping ? 6 : 11);
    if (this.jumping) {
      this.vy += 1850 * dt;
      this.y += this.vy * dt;
      if (this.y >= this.groundY) {
        this.y = this.groundY;
        this.vy = 0;
        this.jumping = false;
      }
    }
  }

  // Collision box shrinks while ducking so low knives whistle overhead.
  hitBox() {
    if (this.ducking) return { x: this.x + 6, y: this.y + 30, w: this.width - 12, h: this.height - 30 };
    return { x: this.x + 8, y: this.y + 4, w: this.width - 16, h: this.height - 4 };
  }
}
