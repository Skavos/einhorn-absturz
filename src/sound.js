// Plays the music and the sounds. All of it is worked out on the phone beforehand (tones.js), in small bites while pictures are drawn.
import { DAY, STEPS } from './tune.js';
import { RATE, music, pluck, grunt } from './tones.js';
export const ROUNDS = [ // what plays from one time round to the next: the tune only every other time, in between just the harp
  { ground: 1, box: 1, air: 0 }, { ground: 1, box: 0, air: 0 }, { ground: 1, box: 0, air: 1 }, { ground: 1, box: 0, air: 0 },
];
const TUNES = { // [pitch, seconds after the start, loudness]
  rainbow: [[72, 0, 0.2], [76, 0.09, 0.2], [79, 0.18, 0.2]], cloud: [[84, 0, 0.15]], enter: [[67, 0, 0.24], [72, 0.14, 0.24], [76, 0.28, 0.24]],
  legend: [[84, 0, 0.2], [88, 0.18, 0.2], [91, 0.36, 0.2], [88, 0.62, 0.16]], free: [[72, 0, 0.24], [76, 0.12, 0.24], [79, 0.24, 0.24], [84, 0.4, 0.26]], tap: [[79, 0, 0.1]], stroke: [[79, 0, 0.12], [84, 0.11, 0.12]],
};
const SMALL = { slide: 0.3, cloud: 0.3, rainbow: 0.5, mud: 0.2 }, AGAIN = 14; // these keep silent while something else still sounds; seconds until the trail is heard again
const RINGS = [...new Set([...STEPS, ...Object.values(TUNES).flat().map(q => q[0])])], ALL = 0.42; // ALL = how loud the sounds are
export class Sound {
  constructor(store) { this.store = store; this.parts = {}; this.rings = new Map(); this.level = {}; this.job = this.making(); }
  *making() { const all = yield* music(); this.ready = all; for (const p of RINGS) { const q = yield* pluck('box', p); this.rings.set(p, q); } }
  work(ms) { // a bite of the work, until everything is ready
    if (!this.job) return; const until = performance.now() + ms; do { if (this.job.next().done) { this.job = null; break; } } while (performance.now() < until); if (this.ready && this.a && !this.on) this.begin();
  }
  wake() { // only allowed once a finger has touched the screen
    if (!this.a) {
      const A = window.AudioContext ?? window.webkitAudioContext; if (!A) return; try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch {} // her own music keeps playing, the mute switch counts
      const a = this.a = new A({ latencyHint: 'balanced' }), gain = (v, to) => { const g = a.createGain(); g.gain.value = v; g.connect(to); return g; };
      this.music = gain(this.store.music ? LOUD : 0, a.destination); this.fx = gain(this.store.sounds ? ALL : 0, a.destination);
      const noise = a.createBuffer(1, RATE * 2, RATE), q = noise.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; for (let i = 0; i < 2000; i++) q[i] = q[i] * i / 2000 + q[q.length - 2000 + i] * (1 - i / 2000); this.noise = noise;
      const w = a.createBufferSource(); w.buffer = noise; w.loop = true; w.loopEnd = 2 - 2000 / RATE; this.windTone = a.createBiquadFilter(); this.windTone.type = 'bandpass'; this.windTone.frequency.value = 500; this.windTone.Q.value = 0.7; this.windLoud = gain(0, this.fx); w.connect(this.windTone); this.windTone.connect(this.windLoud); w.start(); this.gust = 0;
      if (this.ready) this.begin();
    }
    if (this.a.state !== 'running') this.a.resume?.().catch(() => {});
  }
  rest() { this.a?.suspend?.().catch(() => {}); }
  set() { if (!this.a) return; const t = this.a.currentTime; this.music.gain.setTargetAtTime(this.store.music ? LOUD : 0, t, 0.1); this.fx.gain.setTargetAtTime(this.store.sounds ? ALL : 0, t, 0.05); }

