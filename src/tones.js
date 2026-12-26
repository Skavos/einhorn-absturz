// The sound of the notes and the finished music, as plain numbers without a browser. Everything is worked out beforehand in small steps,
// so that later nothing but ready pieces has to be played: no crackling and no stutter, however busy the phone is.
import { DAY, SLEEP } from './tune.js';
export const RATE = 32000;
const hz = p => 440 * Math.pow(2, (p - 69) / 12), TAU = Math.PI * 2;
const VOICES = { // overtone, loudness, how fast it fades; rise = seconds until it is fully there, never at once, that would crack
  harp: { rise: 0.004, long: 2.1, parts: [1, 2, 3, 4, 5, 6, 7, 8].map(k => [k * Math.sqrt(1 + 0.00016 * k * k), Math.abs(Math.sin(k * 0.95)) / Math.pow(k, 1.25), 1.5 + 0.75 * k]) },
  box: { rise: 0.003, long: 1.9, parts: [[1, 1, 2.6], [2, 0.26, 3.6], [3.01, 0.13, 6], [5.43, 0.06, 11]] },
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
export function* hall(q, wet = 0.2, tail = 1.1) {
  const n = q.length + Math.floor(RATE * tail), L = new Float32Array(n), R = new Float32Array(n), lines = WAYS.map(l => new Float32Array(l)), at = WAYS.map(() => 0), low = WAYS.map(() => 0), keep = WAYS.map(l => Math.pow(10, -3 * l / RATE / 1.25)), end = 0.25 * RATE;
  for (let k = 0; k < n; k++) { const dry = k < q.length ? q[k] : 0; let sum = 0, l = 0, r = 0; const out = OUT; for (let i = 0; i < 8; i++) { const v = lines[i][at[i]]; low[i] += (v - low[i]) * 0.55; out[i] = low[i]; sum += low[i]; if (i & 1) r += v; else l += v; } sum *= 0.25; for (let i = 0; i < 8; i++) { lines[i][at[i]] = dry * 0.5 + (out[i] - sum) * keep[i]; if (++at[i] === WAYS[i]) at[i] = 0; }
    const s = smooth((n - 1 - k) / end); L[k] = dry + l * wet * s; R[k] = dry + r * wet * s; if (k % 8192 === 8191) yield; }
  return [L, R];
}
const OUT = new Float64Array(8);
// Lays notes into a round of music. What rings on past the end comes in again at the beginning, so it goes round without a seam
const lay = (into, note, at, loud) => { const n = into[0].length, two = into.length === 2; let k = Math.round(at * RATE) % n; const [a, b] = note, [x, y] = into; for (let i = 0; i < a.length; i++) { if (two) { x[k] += a[i] * loud; y[k] += b[i] * loud; } else x[k] += (a[i] + b[i]) * 0.5 * loud; if (++k === n) k = 0; } };

// The whole music: parts that run side by side and are mixed while riding. ground = harp, box and air = the tune in two voices, glitter = with the trail, night = the lullaby
export function* music() {
  const kept = new Map(), get = function* (key, make) { if (!kept.has(key)) kept.set(key, yield* hall(yield* make())); return kept.get(key); }, pluckt = (kind, p) => get(kind + p, () => pluck(kind, p));
  const round = (beats, pace, ears) => Array.from({ length: ears }, () => new Float32Array(Math.round(beats * pace * RATE))), P = DAY.pace, out = { ground: round(DAY.beats, P, 2), box: round(DAY.beats, P, 1), air: round(DAY.beats, P, 1), glitter: round(DAY.beats, P, 1), night: round(48, SLEEP.pace, 2) };
  for (let b = 0; b < DAY.beats; b++) { const ch = DAY.chords[Math.floor(b / 6)], i = b % 6; lay(out.ground, yield* pluckt('harp', [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1]][i]), b * P, i ? 0.17 : 0.27); yield; }
  for (const [b, p, l] of DAY.tune) { lay(out.ground, yield* pluckt('harp', p - 12), b * P, 0.13); lay(out.box, yield* pluckt('box', p), b * P, 0.26); yield; lay(out.air, yield* get(`air${p}/${l}`, () => blow(p, l, P)), b * P, 0.2); yield; lay(out.glitter, yield* pluckt('box', p + 12), b * P, 0.1); yield; }
  for (let b = 0; b < DAY.beats; b++) for (let k = 0; k < 2; k++) { lay(out.glitter, yield* pluckt('box', DAY.chords[Math.floor(b / 6)][(b % 6 + k) % 3] + 36), (b + k / 2) * P, 0.05); yield; }
  for (const [b, p] of SLEEP.tune) { lay(out.night, yield* pluckt('box', p + 12), b * SLEEP.pace, 0.28); yield; } for (const [b, p] of SLEEP.low) { lay(out.night, yield* pluckt('harp', p), b * SLEEP.pace, 0.22); yield; }
  return out;
}
export const finish = hand => { for (;;) { const s = hand.next(); if (s.done) return s.value; } }; // all at once, for the tests
