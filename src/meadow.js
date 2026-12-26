// The hills. A piece of land is painted once and then only copied, so riding stays smooth. How each landscape looks is written in lands.js.
import { dice } from './hills.js';
import { canvas, mix, oval } from './art.js';
import { palette } from './lands.js';
import { SMALL, TALL } from './plants.js';

// Here and there flowers stand close together, a patch of about 200 units, in between there are fewer of them. X = the place counted from the very beginning; 1 = right in the middle
const PATCH = 720;
export const bloom = (seed, X) => { const k = Math.floor(X / PATCH), r = dice(seed * 41 + k * 5231 + 7); if (r() > 0.6) return 0; const half = 80 + 60 * r(), mid = (k + 0.25 + 0.5 * r()) * PATCH; return Math.max(0, 1 - ((X - mid) / half) ** 2); };
export const WIDE = 300, HIGH = 670, LOW = -130; // one piece, in units: how wide, up to which height, down to where only the deepest colour goes on
const DEPTH = [0, 18, 46, 84, 138, 210]; // where the stripes of the hillside begin, below its edge
// Things stand at fixed places, given by the number of the land and the place itself
const place = (seed, k) => dice(seed * 31 + k * 7877 + 3);
const edgeOf = (x, d) => x + Math.sin(d * 0.034 + 1) * 24 + Math.sin(d * 0.083) * 9; // the border between two landscapes winds down through the hill

