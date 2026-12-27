// The sound of the notes and the finished music, as plain numbers without a browser. Everything is worked out beforehand in small steps,
// so that later nothing but ready pieces has to be played: no crackling and no stutter, however busy the phone is.
import { DAY, SLEEP } from './tune.js';
import { dice } from './hills.js';
export const RATE = 32000;
const hz = p => 440 * Math.pow(2, (p - 69) / 12), TAU = Math.PI * 2;
const VOICES = { // overtone, loudness, how fast it fades; rise = seconds until it is fully there, never at once, that would crack
  harp: { rise: 0.004, long: 2.1, parts: [1, 2, 3, 4, 5, 6, 7, 8].map(k => [k * Math.sqrt(1 + 0.00016 * k * k), Math.abs(Math.sin(k * 0.95)) / Math.pow(k, 1.6), 1.5 + 0.75 * k]) },
  box: { rise: 0.012, long: 1.7, parts: [[1, 1, 2.9], [2, 0.16, 5], [3.01, 0.04, 9]] }, // round and soft, nothing that tinkles
};
const smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * u);
// One plucked note. Each overtone is a fading sine, carried on from two values to the next
export function* pluck(kind, p) {
  const v = VOICES[kind], n = Math.floor(RATE * v.long), q = new Float32Array(n), f = hz(p); let sum = 0;
  for (const [m, loud, fade] of v.parts) { const w = TAU * f * m / RATE; if (w > 2.6) continue; const d = Math.exp(-fade * Math.pow(f / 260, 0.35) / RATE), a = 2 * Math.cos(w) * d, b = d * d; let y1 = 0, y0 = Math.sin(w) * loud; sum += loud; for (let k = 1; k < n; k++) { q[k] += y0; const y = a * y0 - b * y1; y1 = y0; y0 = y; } yield; }
  const rise = v.rise * RATE, fall = 0.3 * RATE; for (let k = 0; k < n; k++) q[k] *= smooth(k / rise) * smooth((n - 1 - k) / fall) / sum * 1.5; return q;
}
// A soft blown note for the second time round, it swells and fades with its length
export function* blow(p, beats, pace) {
  const n = Math.floor(RATE * (beats * pace + 0.28)), q = new Float32Array(n), w = TAU * hz(p) / RATE, rise = 0.07 * RATE, fall = 0.3 * RATE; let a = 0;
  for (let k = 0; k < n; k++) { a += w * (1 + 0.0035 * smooth(k / RATE * 2 - 0.4) * Math.sin(k / RATE * TAU * 4.8)); q[k] = (Math.sin(a) + 0.2 * Math.sin(2 * a) + 0.07 * Math.sin(3 * a)) * 0.6 * smooth(k / rise) * smooth((n - 1 - k) / fall); if (k % 16384 === 0) yield; } return q;
}
// A small hall: eight echoes that feed each other, two ears hear them a little differently
const WAYS = [907, 1033, 1171, 1301, 1433, 1559, 1693, 1861];
export function* hall(q, wet = 0.13, tail = 1.1) {
  const n = q.length + Math.floor(RATE * tail), L = new Float32Array(n), R = new Float32Array(n), lines = WAYS.map(l => new Float32Array(l)), at = WAYS.map(() => 0), low = WAYS.map(() => 0), keep = WAYS.map(l => Math.pow(10, -3 * l / RATE / 1.25)), end = 0.25 * RATE;
  for (let k = 0; k < n; k++) { const dry = k < q.length ? q[k] : 0; let sum = 0, l = 0, r = 0; const out = OUT; for (let i = 0; i < 8; i++) { const v = lines[i][at[i]]; low[i] += (v - low[i]) * 0.55; out[i] = low[i]; sum += low[i]; if (i & 1) r += v; else l += v; } sum *= 0.25; for (let i = 0; i < 8; i++) { lines[i][at[i]] = dry * 0.5 + (out[i] - sum) * keep[i]; if (++at[i] === WAYS[i]) at[i] = 0; }
    const s = smooth((n - 1 - k) / end); L[k] = dry + l * wet * s; R[k] = dry + r * wet * s; if (k % 8192 === 8191) yield; }
  return [L, R];
}
const OUT = new Float64Array(8);
// Lays notes into a round of music. What rings on past the end comes in again at the beginning, so it goes round without a seam
const lay = (into, note, at, loud) => { const n = into[0].length, two = into.length === 2; let k = Math.round(at * RATE) % n; const [a, b] = note, [x, y] = into; for (let i = 0; i < a.length; i++) { if (two) { x[k] += a[i] * loud; y[k] += b[i] * loud; } else x[k] += (a[i] + b[i]) * 0.5 * loud; if (++k === n) k = 0; } };

