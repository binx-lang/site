/** Binx's voice, made here: nothing is downloaded. */
export class Voice {
  private c = new AudioContext();
  private out = this.c.createGain();
  private rumble = this.c.createGain();

  constructor() {
    const { c, out } = this;
    out.gain.value = 0;
    out.connect(c.destination);
    // A purr is a low noise that opens and shuts 25 times a second.
    const noise = c.createBufferSource(), data = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const x = data.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
    noise.buffer = data;
    noise.loop = true;
    const low = c.createBiquadFilter(), beat = c.createGain(), lfo = c.createOscillator(), deep = c.createGain();
    low.type = "lowpass";
    low.frequency.value = 170;
    lfo.type = "sawtooth";
    lfo.frequency.value = 25;
    deep.gain.value = 0.5;
    beat.gain.value = 0.5;
    this.rumble.gain.value = 0;
    lfo.connect(deep).connect(beat.gain);
    noise.connect(low).connect(beat).connect(this.rumble).connect(out);
    noise.start();
    lfo.start();
  }

  on(yes: boolean) {
    void this.c.resume();
    this.out.gain.setTargetAtTime(yes ? 0.8 : 0, this.c.currentTime, 0.05);
  }

  purr(k: number) { this.rumble.gain.setTargetAtTime(k > 0.05 ? k * 1.1 : 0, this.c.currentTime, 0.2); }

  /** "Mi-a-ow": a buzzing voice whose mouth opens and shuts. */
  private call(from: number, top: number, end: number, long: number, loud: number) {
    const { c } = this, t = c.currentTime + 0.01, v = c.createOscillator(), g = c.createGain();
    v.type = "sawtooth";
    v.frequency.setValueAtTime(from, t);
    v.frequency.linearRampToValueAtTime(top, t + long * 0.35);
    v.frequency.exponentialRampToValueAtTime(end, t + long);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(loud, t + long * 0.18);
    g.gain.setValueAtTime(loud, t + long * 0.55);
    g.gain.exponentialRampToValueAtTime(0.001, t + long);
    for (const [a, b, z, q, k] of [[500, 1050, 520, 6, 1], [2300, 1700, 900, 8, 0.5], [3300, 3000, 2600, 9, 0.18]]) {
      const f = c.createBiquadFilter(), m = c.createGain();
      f.type = "bandpass";
      f.Q.value = q;
      f.frequency.setValueAtTime(a, t);
      f.frequency.linearRampToValueAtTime(b, t + long * 0.45);
      f.frequency.linearRampToValueAtTime(z, t + long);
      m.gain.value = k;
      v.connect(f).connect(m).connect(g);
    }
    g.connect(this.out);
    v.start(t);
    v.stop(t + long + 0.05);
  }

  meow() { const p = 0.9 + Math.random() * 0.25; this.call(430 * p, 690 * p, 380 * p, 0.55 + Math.random() * 0.3, 0.5); }

  six() { this.call(480, 560, 500, 0.2, 0.34); }
  seven() { this.call(520, 860, 430, 0.5, 0.4); }

  chirp() { this.call(520, 880, 760, 0.22, 0.35); }

  squeak() {
    const { c } = this, t = c.currentTime, v = c.createOscillator(), g = c.createGain();
    v.type = "triangle";
    v.frequency.setValueAtTime(900, t);
    v.frequency.linearRampToValueAtTime(1650, t + 0.07);
    v.frequency.linearRampToValueAtTime(1050, t + 0.19);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.21);
    v.connect(g).connect(this.out);
    v.start(t);
    v.stop(t + 0.25);
  }

  /** Something breaks, digitally. */
  crash() {
    const { c } = this, t = c.currentTime, v = c.createOscillator(), g = c.createGain();
    v.type = "square";
    for (let i = 0; i < 22; i++) v.frequency.setValueAtTime(60 + Math.random() * 900 * (1 - i / 26), t + i * 0.075);
    g.gain.setValueAtTime(0.10, t);
    for (let i = 0; i < 22; i++) g.gain.setValueAtTime(Math.random() < 0.3 ? 0 : 0.10 * (1 - i / 24), t + i * 0.075 + 0.03);
    g.gain.setValueAtTime(0, t + 1.7);
    v.connect(g).connect(this.out);
    v.start(t);
    v.stop(t + 1.75);
  }

  thud() {
    const { c } = this, t = c.currentTime, v = c.createOscillator(), g = c.createGain();
    v.frequency.setValueAtTime(190, t);
    v.frequency.exponentialRampToValueAtTime(55, t + 0.12);
    g.gain.setValueAtTime(0.7, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    v.connect(g).connect(this.out);
    v.start(t);
    v.stop(t + 0.2);
  }
}