// Paints the piece from k * WIDE on, S = points of the picture per unit. It pauses at every yield, so a phone can spread the work over many pictures
export function* painting(land, k, S) {
  const x0 = k * WIDE, cv = canvas((WIDE + 1) * S, (HIGH - LOW) * S), c = cv.getContext('2d'); c.scale(S, S); c.translate(-x0, HIGH); // y down from here on: -height
  const a = x0 - 6, b = x0 + WIDE + 6, one = land.at(x0 - 70), two = land.at(x0 + WIDE + 70), next = two.id !== one.id || two.i !== one.i, border = next ? land.isle(two.n > one.n + 1 ? one.n + 1 : two.n).x0 : null;
  if (!next || border > x0 - 40) yield* paint(c, land, one, a, b, -1e9, next ? border : 1e9);
  if (next && border < x0 + WIDE + 40) { c.save(); c.beginPath(); c.moveTo(b + 40, -HIGH); for (let d = -HIGH; d <= -LOW; d += 8) c.lineTo(edgeOf(border, d), d); c.lineTo(b + 40, -LOW); c.closePath(); c.clip(); yield* paint(c, land, two, a, b, border, 1e9); c.restore(); }
  cv.low = [[x0, palette(border != null && edgeOf(border, 0) <= x0 ? two.look : one.look, border != null && edgeOf(border, 0) <= x0 ? two.i : one.i).ground[5]]]; if (next) { const x = edgeOf(border, 0); if (x > x0 && x < x0 + WIDE) cv.low.push([x, palette(two.look, two.i).ground[5]]); } return cv; // what goes on below it
}
function* paint(c, land, part, a, b, from, to) { // one landscape from a to b; nothing big grows close to its border
  const look = part.look, g = palette(look, part.i), M = land.moved, grass = look.top === 'grass', at = x => land.ground(x), hill = x => at(x).y, first = Math.floor((a + M) / 26) - 3, last = Math.ceil((b + M) / 26) + 3, fine = (x, d = 34) => x > from + d && x < to - d;
  for (let i = first; i <= last; i++) { const r = place(land.seed, i), x = i * 26 + r() * 22 - M; if (r() < (look.dense ?? 0.095) && fine(x, 60) && Math.abs(at(x).s) < 1.15) { const kind = look.tall[Math.floor(r() * look.tall.length)]; TALL[kind](c, x, -hill(x), 1.2 + 0.5 * r(), r, g); } }
  yield;
  // stripes along the hillside, flatter the deeper they lie; each measured straight away from the slope, so bowls stay round
  for (let j = 0; j < DEPTH.length; j++) { const d = DEPTH[j], flat = d / 520, y = x => { const q = at(x); return -(mix(q.y - d * (1 + Math.min(0.7, Math.hypot(1, q.s) - 1) * (1 - j / 5.5)), 140 - d * 0.5, flat)); }; c.fillStyle = g.ground[j]; c.beginPath(); c.moveTo(a - 12, -LOW + 2); for (let x = a - 12; x <= b + 12; x += 3) c.lineTo(x, y(x)); c.lineTo(b + 12, -LOW + 2); c.closePath(); c.fill(); if (j && grass) blades(c, land.seed + j, a, b, y, 5.5, 3 + j, 4.4, M); yield; }
  for (let i = first; i <= last; i++) { const r = place(land.seed + 5, i); for (let m = 0; m < 4; m++) { const x = i * 26 + r() * 26 - M, d = 26 + r() * 210, y = -(hill(x) - d), chance = r(); if (x < a - 4 || x > b + 4 || y > -LOW - 4) continue; if (chance < 0.62) marks[look.top](c, x, y, g, d, r); else if (fine(x, 8) && (grass || chance > 0.86)) SMALL[g.small[m % 3]](c, x, y, 0.72, r); } }
  yield;
  const top = x => -hill(x), plants = function* (many) { for (let i = first; i <= last; i++) { if (i % 5 === 0) yield; const r = place(land.seed + 9, i); for (let m = 0; m < 2; m++) { const x = i * 26 + r() * 26 - M; if (r() < many && fine(x, 12)) SMALL[g.small[Math.floor(r() * 3)]](c, x, -hill(x) + 2, 1.05, r); }
    if (look.bloom) { const d = place(land.seed + 15, i); for (let m = 0; m < 5; m++) { const x = i * 26 + (m + d()) * 5.2 - M, thick = bloom(land.seed, x + M), kind = look.bloom[Math.floor(d() * look.bloom.length)], s = 0.95 + 0.4 * d(); if (d() < thick * 1.5 && fine(x, 14)) SMALL[kind](c, x, -hill(x) + 2, s, place(land.seed + 16 + m, i)); } } } };
  if (grass) { c.fillStyle = g.ground[1]; blades(c, land.seed + 11, a, b, top, 11, 5, 2.7, M); yield; yield* plants(look.many ?? (look.bloom ? 0.26 : 0.36)); yield; c.fillStyle = g.ground[0]; blades(c, land.seed + 12, a, b, top, 8.5, 4, 2.5, M); yield; c.fillStyle = g.edge; blades(c, land.seed + 13, a, b, top, 5.6, 3.4, 3.6, M); }
  else { yield* plants(look.many ?? 0.18); yield; cover[look.top](c, a, b, hill, g, land.seed, M); }
}
// Small marks on the hillside
const marks = {
  grass: (c, x, y, g, d) => { c.strokeStyle = g.ground[Math.max(0, DEPTH.findIndex(q => q > d) - 2)] ?? g.ground[3]; c.lineWidth = 1.3; c.lineCap = 'round'; c.beginPath(); for (let q = -1; q < 2; q++) { c.moveTo(x + q * 1.6, y); c.quadraticCurveTo(x + q * 2, y - 4, x + q * 4.4, y - 7 + Math.abs(q)); } c.stroke(); },
  sand: (c, x, y, g, d, r) => { c.strokeStyle = g.ground[Math.min(5, Math.max(1, DEPTH.findIndex(q => q > d)))] ?? g.ground[5]; c.lineWidth = 1.6; c.lineCap = 'round'; const w = 8 + 9 * r(); c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w / 2, y - 4, x, y); c.quadraticCurveTo(x + w / 2, y + 4, x + w, y); c.stroke(); },
  snow: (c, x, y, g, d, r) => { c.fillStyle = '#ffffff'; const s = 1.6 + 2.6 * r(); c.beginPath(); c.moveTo(x, y - s * 1.7); c.quadraticCurveTo(x, y, x + s * 1.7, y); c.quadraticCurveTo(x, y, x, y + s * 1.7); c.quadraticCurveTo(x, y, x - s * 1.7, y); c.quadraticCurveTo(x, y, x, y - s * 1.7); c.fill(); },
  rock: (c, x, y, g, d, r) => { const w = 7 + 9 * r(), hot = r() < 0.16 && d > 40; c.strokeStyle = hot ? '#ff8a2f' : g.ground[Math.max(0, DEPTH.findIndex(q => q > d) - 2)] ?? g.ground[3]; c.lineWidth = hot ? 2 : 1.6; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w * 0.3, y - 4 - 3 * r()); c.lineTo(x + w * 0.2, y + 2); c.lineTo(x + w, y - 3); c.stroke(); },
  cloud: (c, x, y, g, d, r) => { if (d < 50) return; c.fillStyle = '#ffffff'; c.globalAlpha = 0.6; const s = 5 + 6 * r(); oval(c, x, y, s * 1.7, s * 0.5); c.fill(); oval(c, x - s * 0.3, y - s * 0.4, s * 0.8, s * 0.6); c.fill(); c.globalAlpha = 1; },
  icing: (c, x, y, g, d, r) => { if (d < 40) return; c.fillStyle = g.ground[Math.min(5, Math.max(2, DEPTH.findIndex(q => q > d)))] ?? g.ground[5]; oval(c, x, y, 2 + 2.4 * r(), 1.4 + 1.4 * r()); c.fill(); },
};
// What lies on top where no grass grows
const band = (c, a, b, y0, y1) => { c.beginPath(); c.moveTo(a - 14, y0(a - 14)); for (let x = a - 14; x <= b + 14; x += 3) c.lineTo(x, y0(x)); for (let x = b + 14; x >= a - 14; x -= 3) c.lineTo(x, y1(x)); c.closePath(); c.fill(); };
const drips = (seed, wide, low, more) => x => { const i = Math.floor(x / wide), r = place(seed, i)(), u = x / wide - i; return low + more * (0.35 + r) * Math.sqrt(Math.max(0, 1 - (2 * u - 1) * (2 * u - 1))); }; // round tongues side by side
const cover = {
  rock: (c, a, b, hill, g, seed, M) => { c.fillStyle = g.edge; c.beginPath(); c.moveTo(a - 14, -hill(a - 14) + 8); for (let i = Math.floor((a + M) / 9) - 2; i <= (b + M) / 9 + 2; i++) { const r = place(seed + 24, i), x = i * 9 - M; c.lineTo(x, -hill(x) - 1 - 3.4 * r()); } for (let x = b + 14; x >= a - 14; x -= 6) c.lineTo(x, -hill(x) + 4.5); c.closePath(); c.fill(); },
  cloud: (c, a, b, hill, g, seed, M) => { const bumps = (w, up, q, s) => { c.fillStyle = q; for (let i = Math.floor((a + M) / w) - 2; i <= (b + M) / w + 2; i++) { const r = place(seed + s, i), x = i * w + r() * w * 0.3 - M, R = w * (0.62 + 0.3 * r()); oval(c, x, -hill(x) + R * 0.45 - up, R, R * 0.72); c.fill(); } }; bumps(24, 4, g.ground[1], 25); bumps(19, 1, '#ffffff', 26); },
  sand: (c, a, b, hill, g, seed, M) => { c.fillStyle = g.edge; band(c, a, b, x => -hill(x), x => -hill(x) + 4 + Math.sin((x + M) * 0.06) * 1.2); },
  snow: (c, a, b, hill, g, seed, M) => { const d = drips(seed + 21, 27, 7, 11); c.fillStyle = '#ffffff'; band(c, a, b, x => -hill(x) - 1.5, x => -hill(x) + d(x + M)); },
  icing: (c, a, b, hill, g, seed, M) => { const d = drips(seed + 22, 21, 9, 21); c.fillStyle = g.ground[0]; band(c, a, b, x => -hill(x) - 1.5, x => -hill(x) + d(x + M)); c.fillStyle = g.edge; band(c, a, b, x => -hill(x) - 1.5, x => -hill(x) + 2.4); for (let i = Math.floor((a + M) / 13) - 1; i <= (b + M) / 13 + 1; i++) { const r = place(seed + 23, i), x = i * 13 + r() * 11 - M, y = -hill(x) + 6 + r() * 6; c.save(); c.translate(x, y); c.rotate(r() * 3); c.fillStyle = ['#ffffff', '#ffd23f', '#5bb8ee', '#7fd18a', '#f0485f'][Math.floor(r() * 5)]; c.fillRect(-2.6, -0.9, 5.2, 1.8); c.restore(); } },
};
// A row of grass blades in one stroke of the brush. All stand at fixed places, so neighbouring pieces fit together
export function blades(c, seed, a, b, y, high, lean, step, M = 0) { // M = how far the land was pulled back
  c.beginPath(); for (let i = Math.floor((a + M) / step) - 1; i * step <= b + M + step; i++) { const q = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453, r = q - Math.floor(q), p = Math.sin(i * 269.5 + seed * 183.3) * 28001.83, s = p - Math.floor(p); const x = i * step + s * step * 0.7 - M, Y = y(x) + 2.5, h = high * (0.55 + 0.75 * r) + 2.5, l = (s - 0.42) * lean * 2, w = 1.15 + 0.5 * r;
    c.moveTo(x - w, Y); c.quadraticCurveTo(x - w * 0.4 + l * 0.2, Y - h * 0.6, x + l, Y - h); c.quadraticCurveTo(x + w * 0.9 + l * 0.2, Y - h * 0.5, x + w, Y); c.closePath(); } c.fill();
}

