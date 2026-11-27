// Gobble Dash input: keyboard plus mouse/touch clicks, all mapped to the
// same three verbs — jump, duck/hide, and the menu keys (start, pause, restart).
export class GobbleInput {
  constructor(canvas, onAction) {
    this.onAction = onAction;
    this.pressed = new Set();
    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      const key = event.key;
      if (key === ' ' || key === 'ArrowUp' || key === 'ArrowDown') event.preventDefault();
      this.pressed.add(key);
      this.onAction(this.describeKey(key));
    });
    window.addEventListener('keyup', (event) => this.pressed.delete(event.key));
    canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.onAction('jump');
    });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  describeKey(key) {
    if (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W') return 'jump';
    if (key === 'ArrowDown' || key === 's' || key === 'S' || key === 'h' || key === 'H') return 'duck';
    if (key === 'Enter') return 'start';
    if (key === 'p' || key === 'P' || key === 'Escape') return 'pause';
    if (key === 'r' || key === 'R') return 'restart';
    if (key === 'm' || key === 'M') return 'mute';
    return 'none';
  }

  get duckHeld() {
    return this.pressed.has('ArrowDown') || this.pressed.has('s') || this.pressed.has('S');
  }
}
