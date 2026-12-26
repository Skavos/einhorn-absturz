// The land: hills without an end and without a gap. Pure arithmetic, the same number always gives the same land.
// Heights are in units, 40 units are one metre. 0 is the foot of the hills.
import { course } from './course.js';

export function dice(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const SIZE = { big: 1.35 }; // how much bigger the figures are built than they are written down below
const STEEP = 0.52; // drop by width of a hillside at most: about 55 degrees in its middle

// A hillside is two arcs of a circle that touch: a round bowl below and a tighter dome on top.
// share = how much of it belongs to the bowl. High share: a deep round bowl with a sharp lip that throws you into the air.
export function side(a, b, share) {
  const w = b.x - a.x, h = Math.abs(b.y - a.y), down = b.y < a.y, turn = 2 * Math.atan2(h, w), R = w / Math.max(1e-6, Math.sin(turn)), low = R * share;
  return { a, b, down, low, top: R - low, reach: low * Math.sin(turn), flat: h < 0.5 };
}

// The land is made of figures, never the same one twice in a row. Each gives pairs [width down, depth, width up, height, share of the bowl].
// "to" are heights above the sea, so the land neither sinks nor climbs away.
const FIGURES = {
  bowl:    r => [{ down: 350 + 120 * r(), low: 34 + 10 * r(), up: 370 + 100 * r(), high: 282 + 66 * r(), share: 0.7 }],                       // one big round bowl
  wave:    r => [{ down: 260 + 60 * r(), low: 44 + 34 * r(), up: 250 + 60 * r(), high: 206 + 50 * r(), share: 0.66 }],                          // an ordinary one
  hops:    r => { const y = 84 + 26 * r(); return Array.from({ length: 2 + Math.floor(r() * 2) }, (_, i) => ({ down: (i ? 124 : 210) + 34 * r(), low: y - 12 * i, up: 124 + 34 * r(), high: y + 58 + 22 * r() - 10 * i, share: 0.6 })); }, // small round bumps
  kicker:  r => [{ down: 300 + 80 * r(), low: 40 + 12 * r(), up: 220 + 40 * r(), high: 152 + 30 * r(), share: 0.8 }],                          // long way down, short steep lip
  stairs:  r => [{ down: 150 + 40 * r(), low: 238 + 16 * r(), up: 104 + 24 * r(), high: 272 + 10 * r(), share: 0.58 }, { down: 220 + 40 * r(), low: 146 + 14 * r(), up: 108 + 24 * r(), high: 184 + 10 * r(), share: 0.6 }, { down: 270, low: 36 + 10 * r(), up: 320 + 60 * r(), high: 216 + 50 * r(), share: 0.7 }], // down in steps, only from a high top
  peak:    r => [{ down: 220 + 60 * r(), low: 60 + 20 * r(), up: 470 + 60 * r(), high: 336 + 30 * r(), share: 0.6 }],                         // up to a high top, the next figure begins with the way down
  twins:   r => [{ down: 250 + 50 * r(), low: 52 + 12 * r(), up: 236 + 40 * r(), high: 158 + 20 * r(), share: 0.68 }, { down: 236 + 40 * r(), low: 48 + 12 * r(), up: 330 + 60 * r(), high: 246 + 40 * r(), share: 0.68 }], // a low one and a high one
};
const FIRST = ['wave', 'bowl', 'hops', 'bowl', 'kicker', 'peak', 'stairs', 'twins']; // the first stretch shows them gently, one after the other
const NAMES = Object.keys(FIGURES);
export const TOP = 236; // where every stretch begins and ends

// One stretch: tops and bottoms, joined by round hillsides. likes = the figure this landscape has more of than others
export function stretch(seed, n, x0, likes) {
  const r = dice(seed * 7919 + n * 104729 + 17), B = SIZE.big, keys = [{ x: x0, y: TOP * B }], sides = []; let x = x0, y = TOP * B, before = '';
  const add = (w, to, share) => { const a = keys[keys.length - 1], h = clamp(Math.abs(to - y), 0, w * STEEP); y += Math.sign(to - y) * h; x += w; const b = { x, y }; keys.push(b); sides.push(side(a, b, share)); };
  const list = n === 1 ? FIRST : Array.from({ length: 8 + Math.floor(r() * 3) }, () => null);
  list.forEach((name, i) => {
    while (!name || name === before) { name = r() < 0.24 ? likes : NAMES[Math.floor(r() * NAMES.length)]; if (name === 'peak' && i === list.length - 1) name = null; if (name === 'stairs' && y < 285 * B) name = before === 'peak' ? null : 'peak'; }
    before = name; for (const f of FIGURES[name](r)) { const need = Math.max(24 * B, y - f.low * B); add(Math.max(f.down * B * (need > 190 * B ? 1.12 : 1), need / STEEP), y - need, f.share); add(f.up * B, Math.max(y + 24 * B, f.high * B), f.share); }
  });
  const low = (40 + 16 * r()) * B, down = y - low; add(Math.max(330 * B, down / STEEP), low, 0.68); add(Math.max(400 * B, (TOP * B - low) / STEEP + 1), TOP * B, 0.66);
  // clouds hang where a good jump gets to
  const clouds = []; for (let cx = x0 + (n === 1 ? 1500 : 300) + 400 * r(); cx < x - 200; cx += 760 + 640 * r()) clouds.push({ x: cx, y: 400 * B + 150 * r(), r: 0.9 + 0.4 * r(), id: `${n}/${clouds.length}` });
  return { n, x0, end: x, clouds, keys, sides };
}

export class Land {
  // first = the stretch it begins with, begin = since when it is which landscape (see course.js), moved = how far it was pulled back since
  constructor(seed, first = 1, begin) { this.seed = seed; this.first = first; this.begin = begin ?? { n: 1, id: 'wiese', i: 0 }; this.course = course(seed, this.begin); this.isles = []; this.moved = 0; }
  isle(n) { n = Math.max(n, this.first); while (this.isles.length <= n - this.first) { const k = this.first + this.isles.length, last = this.isles[this.isles.length - 1], part = this.course(k); this.isles.push(Object.assign(stretch(this.seed, k, last ? last.end : 0, part.look.likes), part)); } return this.isles[n - this.first]; } // counted from 1
  pull(dx, first) { // a ride has no end, but numbers lose their fine steps far out: so all of it moves back a good way, and what lies behind is let go
    while (this.first < first) { this.isles.shift(); this.first++; } this.near = Math.max(this.near ?? 1, this.first); this.moved += dx;
    for (const q of this.isles) { q.x0 -= dx; q.end -= dx; for (const k of q.keys) k.x -= dx; for (const k of q.clouds) k.x -= dx; }
  }
  at(x) { // the stretch that holds x
    let k = this.near ?? this.first; while (x >= this.isle(k).end) k++; while (k > this.first && x < this.isle(k).x0) k--; this.near = k; return this.isle(k);
  }
  // Height and slope of the ground. Behind the very beginning the first hill is mirrored
  ground(x, out = {}) {
    const q = this.at(x); if (x < q.x0) { this.ground(2 * q.x0 - x + 1e-6, out); out.s = -out.s; return out; }
    const k = q.sides; let lo = 0, hi = k.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (k[mid].b.x < x) lo = mid + 1; else hi = mid; }
    const { a, b, down, low, top, reach, flat } = k[lo]; if (flat) { out.y = a.y; out.s = 0; return out; }
    const u = down ? b.x - x : x - a.x, foot = down ? b.y : a.y, head = down ? a.y : b.y, sign = down ? -1 : 1; // u counts from the bottom of the bowl
    if (u <= reach) { const d = Math.sqrt(low * low - u * u); out.y = foot + low - d; out.s = sign * u / d; } else { const v = b.x - a.x - u, d = Math.sqrt(top * top - v * v); out.y = head - top + d; out.s = sign * v / d; } return out;
  }
}