export class Meadow {
  constructor(land) { this.land = land; this.pieces = new Map(); this.job = null; }
  pull(dx) { this.pieces = new Map([...this.pieces].map(([k, q]) => { q.low.forEach(l => { l[0] -= dx; }); return [k - dx / WIDE, q]; })); this.job = null; }
  size(S) { if (S !== this.S) { this.S = S; this.pieces.clear(); this.job = null; } }
  work(k, until) { // goes on with piece k, at the latest until that time; true once it hangs ready
    if (this.pieces.has(k)) return true; if (this.job?.k !== k) this.job = { k, hand: painting(this.land, k, this.S) };
    for (;;) { const step = this.job.hand.next(); if (step.done) { this.pieces.set(k, step.value); this.job = null; return true; } if (performance.now() >= until) return false; }
  }
  draw(c, left, right, deep) { // world units, y up already turned over; deep = how far below the foot of the hills the picture goes
    const a = Math.floor(left / WIDE), b = Math.floor(right / WIDE); for (let k = a; k <= b; k++) { this.work(k, Infinity); const q = this.pieces.get(k), end = (k + 1) * WIDE + 1; q.low.forEach(([x, col], i) => { c.fillStyle = col; c.fillRect(x, -LOW - 1, (q.low[i + 1]?.[0] ?? end) - x, deep); }); c.drawImage(q, k * WIDE, -HIGH, WIDE + 1, HIGH - LOW); }
    const until = performance.now() + 1.6; for (let k = b + 1; k <= b + 5; k++) if (!this.work(k, until) || performance.now() >= until) break; // what comes next, a little in every picture
    for (const k of this.pieces.keys()) if (k < a - 1 || k > b + 7) this.pieces.delete(k);
  }
}
