// Gobble Dash sound: every effect is synthesised with the Web Audio API.
// No sound files are loaded, so the game stays fully offline.
export class GobbleSound {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  unlock() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // One short oscillator blip: frequency slides from `fromHz` to `toHz`.
  blip(fromHz, toHz, seconds, type, volume) {
    if (this.muted || !this.context) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(fromHz, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, toHz), now + seconds);
    gain.gain.setValueAtTime(volume || 0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain).connect(this.context.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  jump() { this.blip(280, 620, 0.16, 'square', 0.07); }
  corn() { this.blip(880, 1320, 0.09, 'sine', 0.09); this.blip(1320, 1760, 0.08, 'sine', 0.05); }
  hide() { this.blip(500, 240, 0.18, 'triangle', 0.07); }
  thud() { this.blip(160, 60, 0.22, 'sawtooth', 0.12); }
  spotted() { this.blip(700, 180, 0.35, 'sawtooth', 0.1); }
  burn() { this.blip(320, 90, 0.3, 'sawtooth', 0.11); }
  caught() {
    this.blip(392, 392, 0.18, 'square', 0.1);
    setTimeout(() => this.blip(311, 311, 0.18, 'square', 0.1), 180);
    setTimeout(() => this.blip(233, 110, 0.45, 'square', 0.1), 360);
  }
  escaped() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((note, i) => setTimeout(() => this.blip(note, note, 0.22, 'triangle', 0.1), i * 140));
  }
}