// The whole music: parts that run side by side and are mixed while riding. ground = harp, box and air = the tune in two voices, never both at once, glitter = with the trail, night = the lullaby
export function* music() {
  const kept = new Map(), get = function* (key, make) { if (!kept.has(key)) kept.set(key, yield* hall(yield* make())); return kept.get(key); }, pluckt = (kind, p) => get(kind + p, () => pluck(kind, p));
  const round = (beats, pace, ears) => Array.from({ length: ears }, () => new Float32Array(Math.round(beats * pace * RATE))), P = DAY.pace, out = { ground: round(DAY.beats, P, 2), box: round(DAY.beats, P, 1), air: round(DAY.beats, P, 1), glitter: round(DAY.beats, P, 1), night: round(48, SLEEP.pace, 2) };
  for (let b = 0; b < DAY.beats; b += 2) { const ch = DAY.chords[Math.floor(b / 6)], i = b % 6 / 2; lay(out.ground, yield* pluckt('harp', ch[i]), b * P, [0.24, 0.13, 0.13][i]); yield; } // three quiet notes to a bar, the rest is air
  for (const [b, p, l] of DAY.tune) { lay(out.box, yield* pluckt('box', p), b * P, 0.2); yield; lay(out.air, yield* get(`air${p}/${l}`, () => blow(p - 12, l, P)), b * P, 0.17); yield; }
  for (let bar = 0; bar < DAY.beats / 6; bar++) { lay(out.glitter, yield* pluckt('box', DAY.chords[bar][bar % 2 ? 1 : 2] + 24), (bar * 6 + 3) * P, 0.07); yield; } // with the trail one small note to a bar
  for (const [b, p] of SLEEP.tune) { lay(out.night, yield* pluckt('box', p + 12), b * SLEEP.pace, 0.2); yield; } for (const [b, p] of SLEEP.low) { lay(out.night, yield* pluckt('harp', p), b * SLEEP.pace, 0.17); yield; }
  return out;
}
// A pig that is stroked: two short soft grunts, the second a little higher. A rough buzz from the throat, rounded by the snout
export function grunt() {
  const n = Math.floor(RATE * 0.46), q = new Float32Array(n), r = dice(7); let phase = 0, wob = 0, a1 = 0, a2 = 0, b1 = 0, b2 = 0, low = 0, most = 0;
  for (const [at, long, from, to, mouth] of [[0.01, 0.14, 172, 128, 560], [0.2, 0.18, 214, 150, 690]]) for (let k = 0, m = Math.floor(long * RATE); k < m; k++) {
    const u = k / m, on = smooth(u / 0.16) * smooth((1 - u) / 0.6); wob += ((r() - 0.5) * 0.5 - wob) * 0.004; phase += (from + (to - from) * u) * (1 + wob * 3) / RATE; phase -= Math.floor(phase); const buzz = (Math.pow(1 - phase, 3) - 0.25) + (r() - 0.5) * 0.3 * (1 - phase);
    const f = mouth * (1 + 0.35 * Math.sin(u * Math.PI)), ring = (hz, wide, x, y1, y2) => { const e = Math.exp(-Math.PI * wide / RATE); return x * (1 - e) + 2 * e * Math.cos(TAU * hz / RATE) * y1 - e * e * y2; }, x = ring(f, 130, buzz, a1, a2), y = ring(f * 2.3, 260, buzz, b1, b2); a2 = a1; a1 = x; b2 = b1; b1 = y; low += (x + 0.7 * y - low) * 0.42; q[Math.floor(at * RATE) + k] = low * on;
  }
  for (const v of q) most = Math.max(most, Math.abs(v)); for (let k = 0; k < n; k++) q[k] /= most; return q;
}
export const finish = hand => { for (;;) { const s = hand.next(); if (s.done) return s.value; } }; // all at once, for the tests
