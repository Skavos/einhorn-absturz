// Everything behind and in front of the hills: sky, sun, distant hills, clouds and the night.
import { TAU, mix, clamp, blend, blob, oval } from './art.js';
import { dice } from './hills.js';
// The time of day: 1 = noon, 0 = the sun is gone
const DAY = [ // from night to noon
  { at: 0, sky: '#24356b', low: '#3b4f8c', far: '#2f4a78', near: '#2b5a6b', sun: '#ffd9a0', ring: '#50609a', cloud: '#7f8fc0', tint: '#7f8fd0' },
  { at: 0.16, sky: '#f0908a', low: '#ffc48a', far: '#b988a4', near: '#7f8f86', sun: '#fff0b8', ring: '#f8a98c', cloud: '#ffd9c4', tint: '#ffc6a6' },
  { at: 0.36, sky: '#ffc98c', low: '#ffe7b0', far: '#a9c08f', near: '#86b579', sun: '#fff6cc', ring: '#ffd9a0', cloud: '#fff3df', tint: '#ffe6bc' },
  { at: 0.62, sky: '#a8def0', low: '#dff4ee', far: '#a5d7bd', near: '#86cc92', sun: '#ffe57a', ring: '#bfe8f2', cloud: '#ffffff', tint: null },
  { at: 1, sky: '#8fd3f2', low: '#d3f1f3', far: '#9bd3c1', near: '#7dca90', sun: '#ffe15e', ring: '#abe0f5', cloud: '#ffffff', tint: null },
];
const mid = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
// A landscape brings its own colours for the day, towards evening they pass into the ones all share
const kept = new Map(), table = own => { if (!kept.has(own)) kept.set(own, DAY.map(q => q.at > 0.5 ? { ...q, ...own } : { ...q, ...Object.fromEntries(['far', 'near'].filter(k => own[k]).map(k => [k, mid(q[k], own[k], q.at > 0.3 ? 0.6 : q.at > 0.1 ? 0.25 : 0)])) })); return kept.get(own); };
const NONE = {};
export function light(day, own = NONE) { const D = table(own), i = Math.max(0, D.findIndex((q, n) => n === D.length - 1 || day < D[n + 1].at)), a = D[i], b = D[Math.min(D.length - 1, i + 1)], t = b === a ? 0 : clamp((day - a.at) / (b.at - a.at)), out = {}; for (const k in a) if (k !== 'at') out[k] = k === 'tint' ? (a.tint || b.tint ? blend(a.tint ?? '#ffffff', b.tint ?? '#ffffff', t) : null) : blend(a[k], b[k], t); return out; }

export function cloud(c, x, y, s, q, face, t = 0) { // flat below, plump above
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = q; c.beginPath(); c.moveTo(-46, 17); c.bezierCurveTo(-68, 17, -68, -10, -46, -9); c.bezierCurveTo(-46, -31, -18, -36, -11, -21); c.bezierCurveTo(0, -42, 32, -36, 32, -13); c.bezierCurveTo(60, -19, 67, 17, 44, 17); c.closePath(); c.fill();
  if (face) { const dark = '#6d7f9c'; c.fillStyle = '#ffc2cb'; c.fillRect(-19, 2, 6, 3.2); c.fillRect(15, 2, 6, 3.2); c.fillStyle = dark; if (face === 'awake') { c.fillRect(-11.5, -5, 3.4, 4.4); c.fillRect(9.5, -5, 3.4, 4.4); } else { c.fillRect(-13, -2, 6, 1.6); c.fillRect(8.5, -2, 6, 1.6); } c.strokeStyle = dark; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-2.4, 4); c.quadraticCurveTo(0.8, face === 'awake' ? 8.5 : 6, 4, 4); c.stroke(); }
  c.restore();
}
export const melt = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const out = { tint: a.tint }; for (const k in a) if (k !== 'tint') { const p = rgb(a[k]), q = rgb(b[k]); out[k] = `rgb(${p.map((v, i) => Math.round(mix(v, q[i], t))).join()})`; } return out; }; // from one landscape to the next
const rgb = q => q[0] === '#' ? [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)) : q.match(/\d+/g).map(Number);
export const over = (q, tint) => { if (!tint) return q; const a = rgb(q), b = rgb(tint); return `rgb(${a.map((v, i) => Math.round(v * b[i] / 255)).join()})`; };
// The tint of evening lies over the whole picture. The sky has its own colours already, so it is taken out there beforehand
export const before = L => { if (!L.tint) return L; const b = rgb(L.tint), out = { tint: L.tint }; for (const k in L) if (k !== 'tint') out[k] = `rgb(${rgb(L[k]).map((v, i) => Math.min(255, Math.round(v * 255 / b[i]))).join()})`; return out; };
const wavy = (c, W, H, y, f) => { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, y + f(x)); c.lineTo(W + 12, H); c.closePath(); c.fill(); };

