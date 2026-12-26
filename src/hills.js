// The land: islands of green hills with sea between them. Pure arithmetic, the same number always gives the same land.
// Heights are in units, 40 units are one metre. The sea lies at 0.
export const SEA = 0, DEEP = -400;

export function dice(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const STEEPEST = 1.02; // slope in the middle of a hillside, a little over 45 degrees

// How the hills of an island look: the first ones even and wide, later ones uneven, with small bumps in between.
export function manner(n) {
  const t = clamp((n - 1) / 6, 0, 1);
  return { half: [236 - 44 * t, 262 + 34 * t], drop: [112 - 34 * t, 132 + 34 * t], bump: n < 3 ? 0 : 0.1 + 0.16 * t, long: n < 2 ? 0 : 0.1, hills: 11 + Math.min(4, n) };
}

// One island: key points, joined by half a cosine each, and a ramp at the end.
export function island(seed, n, x0) {
  const r = dice(seed * 7919 + n * 104729 + 17), m = manner(n), between = ([a, b]) => a + (b - a) * r();
  const keys = [{ x: x0, y: -70 }]; let x = x0 + 330, y = 236; keys.push({ x, y });
  for (let i = 0; i < m.hills; i++) {
    const last = i === m.hills - 1; let half = between(m.half), drop = between(m.drop);
    if (r() < m.bump && i > 1 && !last) { half = 118 + 40 * r(); drop = 34 + 22 * r(); } // a small one, over before you know it
    else if (r() < m.long && i > 1 && !last) { half *= 1.28; drop *= 1.25; } // a long slide
    drop = Math.min(drop, half * STEEPEST * 2 / Math.PI); if (last) { half = 300; drop = Math.max(140, y - 48); }
    x += half; y = Math.max(44, y - drop); keys.push({ x, y }); if (last) break;
    const rise = clamp(between(m.half) * (drop < 60 ? 0.55 : 1), 110, 320), to = clamp(y + drop + (r() - 0.45) * 40, y + 30, 268);
    x += rise; y = Math.min(to, y + rise * STEEPEST * 2 / Math.PI); keys.push({ x, y });
  }
  // clouds hang where a good jump gets to
  const clouds = []; for (let cx = x0 + 800 + 300 * r(); cx < x - 200; cx += 560 + 520 * r()) clouds.push({ x: cx, y: 350 + 120 * r(), r: 0.85 + 0.35 * r(), id: `${n}/${clouds.length}` });
  const end = x + 250, top = y + 112; // the ramp grows steeper up to its edge
  const gap = 430 + 45 * Math.min(6, n) + 80 * r();
  return { n, x0, end, clouds, foot: { x, y }, top, keys, next: end + gap };
}

export class Land {
  constructor(seed) { this.seed = seed; this.isles = []; }
  isle(n) { while (this.isles.length < n) { const last = this.isles[this.isles.length - 1]; this.isles.push(island(this.seed, this.isles.length + 1, last ? last.next : -330)); } return this.isles[n - 1]; } // counted from 1
  at(x) { // the island whose stretch, sea behind it included, holds x
    let k = this.near ?? 1; while (x >= this.isle(k).next) k++; while (k > 1 && x < this.isle(k).x0) k--; this.near = k; return this.isle(k);
  }
  // Height and slope of the ground, or null over open sea
  ground(x, out = {}) {
    const q = this.at(x); if (x > q.end || x < q.x0) return null;
    if (x >= q.foot.x) { const w = q.end - q.foot.x, u = (x - q.foot.x) / w, h = q.top - q.foot.y; out.y = q.foot.y + h * u * u; out.s = 2 * h * u / w; return out; }
    const k = q.keys; let lo = 0, hi = k.length - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (k[mid].x <= x) lo = mid; else hi = mid; }
    const a = k[lo], b = k[hi], w = b.x - a.x, u = (x - a.x) / w, h = (a.y - b.y) / 2;
    out.y = (a.y + b.y) / 2 + h * Math.cos(Math.PI * u); out.s = -h * Math.PI / w * Math.sin(Math.PI * u); return out;
  }
}
