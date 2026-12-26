// The hills. A piece of land is painted once and then only copied, so riding stays smooth. How each landscape looks is written in lands.js.
import { dice } from './hills.js';
import { canvas, mix, oval } from './art.js';
import { isleOf } from './lands.js';
import { SMALL, TALL } from './plants.js';

export const WIDE = 300, HIGH = 500, LOW = -8; // one piece, in units: how wide, up to which height, down to where the sea covers it
const DEPTH = [0, 15, 36, 64, 104, 156]; // where the stripes of the hillside begin, below its edge
// Things stand at fixed places, given by the number of the land and the place itself
const place = (seed, k) => dice(seed * 31 + k * 7877 + 3);

// Paints the piece from k * WIDE on, S = points of the picture per unit. It pauses at every yield, so a phone can spread the work over many pictures
export function* painting(land, k, S, look) {
  const x0 = k * WIDE, cv = canvas((WIDE + 1) * S, (HIGH - LOW) * S), c = cv.getContext('2d'), grass = look.top === 'grass'; c.scale(S, S); c.translate(-x0, HIGH); // y down from here on: -height
  const spots = []; for (let x = x0 - 60; x <= x0 + WIDE + 60; x += 4) { const g = land.ground(x); spots.push(g ? { x, n: land.at(x).n } : null); }
  // stretches of land inside this piece; there can be the end of one island and the beginning of the next
  let run = []; const runs = []; for (const q of spots) { if (q && (!run.length || run[0].n === q.n)) run.push(q); else { if (run.length > 1) runs.push(run); run = q ? [q] : []; } } if (run.length > 1) runs.push(run);
  for (const stretch of runs) {
    const isle = land.isle(stretch[0].n), g = isleOf(look, isle.n), a = Math.max(stretch[0].x, isle.x0), b = Math.min(stretch[stretch.length - 1].x, isle.end), at = x => land.ground(Math.max(isle.x0, Math.min(isle.end, x))), hill = x => at(x).y;
    const first = Math.floor(a / 26) - 3, last = Math.ceil(b / 26) + 3, fine = x => x > isle.x0 + 150 && x < isle.foot.x - 30;
    for (let i = first; i <= last; i++) { const r = place(land.seed, i), x = i * 26 + r() * 22; if (r() < 0.085 && fine(x - 40) && fine(x + 40)) { const kind = look.tall[Math.floor(r() * look.tall.length)]; TALL[kind](c, x, -hill(x), 0.8 + 0.45 * r(), r, g); } }
    yield;
    c.save(); c.beginPath(); c.rect(a - (a > isle.x0 ? 0 : 10), -HIGH, b - a + (b < isle.end ? 0 : 10) + 10, HIGH - LOW); c.clip();
    // stripes along the hillside, flatter the deeper they lie; each measured straight away from the slope, so bowls stay round
    for (let j = 0; j < DEPTH.length; j++) { const d = DEPTH[j], flat = d / 390, y = x => { const q = at(x); return -(mix(q.y - d * Math.min(1.7, Math.hypot(1, q.s)), 110 - d * 0.5, flat)); }; c.fillStyle = g.ground[j]; c.beginPath(); c.moveTo(a - 12, -LOW + 2); for (let x = a - 12; x <= b + 12; x += 3) c.lineTo(x, y(x)); c.lineTo(b + 12, -LOW + 2); c.closePath(); c.fill(); if (j && grass) blades(c, land.seed + j, a, b, y, 5.5, 3 + j, 4.4); yield; }
    for (let i = first; i <= last; i++) { const r = place(land.seed + 5, i); for (let m = 0; m < 3; m++) { const x = i * 26 + r() * 26, d = 26 + r() * 130, y = -(hill(x) - d), chance = r(); if (x < a - 4 || x > b + 4 || y > 6) continue; if (chance < 0.62) marks[look.top](c, x, y, g, d, r); else if (fine(x) && (grass || chance > 0.86)) SMALL[g.small[m]](c, x, y, 0.72, r); } }
    yield;
    c.restore();
    c.save(); if (b >= isle.end - 1) { c.beginPath(); c.rect(a - 20, -HIGH, isle.end - a + 24, HIGH - LOW); c.clip(); }
    const top = x => -hill(x), plants = many => { for (let i = first; i <= last; i++) { const r = place(land.seed + 9, i); for (let m = 0; m < 2; m++) { const x = i * 26 + r() * 26; if (r() < many && fine(x)) SMALL[g.small[Math.floor(r() * 3)]](c, x, -hill(x) + 2, 1.05, r); } } };
    if (grass) { c.fillStyle = g.ground[1]; blades(c, land.seed + 11, a, b, top, 11, 5, 2.7); yield; plants(look.id === 'herbst' ? 0.2 : 0.36); yield; c.fillStyle = g.ground[0]; blades(c, land.seed + 12, a, b, top, 8.5, 4, 2.5); yield; c.fillStyle = g.edge; blades(c, land.seed + 13, a, b, top, 5.6, 3.4, 3.6); }
    else { plants(look.top === 'icing' ? 0.2 : 0.17); yield; cover[look.top](c, a, b, hill, g, land.seed); }
    c.restore();
  }
  return cv;
}
// Small marks on the hillside
const marks = {
  grass: (c, x, y, g, d) => { c.strokeStyle = g.ground[Math.max(0, DEPTH.findIndex(q => q > d) - 2)] ?? g.ground[3]; c.lineWidth = 1.3; c.lineCap = 'round'; c.beginPath(); for (let q = -1; q < 2; q++) { c.moveTo(x + q * 1.6, y); c.quadraticCurveTo(x + q * 2, y - 4, x + q * 4.4, y - 7 + Math.abs(q)); } c.stroke(); },
  sand: (c, x, y, g, d, r) => { c.strokeStyle = g.ground[Math.min(5, Math.max(1, DEPTH.findIndex(q => q > d)))] ?? g.ground[5]; c.lineWidth = 1.6; c.lineCap = 'round'; const w = 8 + 9 * r(); c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w / 2, y - 4, x, y); c.quadraticCurveTo(x + w / 2, y + 4, x + w, y); c.stroke(); },
  snow: (c, x, y, g, d, r) => { c.fillStyle = '#ffffff'; const s = 1.6 + 2.6 * r(); c.beginPath(); c.moveTo(x, y - s * 1.7); c.quadraticCurveTo(x, y, x + s * 1.7, y); c.quadraticCurveTo(x, y, x, y + s * 1.7); c.quadraticCurveTo(x, y, x - s * 1.7, y); c.quadraticCurveTo(x, y, x, y - s * 1.7); c.fill(); },
  icing: (c, x, y, g, d, r) => { if (d < 40) return; c.fillStyle = g.ground[Math.min(5, Math.max(2, DEPTH.findIndex(q => q > d)))] ?? g.ground[5]; oval(c, x, y, 2 + 2.4 * r(), 1.4 + 1.4 * r()); c.fill(); },
};
// What lies on top where no grass grows
const band = (c, a, b, y0, y1) => { c.beginPath(); c.moveTo(a - 14, y0(a - 14)); for (let x = a - 14; x <= b + 14; x += 3) c.lineTo(x, y0(x)); for (let x = b + 14; x >= a - 14; x -= 3) c.lineTo(x, y1(x)); c.closePath(); c.fill(); };
const drips = (seed, wide, low, more) => x => { const i = Math.floor(x / wide), r = place(seed, i)(), u = x / wide - i; return low + more * (0.35 + r) * Math.sqrt(Math.max(0, 1 - (2 * u - 1) * (2 * u - 1))); }; // round tongues side by side
const cover = {
  sand: (c, a, b, hill, g) => { c.fillStyle = g.edge; band(c, a, b, x => -hill(x), x => -hill(x) + 4 + Math.sin(x * 0.06) * 1.2); },
  snow: (c, a, b, hill, g, seed) => { const d = drips(seed + 21, 27, 7, 11); c.fillStyle = '#ffffff'; band(c, a, b, x => -hill(x) - 1.5, x => -hill(x) + d(x)); },
  icing: (c, a, b, hill, g, seed) => { const d = drips(seed + 22, 21, 9, 21); c.fillStyle = g.ground[0]; band(c, a, b, x => -hill(x) - 1.5, x => -hill(x) + d(x)); c.fillStyle = g.edge; band(c, a, b, x => -hill(x) - 1.5, x => -hill(x) + 2.4); for (let i = Math.floor(a / 13) - 1; i <= b / 13 + 1; i++) { const r = place(seed + 23, i), x = i * 13 + r() * 11, y = -hill(x) + 6 + r() * 6; c.save(); c.translate(x, y); c.rotate(r() * 3); c.fillStyle = ['#ffffff', '#ffd23f', '#5bb8ee', '#7fd18a', '#f0485f'][Math.floor(r() * 5)]; c.fillRect(-2.6, -0.9, 5.2, 1.8); c.restore(); } },
};
// A row of grass blades in one stroke of the brush. All stand at fixed places, so neighbouring pieces fit together
export function blades(c, seed, a, b, y, high, lean, step) {
  c.beginPath(); for (let i = Math.floor(a / step) - 1; i * step <= b + step; i++) { const q = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453, r = q - Math.floor(q), p = Math.sin(i * 269.5 + seed * 183.3) * 28001.83, s = p - Math.floor(p); const x = i * step + s * step * 0.7, Y = y(x) + 2.5, h = high * (0.55 + 0.75 * r) + 2.5, l = (s - 0.42) * lean * 2, w = 1.15 + 0.5 * r;
    c.moveTo(x - w, Y); c.quadraticCurveTo(x - w * 0.4 + l * 0.2, Y - h * 0.6, x + l, Y - h); c.quadraticCurveTo(x + w * 0.9 + l * 0.2, Y - h * 0.5, x + w, Y); c.closePath(); } c.fill();
}

export class Meadow {
  constructor(land, look) { this.land = land; this.look = look; this.pieces = new Map(); this.job = null; }
  size(S) { if (S !== this.S) { this.S = S; this.pieces.clear(); this.job = null; } }
  work(k, until) { // goes on with piece k, at the latest until that time; true once it hangs ready
    if (this.pieces.has(k)) return true; if (this.job?.k !== k) this.job = { k, hand: painting(this.land, k, this.S, this.look) };
    for (;;) { const step = this.job.hand.next(); if (step.done) { this.pieces.set(k, step.value); this.job = null; return true; } if (performance.now() >= until) return false; }
  }
  draw(c, left, right) { // world units, y up already turned over
    const a = Math.floor(left / WIDE), b = Math.floor(right / WIDE); for (let k = a; k <= b; k++) { this.work(k, Infinity); c.drawImage(this.pieces.get(k), k * WIDE, -HIGH, WIDE + 1, HIGH - LOW); }
    const until = performance.now() + 1.6; for (let k = b + 1; k <= b + 5; k++) if (!this.work(k, until) || performance.now() >= until) break; // what comes next, a little in every picture
    for (const k of this.pieces.keys()) if (k < a - 1 || k > b + 7) this.pieces.delete(k);
  }
}
