// The land: islands of green hills with sea between them. Pure arithmetic, the same number always gives the same land.
// Heights are in units, 40 units are one metre. The sea lies at 0.
export const SEA = 0, DEEP = -400;

export function dice(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const STEEP = 0.52; // drop by width of a hillside at most: about 55 degrees in its middle

// A hillside is two arcs of a circle that touch: a round bowl below and a tighter dome on top.
// share = how much of it belongs to the bowl. High share: a deep round bowl with a sharp lip that throws you into the air.
export function side(a, b, share) {
  const w = b.x - a.x, h = Math.abs(b.y - a.y), down = b.y < a.y, turn = 2 * Math.atan2(h, w), R = w / Math.max(1e-6, Math.sin(turn)), low = R * share;
  return { a, b, down, low, top: R - low, reach: low * Math.sin(turn), flat: h < 0.5 };
}

// The land is made of figures, never the same one twice in a row. Each gives pairs [width down, depth, width up, height, share of the bowl].
// "to" are heights above the sea, so an island neither sinks nor climbs away.
const FIGURES = {
  bowl:    r => [{ down: 350 + 120 * r(), low: 34 + 10 * r(), up: 370 + 100 * r(), high: 282 + 66 * r(), share: 0.7 }],                       // one big round bowl
  wave:    r => [{ down: 260 + 60 * r(), low: 44 + 34 * r(), up: 250 + 60 * r(), high: 206 + 50 * r(), share: 0.66 }],                          // an ordinary one
  hops:    r => { const y = 84 + 26 * r(); return Array.from({ length: 2 + Math.floor(r() * 2) }, (_, i) => ({ down: (i ? 124 : 210) + 34 * r(), low: y - 12 * i, up: 124 + 34 * r(), high: y + 58 + 22 * r() - 10 * i, share: 0.6 })); }, // small round bumps
  kicker:  r => [{ down: 300 + 80 * r(), low: 40 + 12 * r(), up: 220 + 40 * r(), high: 152 + 30 * r(), share: 0.8 }],                          // long way down, short steep lip
  stairs:  r => [{ down: 150 + 40 * r(), low: 238 + 16 * r(), up: 104 + 24 * r(), high: 272 + 10 * r(), share: 0.58 }, { down: 220 + 40 * r(), low: 146 + 14 * r(), up: 108 + 24 * r(), high: 184 + 10 * r(), share: 0.6 }, { down: 270, low: 36 + 10 * r(), up: 320 + 60 * r(), high: 216 + 50 * r(), share: 0.7 }], // down in steps, only from a high top
  peak:    r => [{ down: 220 + 60 * r(), low: 60 + 20 * r(), up: 470 + 60 * r(), high: 336 + 30 * r(), share: 0.6 }],                         // up to a high top, the next figure begins with the way down
  twins:   r => [{ down: 250 + 50 * r(), low: 52 + 12 * r(), up: 236 + 40 * r(), high: 158 + 20 * r(), share: 0.68 }, { down: 236 + 40 * r(), low: 48 + 12 * r(), up: 330 + 60 * r(), high: 246 + 40 * r(), share: 0.68 }], // a low one and a high one
};
const COAST = 500; // from the water up to the first top: gentle, because this is where one lands after the sea
const FIRST = ['bowl', 'wave', 'hops', 'bowl', 'kicker', 'peak', 'stairs', 'twins']; // the first island shows them gently, one after the other
const NAMES = Object.keys(FIGURES);

// One island: tops and bottoms, joined by round hillsides, and a ramp at the end.
export function island(seed, n, x0) {
  const r = dice(seed * 7919 + n * 104729 + 17), keys = [{ x: x0, y: -30 }], sides = []; let x = x0 + COAST, y = 236, before = '';
  const add = (w, to, share) => { const a = keys[keys.length - 1], h = clamp(Math.abs(to - y), 0, w * STEEP); y += Math.sign(to - y) * h; x += w; const b = { x, y }; keys.push(b); sides.push(side(a, b, share)); };
  keys.push({ x, y }); sides.push(side(keys[0], keys[1], 0.42));
  const liked = NAMES[Math.floor(r() * NAMES.length)], list = n === 1 ? FIRST : Array.from({ length: 7 + Math.min(3, n >> 1) }, () => null); // every island likes one figure more than the others
  list.forEach((name, i) => {
    while (!name || name === before) { name = r() < 0.2 ? liked : NAMES[Math.floor(r() * NAMES.length)]; if (name === 'peak' && i === list.length - 1) name = null; if (name === 'stairs' && y < 285) name = before === 'peak' ? null : 'peak'; }
    before = name; for (const f of FIGURES[name](r)) { const need = Math.max(24, y - f.low); add(Math.max(f.down * (need > 190 ? 1.12 : 1), need / STEEP), y - need, f.share); add(f.up, Math.max(y + 24, f.high), f.share); }
  });
  const rest = Math.max(80, y - 46); add(Math.max(330, rest / STEEP), y - rest, 0.68); // down to the foot of the ramp
  // clouds hang where a good jump gets to
  const clouds = []; for (let cx = x0 + 1050 + 300 * r(); cx < x - 200; cx += 560 + 520 * r()) clouds.push({ x: cx, y: 412 + 140 * r(), r: 0.85 + 0.35 * r(), id: `${n}/${clouds.length}` });
  const end = x + 270, top = y + 128; // the ramp grows steeper up to its edge
  return { n, x0, end, clouds, foot: { x, y }, top, keys, sides, next: end + 370 + 40 * Math.min(6, n) + 80 * r() };
}

export class Land {
  constructor(seed) { this.seed = seed; this.isles = []; }
  isle(n) { while (this.isles.length < n) { const last = this.isles[this.isles.length - 1]; this.isles.push(island(this.seed, this.isles.length + 1, last ? last.next : -COAST)); } return this.isles[n - 1]; } // counted from 1
  at(x) { // the island whose stretch, sea behind it included, holds x
    let k = this.near ?? 1; while (x >= this.isle(k).next) k++; while (k > 1 && x < this.isle(k).x0) k--; this.near = k; return this.isle(k);
  }
  // Height and slope of the ground, or null over open sea
  ground(x, out = {}) {
    const q = this.at(x); if (x > q.end || x < q.x0) return null;
    if (x >= q.foot.x) { const w = q.end - q.foot.x, u = (x - q.foot.x) / w, h = q.top - q.foot.y; out.y = q.foot.y + h * u * u; out.s = 2 * h * u / w; return out; }
    const k = q.sides; let lo = 0, hi = k.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (k[mid].b.x < x) lo = mid + 1; else hi = mid; }
    const { a, b, down, low, top, reach, flat } = k[lo]; if (flat) { out.y = a.y; out.s = 0; return out; }
    const u = down ? b.x - x : x - a.x, foot = down ? b.y : a.y, head = down ? a.y : b.y, sign = down ? -1 : 1; // u counts from the bottom of the bowl
    if (u <= reach) { const d = Math.sqrt(low * low - u * u); out.y = foot + low - d; out.s = sign * u / d; } else { const v = b.x - a.x - u, d = Math.sqrt(top * top - v * v); out.y = head - top + d; out.s = sign * v / d; } return out;
  }
}
