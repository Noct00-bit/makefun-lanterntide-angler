// Lanterntide Angler — all sound is synthesized live, no audio files.
// Splash, plip, bite alarm, reel clicks, surge strain, catch jingles,
// rain noise and a soft dockside pad.
export class AudioBox {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.rainGain = null;
    this.muted = false;
  }
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      this.startRain();
      this.startPad();
    } catch (e) { this.ctx = null; }
  }
  tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }
  noise(dur, vol = 0.2, freq = 900, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(filter).connect(g).connect(this.master);
    src.start(t0);
  }
  startRain() {
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; data[i] = last * 3; }
    const src = this.ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 1400;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0;
    src.connect(filter).connect(this.rainGain).connect(this.master);
    src.start();
  }
  startPad() {
    const notes = [196, 246.9, 293.7, 392];
    notes.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.value = 0.012;
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.07 + i * 0.03;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 0.008;
      lfo.connect(lfoGain).connect(g.gain);
      osc.connect(g).connect(this.master);
      osc.start(); lfo.start();
    });
  }
  setWeather(id) {
    if (!this.rainGain) return;
    const target = id === 'rain' ? 0.16 : id === 'storm' ? 0.3 : id === 'breeze' ? 0.05 : 0;
    this.rainGain.gain.linearRampToValueAtTime(target, this.ctx.currentTime + 1.2);
  }
  whoosh() { this.noise(0.35, 0.12, 1800); }
  splash() { this.noise(0.3, 0.25, 700); this.tone(320, 0.18, 'sine', 0.08, 140); }
  plip() { this.tone(660, 0.12, 'sine', 0.1, 330); }
  bite() { this.tone(1180, 0.1, 'square', 0.08); this.tone(1180, 0.12, 'square', 0.08, null, 0.13); }
  hook(perfect) {
    this.noise(0.25, 0.22, 600);
    if (perfect) [880, 1174, 1568].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.14, null, i * 0.07));
  }
  reelTick() { this.noise(0.03, 0.05, 3200); }
  surge() { this.tone(140, 0.4, 'sawtooth', 0.05, 90); this.noise(0.3, 0.1, 500); }
  snap() { this.tone(900, 0.22, 'square', 0.12, 120); this.noise(0.2, 0.15, 2400); }
  coin() { this.tone(1568, 0.09, 'square', 0.07); this.tone(2093, 0.16, 'square', 0.07, null, 0.08); }
  catchJingle(rarity) {
    const base = [523, 659, 784, 1046];
    base.forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.16, null, i * 0.09));
    if (rarity >= 2) [1318, 1568, 2093].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.15, null, 0.38 + i * 0.1));
    if (rarity >= 4) [2637, 3136].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.16, null, 0.7 + i * 0.14));
    this.coin();
  }
  click() { this.tone(740, 0.05, 'triangle', 0.08); }
  buy() { this.coin(); this.tone(1046, 0.18, 'triangle', 0.12, null, 0.12); }
  denied() { this.tone(220, 0.16, 'square', 0.08, 180); }
}
