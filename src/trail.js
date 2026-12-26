// What the unicorn pulls behind it at full speed: a ribbon in its own six colours. Faster means wider and longer.
import { mix, clamp, TAU } from './art.js';
import { star } from './star.js';
export const LIFE = 1.15, GAP = 13; // seconds a place stays, units between two places
export class Trail {
  // style: nothing for the plain ribbon, 'stars' for one that glitters, 'curl' for one that curls like the tail of a pig, with little hearts
  constructor(colours, style) { this.colours = colours; this.style = style; this.way = []; this.long = 0; this.count = 0; this.width = 0; this.moved = 0; }
  pull(dx) { this.moved += dx; for (const q of this.way) q.x -= dx; if (this.now && !this.way.includes(this.now)) this.now.x -= dx; }
  // on: it is fast enough. power: 0 to 1, how much faster than that
  follow(dt, x, y, on, power) {
    this.width = mix(this.width, on ? 21 + 17 * power : 0, 1 - Math.exp(-dt * (on ? 7 : 5)));
    for (const q of this.way) q.age += dt; while (this.way.length && this.way[0].age > LIFE) this.way.shift();
    const last = this.way[this.way.length - 1]; this.now = null; if (this.width < 0.8) return;
    const far = last ? Math.hypot(x - last.x, y - last.y) : GAP; this.now = { x, y, a: (x + this.moved) * 0.021, age: 0, w: this.width, s: this.long + far, n: this.count }; if (far >= GAP) { this.way.push(this.now); this.long += far; this.count++; }
  }
  draw(c) { // c works in world units, y up is already turned over
    const p = this.now && this.way[this.way.length - 1] !== this.now ? [...this.way, this.now] : this.way, n = p.length; if (n < 3) return; if (this.style === 'curl') return this.curl(c, p);
    const top = [], low = []; for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], q = p[i], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, old = q.age / LIFE, w = q.w * Math.pow(1 - old, 0.6) * clamp((i + 0.4) / 3), wave = Math.sin(q.a) * old * old * 9; const nx = (b.y - a.y) / l, ny = -(b.x - a.x) / l; top.push([q.x + nx * w / 2, q.y + ny * w / 2 + wave]); low.push([q.x - nx * w / 2, q.y - ny * w / 2 + wave]); }
    this.colours.forEach((q, k) => { const f = k / this.colours.length; c.fillStyle = q; c.beginPath(); top.forEach(([x, y], i) => { const X = mix(x, low[i][0], f), Y = mix(y, low[i][1], f); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); for (let i = n - 1; i >= 0; i--) c.lineTo(low[i][0], low[i][1]); c.closePath(); c.fill(); });
    if (this.style === 'stars') for (const q of p) { if (q.n % 2) continue; const r = Math.sin(q.n * 12.9898) * 43758.5453, k = r - Math.floor(r), f = q.age / LIFE, s = (4 + 5 * k) * Math.sin(Math.min(1, f * 5) * Math.PI / 2) * (1 - f) * (0.7 + 0.5 * Math.sin(q.age * 13 + q.n)); if (s > 0.4) { c.fillStyle = k > 0.5 ? '#ffffff' : this.colours[0]; star(c, q.x + (k - 0.5) * 16, q.y + (k * 7 % 1 - 0.5) * q.w * 1.25 + 16 * f, s); } }
  }
  curl(c, p) { // loops laid one over the other, each half loop with its own edge
    const L = 78, H = L / 2, pts = [], out = this.colours; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], many = Math.max(1, Math.min(40, Math.ceil((b.s - a.s) / 3))); for (let k = 0; k < many; k++) { const f = k / many, s = mix(a.s, b.s, f), age = mix(a.age, b.age, f) / LIFE, w = mix(a.w, b.w, f), h = -s / L * TAU, R = 9 + w * 0.42; pts.push({ x: mix(a.x, b.x, f) + Math.cos(h) * R, y: mix(a.y, b.y, f) + Math.sin(h) * R, w: w * 0.36 * Math.pow(1 - age, 0.55), part: Math.floor(s / H) }); } }
    c.lineCap = c.lineJoin = 'round'; for (let i = 0; i < pts.length;) { let j = i; while (j < pts.length && pts[j].part === pts[i].part) j++; const from = Math.max(0, i - 2), to = Math.min(pts.length - 1, j), w = pts[(i + j - 1) >> 1].w; if (w > 0.5) for (const [q, k, y] of [[out[5], 1, 0], [out[3], 0.72, 0], [out[1], 0.24, -0.14]]) { c.strokeStyle = q; c.lineWidth = w * k; c.beginPath(); for (let m = k === 1 ? i : from; m <= to; m++) c.lineTo(pts[m].x, pts[m].y + y * w); c.stroke(); } i = j; }
    for (const q of p) { if (q.n % 7) continue; const f = q.age / LIFE, s = 9.5 * Math.min(1, f * 6) * Math.min(1, (1 - f) * 2.5), side = q.n % 2 ? 1 : -1; if (s < 0.5) continue; c.save(); c.translate(q.x + Math.sin(q.age * 4 + q.n) * 5, q.y - 34 - 40 * f - (side > 0 ? 8 : 0)); c.rotate(side * 0.22 + Math.sin(q.age * 5 + q.n) * 0.12); c.scale(s / 5, s / 5); c.fillStyle = out[q.n % 2 ? 2 : 4]; c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-7.4, 0, -4.4, -5.2, 0, -1.8); c.bezierCurveTo(4.4, -5.2, 7.4, 0, 0, 5); c.fill(); c.restore(); }
  }
}
