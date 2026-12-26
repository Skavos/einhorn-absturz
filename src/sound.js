// Music and sounds, all worked out on the phone: a plucked harp, a music box, wind and water. No files to load.
import { DAY, SLEEP, STEPS } from './tune.js';
const hz = p => 440 * Math.pow(2, (p - 69) / 12);
export class Sound {
  constructor(store) { this.store = store; this.kept = new Map(); this.level = 1; }
  wake() { // only allowed once a finger has touched the screen
    if (!this.a) {
      const A = window.AudioContext ?? window.webkitAudioContext; if (!A) return; try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch {} // her own music keeps playing, the mute switch counts
      const a = this.a = new A(), gain = (v, to) => { const g = a.createGain(); g.gain.value = v; g.connect(to); return g; }; this.out = a.createDynamicsCompressor(); this.out.threshold.value = -14; this.out.ratio.value = 4; this.out.connect(a.destination);
      this.music = gain(this.store.music ? 0.5 : 0, this.out); this.fx = gain(this.store.sounds ? 0.6 : 0, this.out);
      const hall = a.createConvolver(), n = Math.floor(a.sampleRate * 1.5), b = a.createBuffer(2, n, a.sampleRate); for (let ch = 0; ch < 2; ch++) { const q = b.getChannelData(ch); for (let i = 0; i < n; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); } hall.buffer = b; const wet = gain(0.2, this.music); hall.connect(wet); this.hall = hall;
      const noise = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), q = noise.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; this.noise = noise;
      const w = a.createBufferSource(); w.buffer = noise; w.loop = true; this.windTone = a.createBiquadFilter(); this.windTone.type = 'bandpass'; this.windTone.frequency.value = 500; this.windTone.Q.value = 0.7; this.windLoud = gain(0, this.fx); w.connect(this.windTone); this.windTone.connect(this.windLoud); w.start();
      this.beat = 0; this.next = a.currentTime + 0.15; setInterval(() => this.plan(), 60);
    }
    if (this.a.state !== 'running') this.a.resume?.().catch(() => {});
  }
  rest() { this.a?.suspend?.().catch(() => {}); }
  set() { if (!this.a) return; const t = this.a.currentTime; this.music.gain.setTargetAtTime(this.store.music ? 0.5 : 0, t, 0.1); this.fx.gain.setTargetAtTime(this.store.sounds ? 0.6 : 0, t, 0.05); }

  buffer(kind, p) { // one note, worked out once and kept
    const key = kind + p, had = this.kept.get(key); if (had) return had; const a = this.a, r = a.sampleRate, f = hz(p), n = Math.floor(r * (kind === 'harp' ? 1.9 : 1.7)), b = a.createBuffer(1, n, r), q = b.getChannelData(0);
    if (kind === 'harp') { const len = r / f, N = Math.floor(len), part = len - N, ring = new Float32Array(N + 2); let low = 0; for (let i = 0; i < N; i++) { low += ((Math.random() * 2 - 1) - low) * 0.42; ring[i] = low; } let i = 0, last = 0; for (let k = 0; k < n; k++) { const j = (i + 1) % N, y = ring[i] * (1 - part) + ring[j] * part; const v = (y * 0.5 + last * 0.5) * 0.9965; last = y; q[k] = ring[i]; ring[i] = v; i = j; } }
    else for (const [m, v, d] of [[1, 1, 2.6], [2, 0.26, 3.6], [3.01, 0.13, 6], [5.43, 0.07, 11]]) for (let k = 0; k < n; k++) q[k] += Math.sin(k / r * f * m * 2 * Math.PI) * v * Math.exp(-k / r * d) * Math.min(1, k / 60);
    let top = 0; for (const v of q) top = Math.max(top, Math.abs(v)); for (let k = 0; k < n; k++) q[k] = q[k] / top * Math.min(1, (n - k) / (r * 0.25)); this.kept.set(key, b); return b;
  }
  note(kind, p, at, loud, to = this.music) { const s = this.a.createBufferSource(), g = this.a.createGain(); s.buffer = this.buffer(kind, p); g.gain.value = loud; s.connect(g); g.connect(to); if (to === this.music) g.connect(this.hall); s.start(at); return s; }
  plan() { // writes the next moments of the music, a little ahead
    if (this.a.state !== 'running' || this.asleep || document.hidden) { this.next = Math.max(this.next, this.a.currentTime + 0.1); return; }
    while (this.next < this.a.currentTime + 0.22) { const b = this.beat, bar = Math.floor(b / 6), i = b % 6, ch = DAY.chords[bar], at = this.next, soft = 0.85 + 0.15 * Math.random();
      this.note('harp', [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1]][i], at, (i ? 0.2 : 0.34) * soft);
      for (const [x, p] of DAY.tune) if (x >= b && x < b + 1) { const when = at + (x - b) * DAY.pace; this.note('box', p, when, 0.3 * soft); this.note('harp', p - 12, when, 0.16 * soft); if (this.full) this.note('box', p + 12, when, 0.12); }
      if (this.full) for (let k = 0; k < 2; k++) this.note('box', ch[(i + k) % 3] + 36, at + k * DAY.pace / 2, 0.06);
      this.beat = (b + 1) % DAY.beats; this.next += DAY.pace; }
  }
  lullaby() { if (!this.a) return; this.asleep = true; const t = this.a.currentTime + 0.7; this.song = [...SLEEP.tune.map(([b, p]) => this.note('box', p + 12, t + b * SLEEP.pace, 0.32)), ...SLEEP.low.map(([b, p]) => this.note('harp', p, t + b * SLEEP.pace, 0.2))]; }
  morning() { this.song?.forEach(s => { try { s.stop(); } catch {} }); this.song = null; this.asleep = false; this.full = false; this.beat = 0; if (this.a) this.next = this.a.currentTime + 0.1; }

  puff(at, f0, f1, len, loud, type = 'lowpass') { const a = this.a, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.noise; f.type = type; f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + len); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(loud, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + len); s.connect(f); f.connect(g); g.connect(this.fx); s.start(at, Math.random()); s.stop(at + len + 0.05); }
  wind(v, ground) { if (!this.a) return; const t = this.a.currentTime; this.windLoud.gain.setTargetAtTime(Math.min(1, Math.max(0, (v - 220) / 800)) * (ground ? 0.17 : 0.09), t, 0.09); this.windTone.frequency.setTargetAtTime((ground ? 380 : 620) + v * 0.8, t, 0.09); }
  play(kind, n = 1) {
    if (!this.a || this.a.state !== 'running' || !this.store.sounds) return; const t = this.a.currentTime + 0.005, ring = (p, d, v = 0.4) => this.note('box', p, t + d, v, this.fx);
    if (kind === 'land') this.puff(t, 420, 110, 0.16, 0.25 * n); else if (kind === 'slide') { const i = Math.min(STEPS.length - 1, n - 1); ring(STEPS[i], 0); ring(STEPS[i] + 7, 0.07, 0.22); }
    else if (kind === 'rainbow') [72, 76, 79, 84, 88, 91].forEach((p, i) => ring(p, i * 0.055, 0.28)); else if (kind === 'cloud') { this.puff(t, 1800, 500, 0.3, 0.16); ring(88, 0, 0.2); ring(93, 0.06, 0.16); }
    else if (kind === 'splash') { this.puff(t, 2600, 320, 0.42, 0.42); this.puff(t + 0.03, 700, 180, 0.3, 0.25); } else if (kind === 'island') [67, 72, 76].forEach((p, i) => ring(p, i * 0.1, 0.3)); else if (kind === 'free') [72, 76, 79, 84, 79, 84, 88].forEach((p, i) => ring(p, i * 0.09, 0.3)); else if (kind === 'tap') ring(79, 0, 0.14);
  }
}