// Points of the screen from here on. cam = { x, z, sea } with sea = where the foot of the hills is on the screen
export function back(c, W, H, cam, day, L, t, way = 0.7) {
  c.fillStyle = L.sky; c.fillRect(0, 0, W, H); const big = Math.min(W, H);
  if (day < 0.3) { const r = dice(4); c.fillStyle = '#fff3cc'; c.globalAlpha = clamp((0.3 - day) / 0.25); for (let i = 0; i < 46; i++) { const x = ((r() * W * 1.3 - cam.x * 0.012) % (W * 1.1) + W * 1.1) % (W * 1.1), y = r() * cam.sea * 0.8, s = 1.4 + r() * 1.8; c.fillRect(x, y, s, s); } c.globalAlpha = 1; }
  // the sun with two flat rings around it, it wanders from left to right
  const X = W * (0.34 + 0.46 * way), Y = mix(cam.sea + big * 0.02, cam.sea * 0.2 + 10, Math.pow(clamp(day), 0.8)), r = big * 0.062 + 8; c.fillStyle = L.ring; oval(c, X, Y, r * 2.5); c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1; oval(c, X, Y, r * 1.7); c.fill(); c.fillStyle = L.sun; oval(c, X, Y, r); c.fill();
  c.fillStyle = L.low; wavy(c, W, H, cam.sea - H * 0.25, x => Math.sin((x + cam.x * 0.02) * 0.006) * 9 + Math.sin((x + cam.x * 0.02) * 0.0137) * 5);
  const d = dice(9), span = W + 340; for (let i = 0; i < 5; i++) { const p = 0.05 + d() * 0.06, x = ((d() * span - cam.x * p - t * 3) % span + span) % span - 170; c.globalAlpha = 0.6; cloud(c, x, cam.sea * (0.1 + 0.5 * d()), 0.4 + 0.4 * d(), L.cloud); c.globalAlpha = 1; }
  const hills = (p, high, q, one, two) => { c.fillStyle = q; const s = cam.x * p; wavy(c, W, H, cam.sea - high, x => { const w = (x + s) / cam.k; return -(Math.sin(w * one) * 0.5 + Math.sin(w * two + 2) * 0.32) * high * 0.62; }); };
  hills(0.1, 235 * cam.k, L.far, 0.0052, 0.0127); hills(0.22, 130 * cam.k, L.near, 0.0074, 0.0173);
}
// The night comes from the left: a dark blue curtain with stars and a sleeping moon. In the morning it stays behind
export function night(c, W, H, x, t) {
  if (x < -60) return; const fall = t % 7.3, e = y => x + Math.sin(y * 0.021 + t * 0.9) * 13 + Math.sin(y * 0.047 - t * 0.6) * 7;
  const veil = (off, q) => { c.fillStyle = q; c.beginPath(); c.moveTo(-5, -5); for (let y = -5; y <= H + 14; y += 14) c.lineTo(e(y) + off, y); c.lineTo(-5, H + 14); c.closePath(); c.fill(); };
  veil(28, 'rgba(38,54,112,.14)'); veil(13, 'rgba(33,47,102,.18)'); veil(0, 'rgba(27,39,96,.26)');
  const r = dice(12); c.fillStyle = '#fff0b8'; for (let i = 0; i < 60; i++) { const X = x - 14 - r() * (W + 60), Y = r() * H * 0.8, s = 1.6 + r() * 2.4; if (X > 0) { c.globalAlpha = 0.55 + 0.45 * Math.sin(t * 2 + i); c.fillRect(X, Y, s, s); } } c.globalAlpha = 1;
  if (fall < 0.7 && x > W * 0.9) { // now and then a shooting star
    const n = Math.floor(t / 7.3), u = fall / 0.7, X = W * (0.35 + 0.5 * ((n * 0.618) % 1)) - u * 190, Y = H * (0.07 + 0.16 * ((n * 0.37) % 1)) + u * 74; c.strokeStyle = '#fff6cf'; c.lineCap = 'round'; for (const [l, w, a] of [[62, 1.6, 0.45], [26, 2.6, 0.95]]) { c.globalAlpha = a * Math.sin(u * Math.PI); c.lineWidth = w; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + l, Y - l * 0.39); c.stroke(); } c.globalAlpha = 1; }
  const m = x - Math.min(230, W * 0.3), s = Math.min(W, H) * 0.075 + 8; if (m > -60) { c.fillStyle = '#ffeeb0'; oval(c, m, H * 0.2, s); c.fill(); c.fillStyle = '#f0d68a'; oval(c, m - s * 0.45, H * 0.2 + s * 0.4, s * 0.18); c.fill(); oval(c, m + s * 0.3, H * 0.2 - s * 0.55, s * 0.13); c.fill(); c.fillStyle = '#8a7340'; c.fillRect(m - s * 0.32, H * 0.2, s * 0.3, s * 0.08); c.fillRect(m + s * 0.18, H * 0.2, s * 0.3, s * 0.08); c.fillRect(m - s * 0.04, H * 0.2 + s * 0.3, s * 0.2, s * 0.08); }
}
