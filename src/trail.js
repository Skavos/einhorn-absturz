// What the unicorn pulls behind it at full speed: a ribbon in its own six colours. Faster means wider and longer.
import { mix, clamp } from './art.js';
export const LIFE = 1.15, GAP = 13; // seconds a place stays, units between two places
export class Trail {
  constructor(colours) { this.colours = colours; this.way = []; this.width = 0; this.moved = 0; }
  pull(dx) { this.moved += dx; for (const q of this.way) q.x -= dx; if (this.now && !this.way.includes(this.now)) this.now.x -= dx; }
  // on: it is fast enough. power: 0 to 1, how much faster than that
  follow(dt, x, y, on, power) {
    this.width = mix(this.width, on ? 21 + 17 * power : 0, 1 - Math.exp(-dt * (on ? 7 : 5)));
    for (const q of this.way) q.age += dt; while (this.way.length && this.way[0].age > LIFE) this.way.shift();
    const last = this.way[this.way.length - 1]; this.now = null; if (this.width < 0.8) return;
    this.now = { x, y, a: (x + this.moved) * 0.021, age: 0, w: this.width }; if (!last || Math.hypot(x - last.x, y - last.y) >= GAP) this.way.push(this.now);
  }
  draw(c) { // c works in world units, y up is already turned over
    const p = this.now && this.way[this.way.length - 1] !== this.now ? [...this.way, this.now] : this.way, n = p.length; if (n < 3) return;
    const top = [], low = []; for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], q = p[i], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, old = q.age / LIFE, w = q.w * Math.pow(1 - old, 0.6) * clamp((i + 0.4) / 3), wave = Math.sin(q.a) * old * old * 9; const nx = (b.y - a.y) / l, ny = -(b.x - a.x) / l; top.push([q.x + nx * w / 2, q.y + ny * w / 2 + wave]); low.push([q.x - nx * w / 2, q.y - ny * w / 2 + wave]); }
    this.colours.forEach((q, k) => { const f = k / this.colours.length; c.fillStyle = q; c.beginPath(); top.forEach(([x, y], i) => { const X = mix(x, low[i][0], f), Y = mix(y, low[i][1], f); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); for (let i = n - 1; i >= 0; i--) c.lineTo(low[i][0], low[i][1]); c.closePath(); c.fill(); });
  }
}