  begin() { // hands the finished music over, then it only has to be played round and round
    this.on = true; const a = this.a, all = this.ready; this.sheets = {}; for (const k in all) { const b = a.createBuffer(all[k].length, all[k][0].length, RATE); all[k].forEach((q, i) => b.getChannelData(i).set(q)); this.sheets[k] = b; } this.ready = null; this.mood = null; this.turn(this.night ? 'night' : 'day');
  }
  turn(mood, soft = 0.6) { // by day the morning tune, at night the lullaby; one fades out while the other fades in
    this.night = mood === 'night'; if (!this.on || this.mood === mood) return; const a = this.a, t = a.currentTime + 0.05; for (const k in this.parts) { const { s, g } = this.parts[k]; g.gain.setTargetAtTime(0, t, soft); s.stop(t + soft * 7); }
    this.parts = {}; this.level = {}; this.mood = mood; this.since = t; for (const k of mood === 'night' ? ['night'] : ['ground', 'box', 'air', 'glitter']) { const s = a.createBufferSource(), g = a.createGain(); s.buffer = this.sheets[k]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(this.music); s.start(t); this.parts[k] = { s, g }; } this.mix(soft);
  }
  to(k, v, soft) { if (this.parts[k] && this.level[k] !== v) { this.level[k] = v; this.parts[k].g.gain.setTargetAtTime(v, this.a.currentTime, soft); } }
  mix(soft = 0.8) { if (!this.on) return; if (this.mood === 'night') return this.to('night', 1, soft); const r = ROUNDS[Math.floor((this.a.currentTime - this.since) / (DAY.beats * DAY.pace)) % ROUNDS.length]; for (const k in r) this.to(k, r[k], soft); this.to('glitter', this.full ? 1 : 0, 0.25); }

  puff(at, f0, f1, len, loud, type = 'lowpass') { const a = this.a, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.noise; f.type = type; f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + len); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + 0.014); g.gain.setTargetAtTime(0, at + 0.014, len / 4); s.connect(f); f.connect(g); g.connect(this.fx); s.start(at, Math.random()); s.stop(at + len * 1.6 + 0.1); }
  wind(v, ground) { if (!this.a) return; const t = this.a.currentTime; if (t < this.gust) return; this.gust = t + 0.12; this.windLoud.gain.setTargetAtTime(Math.min(1, Math.max(0, (v - 220) / 800)) * (ground ? 0.05 : 0.035), t, 0.18); this.windTone.frequency.setTargetAtTime((ground ? 300 : 380) + v * 0.4, t, 0.3); this.mix(); }
  ring(p, at, loud) { const q = this.rings.get(p); if (!q) return; if (q instanceof Float32Array) { const b = this.a.createBuffer(1, q.length, RATE); b.getChannelData(0).set(q); this.rings.set(p, b); } const s = this.a.createBufferSource(), g = this.a.createGain(); s.buffer = this.rings.get(p); g.gain.value = loud; s.connect(g); g.connect(this.fx); s.start(at); }
  play(kind, n = 1) {
    if (!this.a || this.a.state !== 'running' || !this.store.sounds) return; const t = this.a.currentTime + 0.01;
    if (kind === 'land') { if (n >= 0.85) this.puff(t, 260, 90, 0.18, 0.1 * n); return; } // only a real bump is heard
    if (SMALL[kind] && t < (this.still ?? 0)) return; if (kind === 'mud') { this.puff(t, 620, 150, 0.17, 0.09 + 0.05 * n); this.still = t + SMALL.mud; return; } if (kind === 'rainbow') { if (t < (this.bow ?? 0)) return; this.bow = t + AGAIN; }
    if (kind === 'grunt') { this.rings.set(kind, this.rings.get(kind) ?? grunt()); this.ring(kind, t, 0.24); return; }
    const list = kind === 'slide' ? [[STEPS[n <= STEPS.length ? n - 1 : STEPS.length - 3 + n % 3], 0, 0.22]] : TUNES[kind]; if (!list) return;
    for (const [p, d, v] of list) this.ring(p, t + d, v); this.still = Math.max(this.still ?? 0, t + (SMALL[kind] ?? list.at(-1)[1] + 0.5));
  }
}
export const LOUD = 0.46; // all parts together stay well below the point where it would distort (test)
