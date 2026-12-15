// audio.js — procedural WebAudio: gamelan-ish pentatonic plucks, no files.
//
// The context is created lazily on the first user interaction (browser
// autoplay rules), and every sound is two oscillators and a gain envelope.
// Finds climb a pentatonic ladder with the combo streak, so a good run
// literally plays a little melody over the night market.

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export class MarketAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  /** Create/resume the context; call from any pointer or key handler. */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  /** One plucked note: sine fundamental + soft triangle octave, fast decay. */
  pluck(freq, { delay = 0, gain = 0.32, decay = 0.55 } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
    env.connect(this.master);
    for (const [type, mult, level] of [['sine', 1, 1], ['triangle', 2, 0.35], ['sine', 3, 0.12]]) {
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq * mult;
      const g = this.ctx.createGain();
      g.gain.value = level;
      osc.connect(g).connect(env);
      osc.start(t0);
      osc.stop(t0 + decay + 0.05);
    }
  }

  /** Found a difference: pitch climbs with the current streak. */
  playFind(streak) {
    const step = Math.min(streak, PENTATONIC.length - 1);
    this.pluck(PENTATONIC[step]);
    this.pluck(PENTATONIC[step] * 1.5, { delay: 0.07, gain: 0.16, decay: 0.4 });
  }

  /** Wrong click: a low, dull thud — never a harsh buzzer. */
  playMiss() {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, t0);
    osc.frequency.exponentialRampToValueAtTime(70, t0 + 0.18);
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.3, t0);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
    osc.connect(env).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + 0.25);
  }

  playHint() {
    this.pluck(1567.98, { gain: 0.14, decay: 0.7 });
    this.pluck(2093.0, { delay: 0.1, gain: 0.1, decay: 0.7 });
  }

  /** Chapter complete: a short rising pentatonic flourish. */
  playComplete() {
    [0, 2, 4, 5, 7].forEach((step, i) =>
      this.pluck(PENTATONIC[step], { delay: i * 0.11, gain: 0.3, decay: 0.9 }));
    this.pluck(1567.98, { delay: 0.58, gain: 0.2, decay: 1.2 });
  }

  playClick() {
    this.pluck(880, { gain: 0.08, decay: 0.18 });
  }
}
