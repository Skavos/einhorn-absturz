// What drifts through the air of a landscape: petals, leaves, snow, butterflies, gulls. Drawn in points of the screen.
import { TAU, oval, clamp } from './art.js';
import { over } from './sky.js';
const HOW = { // how many on a phone, how fast they sink and drift, colours
  petal: { many: 22, sink: 26, drift: 18, near: 0.55, q: ['#ffc2d3', '#ffdbe5', '#fff0f4'] }, leaf: { many: 15, sink: 34, drift: 22, near: 0.55, q: ['#f08a2c', '#e2573a', '#f2b632'] },
  snow: { many: 46, sink: 38, drift: 12, near: 0.6, q: ['#ffffff'] }, sugar: { many: 16, sink: 12, drift: 9, near: 0.45, q: ['#ffffff', '#ffd9e2', '#fff3c4'] },
  dust: { as: 'snow', many: 18, sink: 3, drift: 60, near: 0.7, q: ['#fff0cf', '#ffd79a'] }, spore: { as: 'snow', many: 26, sink: -13, drift: 7, near: 0.6, q: ['#fff8d6', '#d9f5c4', '#ffffff'] }, ember: { as: 'snow', many: 26, sink: -34, drift: 14, near: 0.6, q: ['#ff8a2f', '#ffc74a', '#ff6a2a'] },
  twinkle: { as: 'sugar', many: 26, sink: 6, drift: 5, near: 0.4, q: ['#ffffff', '#ffe58a', '#ffc4e6'] }, feather: { as: 'petal', many: 14, sink: 18, drift: 16, near: 0.5, q: ['#ffffff', '#fff2f7', '#eaf4ff'] }, bambooleaf: { as: 'leaf', many: 13, sink: 24, drift: 20, near: 0.55, q: ['#7fbf5a', '#a5d873', '#5fa64e'] },
  parrot: { as: 'gull', many: 4, sink: 0, drift: 40, near: 0.4, q: ['#ff5a4a', '#2fa7e0', '#ffc62e'] }, bird: { as: 'gull', many: 5, sink: 0, drift: 30, near: 0.3, q: ['#6b4a3a'] },
  butterfly: { many: 5, sink: 0, drift: 14, near: 0.9, q: ['#ffd23f', '#ffffff', '#ff9a5a', '#ff8fb4'] }, gull: { many: 4, sink: 0, drift: 26, near: 0.3, q: ['#ffffff'] },
};
export class Air {
  constructor(kind) { this.h = HOW[kind]; this.kind = this.h?.as ?? kind; this.t = 0; this.x = null; this.all = Array.from({ length: this.h?.many ?? 0 }, (_, i) => ({ x: Math.random(), y: Math.random(), s: 0.65 + 0.7 * Math.random(), a: Math.random() * TAU, q: this.h.q[i % this.h.q.length] })); }
  draw(c, W, H, dt, cam, tint, size, day = 1, strong = 1) { // strong = how much of it is there, for passing from one landscape to the next
    const { h, kind } = this; if (!h) return; this.t += dt; const t = this.t, move = this.x === null ? 0 : (cam.x - this.x) * cam.z; this.x = cam.x; const wide = W + 80;
    const glow = kind !== 'snow' && kind !== 'sugar' && kind !== 'gull' ? clamp((0.16 - day) * 9) : 0; // at night fireflies instead of butterflies, petals and leaves
    if (glow && strong > 0.5) for (let i = 0; i < 14; i++) { const X = ((i * 137.5 - cam.slid * 0.8 + Math.sin(t * 0.7 + i) * 26) % wide + wide) % wide - 40, Y = cam.sea * (0.5 + 0.4 * ((i * 0.618) % 1)) + Math.sin(t * 0.9 + i * 2.1) * 18, on = glow * Math.max(0, Math.sin(t * 1.6 + i * 1.7)); c.fillStyle = '#f4ff8a'; c.globalAlpha = on * 0.22; oval(c, X, Y, 6.5); c.fill(); c.globalAlpha = on; oval(c, X, Y, 1.9); c.fill(); } c.globalAlpha = kind === 'butterfly' || kind === 'gull' ? clamp(day * 5 - 0.3) : 1; if (!c.globalAlpha) { c.globalAlpha = 1; return; }
    for (const p of strong < 1 ? this.all.slice(0, Math.round(this.all.length * strong)) : this.all) { p.x -= (h.drift * p.s * dt * (kind === 'gull' ? -1 : 1) + move * h.near * p.s) / wide; p.y += h.sink * p.s * dt / H; if (p.x < 0 || p.x > 1) { p.y = Math.random(); p.x -= Math.floor(p.x); } p.y -= Math.floor(p.y);
      const k = p.s * (0.75 + size * 0.35), X = p.x * wide - 40 + Math.sin(t * 1.3 + p.a) * 9; c.fillStyle = over(p.q, tint);
      if (kind === 'snow') { oval(c, X, p.y * H, 2.1 * k); c.fill(); }
      else if (kind === 'sugar') { const g = 2.6 * k * (0.6 + 0.4 * Math.sin(t * 3 + p.a)); c.save(); c.translate(X, p.y * H); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, q = i % 2 ? g * 0.35 : g * 1.6; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.restore(); }
      else if (kind === 'petal' || kind === 'leaf') { c.save(); c.translate(X, p.y * H); c.rotate(p.a + t * (0.6 + p.s)); c.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * 1.7 + p.a))); const s = (kind === 'leaf' ? 5.4 : 3.8) * k; c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s, s, 0); c.quadraticCurveTo(0, s, -s, 0); c.fill(); c.restore(); }
      else if (kind === 'butterfly') { const Y = cam.sea * (0.35 + 0.45 * p.y) + Math.sin(t * 2.1 + p.a) * 14, f = 0.45 + 0.55 * Math.abs(Math.sin(t * 9 + p.a)), s = 5.6 * k; c.save(); c.translate(X, Y); c.rotate(-0.3 + Math.sin(t * 2.1 + p.a) * 0.25); for (const d of [-1, 1]) { oval(c, d * s * 0.62 * f, -s * 0.35, s * 0.72 * f, s * 0.8, d * 0.4); c.fill(); oval(c, d * s * 0.45 * f, s * 0.5, s * 0.5 * f, s * 0.55); c.fill(); } c.fillStyle = '#4a3a34'; c.fillRect(-0.6, -s * 0.6, 1.2, s * 1.2); c.restore(); }
      else { const Y = cam.sea * (0.08 + 0.34 * p.y) + Math.sin(t * 0.8 + p.a) * 6, f = Math.sin(t * 4 + p.a) * 3.4, s = 9 * k; c.beginPath(); c.moveTo(X - s, Y - f); c.quadraticCurveTo(X - s * 0.45, Y - 5 * k - f * 0.4, X, Y); c.quadraticCurveTo(X + s * 0.45, Y - 5 * k - f * 0.4, X + s, Y - f); c.quadraticCurveTo(X + s * 0.45, Y - 2 * k, X, Y + 2.6 * k); c.quadraticCurveTo(X - s * 0.45, Y - 2 * k, X - s, Y - f); c.fill(); } }
    c.globalAlpha = 1;
  }
}
