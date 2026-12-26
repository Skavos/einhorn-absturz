// Small drawing helpers. Everything in the game is drawn with flat shapes.
export const TAU = Math.PI * 2;
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const hex = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16));
export const blend = (a, b, t) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], t))).join()})`; };
export function blob(c, pts, k = 1 / 6) { // a closed soft line through all points
  const n = pts.length; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) { const a = pts[(i - 1 + n) % n], b = pts[i], d = pts[(i + 1) % n], e = pts[(i + 2) % n]; c.bezierCurveTo(b[0] + (d[0] - a[0]) * k, b[1] + (d[1] - a[1]) * k, d[0] - (e[0] - b[0]) * k, d[1] - (e[1] - b[1]) * k, d[0], d[1]); }
  c.closePath();
}
export const oval = (c, x, y, rx, ry = rx, turn = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, TAU); };
export function canvas(w, h) { const q = document.createElement('canvas'); q.width = Math.max(1, Math.ceil(w)); q.height = Math.max(1, Math.ceil(h)); return q; }
