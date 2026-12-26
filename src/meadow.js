// The green hills. A piece of land is painted once and then only copied, so riding stays smooth.
import { dice } from './hills.js';
import { canvas, mix, blob, oval, TAU } from './art.js';

export const WIDE = 300, HIGH = 392, LOW = -8; // one piece, in units: how wide, up to which height, down to where the sea covers it
// Every island has its own green and its own flowers, then they start again
const GREENS = [
  { edge: '#c4ee62', grass: ['#7fd045', '#62bd38', '#4fae35', '#45a033', '#3b9132', '#33832f'], bloom: ['daisy', 'daisy', 'butter'] },
  { edge: '#cdf07a', grass: ['#8ad650', '#6bc441', '#57b43b', '#4aa538', '#3f9635', '#358632'], bloom: ['clover', 'daisy', 'clover'] },
  { edge: '#b7ea5c', grass: ['#73ca47', '#56b83c', '#46a83a', '#3b9a38', '#328b35', '#2a7c32'], bloom: ['poppy', 'poppy', 'daisy'] },
  { edge: '#d2ee6b', grass: ['#93d64a', '#74c33a', '#5fb236', '#50a233', '#439231', '#38832e'], bloom: ['butter', 'puff', 'butter'] },
  { edge: '#b4ecA0', grass: ['#6ecb63', '#50b853', '#40a74b', '#369844', '#2e893e', '#277a38'], bloom: ['bell', 'daisy', 'bell'] },
  { edge: '#c9f05e', grass: ['#80d23e', '#60c033', '#4cb033', '#40a132', '#369230', '#2d832e'], bloom: ['tulip', 'butter', 'tulip'] },
];
export const green = n => GREENS[(n - 1) % GREENS.length];
const DEPTH = [0, 13, 31, 56, 90, 134]; // where the stripes of the hillside begin, below its edge

// Flowers and trees stand at fixed places, given by the number of the land and the place itself
const place = (seed, k) => dice(seed * 31 + k * 7877 + 3);
function flower(c, kind, x, y, s, r) { // y down, the foot of the stem at x, y
  const h = (10 + 9 * r()) * s, lean = (r() - 0.5) * 6, X = x + lean, Y = y - h; c.lineCap = 'round';
  c.strokeStyle = '#2f8a35'; c.lineWidth = 1.5 * s; c.beginPath(); c.moveTo(x, y + 3); c.quadraticCurveTo(x, y - h * 0.5, X, Y); c.stroke();
  const petals = (n, long, wide, q, mid, big) => { c.fillStyle = q; const a0 = r() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n; oval(c, X + Math.cos(a) * long * s, Y + Math.sin(a) * long * s, long * 0.95 * s, wide * s, a); c.fill(); } c.fillStyle = mid; oval(c, X, Y, big * s); c.fill(); };
  if (kind === 'daisy') petals(8, 2.7, 1.25, '#fffef6', '#ffc933', 1.9);
  else if (kind === 'butter') petals(5, 2, 1.7, '#ffd93b', '#f3a91f', 1.3);
  else if (kind === 'poppy') { petals(4, 2, 2.3, '#f0483e', '#3a2430', 1.5); }
  else if (kind === 'bell') petals(6, 2.4, 1.3, '#5b9df0', '#fff3b8', 1.4);
  else if (kind === 'clover') { c.fillStyle = '#f39ac0'; oval(c, X, Y, 3.5 * s, 3.3 * s); c.fill(); c.fillStyle = '#ffc6dc'; for (let i = 0; i < 5; i++) { oval(c, X + (i - 2) * 1.2 * s, Y - 1.2 * s + Math.abs(i - 2) * 0.7 * s, 0.75 * s, 1.5 * s); c.fill(); } }
  else if (kind === 'puff') { c.strokeStyle = '#ffffff'; c.lineWidth = 0.7 * s; c.beginPath(); for (let i = 0; i < 14; i++) { const a = i * TAU / 14; c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * 4.6 * s, Y + Math.sin(a) * 4.6 * s); } c.stroke(); c.fillStyle = '#ffffff'; for (let i = 0; i < 14; i++) { const a = i * TAU / 14; oval(c, X + Math.cos(a) * 4.8 * s, Y + Math.sin(a) * 4.8 * s, 0.8 * s); c.fill(); } }
  else if (kind === 'tulip') { c.fillStyle = ['#ff6f91', '#ffb03a', '#ff5d5d'][Math.floor(r() * 3)]; c.beginPath(); c.moveTo(X - 3.4 * s, Y - 4.6 * s); c.lineTo(X - 1.6 * s, Y - 2.4 * s); c.lineTo(X, Y - 5.4 * s); c.lineTo(X + 1.6 * s, Y - 2.4 * s); c.lineTo(X + 3.4 * s, Y - 4.6 * s); c.quadraticCurveTo(X + 4 * s, Y + 2 * s, X, Y + 2 * s); c.quadraticCurveTo(X - 4 * s, Y + 2 * s, X - 3.4 * s, Y - 4.6 * s); c.fill(); }
}
function tree(c, x, y, r, g) { // a plump apple tree or a birch, its foot a little below the edge of the hill
  const s = 0.8 + 0.45 * r(), birch = r() < 0.3, h = (birch ? 40 : 26) * s, leaf = birch ? ['#a6dc5a', '#8ccc48', '#c2ea78'] : [g.grass[2], g.grass[4], g.grass[0]];
  c.fillStyle = birch ? '#f3efe2' : '#8a5a36'; c.beginPath(); c.moveTo(x - 3.4 * s, y + 10); c.lineTo(x - 2.3 * s, y - h); c.lineTo(x + 2.3 * s, y - h); c.lineTo(x + 3.4 * s, y + 10); c.fill();
  if (birch) { c.fillStyle = '#5b5348'; for (let i = 0; i < 4; i++) c.fillRect(x - 2.4 * s + (i % 2) * 2.4 * s, y - 6 - i * 9 * s, 2.3 * s, 1.5 * s); }
  const Y = y - h - 13 * s, w = (birch ? 15 : 23) * s, t = (birch ? 23 : 19) * s, ring = (dx, dy, k, q) => { const p = []; for (let i = 0; i < 9; i++) { const a = i * TAU / 9, e = i % 2 ? 1.06 : 0.94; p.push([x + dx + Math.cos(a) * w * k * e, Y + dy + Math.sin(a) * t * k * e]); } c.fillStyle = q; blob(c, p); c.fill(); };
  ring(0, 0, 1, leaf[1]); ring(-2 * s, -2.5 * s, 0.86, leaf[0]); ring(-5 * s, -6 * s, 0.42, leaf[2]);
  if (!birch) { c.fillStyle = '#ee4b45'; for (let i = 0; i < 5; i++) { oval(c, x + (r() - 0.45) * w * 1.3, Y + (r() - 0.35) * t * 1.1, 2.2 * s); c.fill(); } }
}

export function piece(land, k, S) { // the piece from k * WIDE on, S = points of the picture per unit
  const x0 = k * WIDE, cv = canvas((WIDE + 1) * S, (HIGH - LOW) * S), c = cv.getContext('2d'); c.scale(S, S); c.translate(-x0, HIGH); // y down from here on: -height
  const spots = []; for (let x = x0 - 60; x <= x0 + WIDE + 60; x += 4) { const g = land.ground(x); spots.push(g ? { x, y: g.y, s: g.s, n: land.at(x).n } : null); }
  // stretches of land inside this piece; there can be the end of one island and the beginning of the next
  let run = []; const runs = []; for (const q of spots) { if (q && (!run.length || run[0].n === q.n)) run.push(q); else { if (run.length > 1) runs.push(run); run = q ? [q] : []; } } if (run.length > 1) runs.push(run);
  for (const line of runs) {
    const isle = land.isle(line[0].n), g = green(isle.n), a = Math.max(line[0].x, isle.x0), b = Math.min(line[line.length - 1].x, isle.end), hill = x => land.ground(Math.max(isle.x0, Math.min(isle.end, x))).y;
    const first = Math.floor(a / 26) - 3, last = Math.ceil(b / 26) + 3, fine = x => x > isle.x0 + 150 && x < isle.foot.x - 30;
    for (let i = first; i <= last; i++) { const r = place(land.seed, i), x = i * 26 + r() * 22; if (r() < 0.075 && fine(x - 40) && fine(x + 40)) tree(c, x, -hill(x), r, g); }
    c.save(); c.beginPath(); c.rect(a - (a > isle.x0 ? 0 : 10), -HIGH, b - a + (b < isle.end ? 0 : 10) + 10, HIGH - LOW); c.clip();
    // stripes along the hillside, each with grass on its upper edge, flatter the deeper they lie
    DEPTH.forEach((d, j) => { const flat = d / 330, y = x => -(mix(hill(x), 130, flat) - d); c.fillStyle = g.grass[j]; c.beginPath(); c.moveTo(a - 12, -LOW + 2); for (let x = a - 12; x <= b + 12; x += 4) c.lineTo(x, y(x)); c.lineTo(b + 12, -LOW + 2); c.closePath(); c.fill(); if (j) blades(c, land.seed + j, a, b, y, 5.5, 3 + j, 4.4); });
    // tufts and flowers on the hillside
    for (let i = first; i <= last; i++) { const r = place(land.seed + 5, i); for (let m = 0; m < 3; m++) { const x = i * 26 + r() * 26, d = 14 + r() * 120, y = -(hill(x) - d); if (x < a - 4 || x > b + 4) continue; if (r() < 0.62) { c.strokeStyle = g.grass[Math.max(0, DEPTH.findIndex(q => q > d) - 2)] ?? g.grass[3]; c.lineWidth = 1.3; c.lineCap = 'round'; c.beginPath(); for (let q = -1; q < 2; q++) { c.moveTo(x + q * 1.6, y); c.quadraticCurveTo(x + q * 2, y - 4, x + q * 4.4, y - 7 + Math.abs(q)); } c.stroke(); } else if (fine(x)) flower(c, g.bloom[m], x, y, 0.72, r); } }
    c.restore();
    // the edge: thick grass, a dark row behind and a light one in front, flowers in between
    c.save(); if (b >= isle.end - 1) { c.beginPath(); c.rect(a - 20, -HIGH, isle.end - a + 24, HIGH - LOW); c.clip(); }
    const top = x => -hill(x); c.fillStyle = g.grass[1]; blades(c, land.seed + 11, a, b, top, 11, 5, 2.7);
    for (let i = first; i <= last; i++) { const r = place(land.seed + 9, i); for (let m = 0; m < 2; m++) { const x = i * 26 + r() * 26; if (r() < 0.36 && fine(x)) flower(c, g.bloom[Math.floor(r() * 3)], x, -hill(x) + 2, 1.05, r); } }
    c.fillStyle = g.grass[0]; blades(c, land.seed + 12, a, b, top, 8.5, 4, 2.5); c.fillStyle = g.edge; blades(c, land.seed + 13, a, b, top, 5.6, 3.4, 3.6);
    c.restore();
  }
  return cv;
}
// A row of grass blades in one stroke of the brush. All stand at fixed places, so neighbouring pieces fit together
export function blades(c, seed, a, b, y, high, lean, step) {
  c.beginPath(); for (let i = Math.floor(a / step) - 1; i * step <= b + step; i++) { const q = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453, r = q - Math.floor(q), p = Math.sin(i * 269.5 + seed * 183.3) * 28001.83, s = p - Math.floor(p); const x = i * step + s * step * 0.7, Y = y(x) + 2.5, h = high * (0.55 + 0.75 * r) + 2.5, l = (s - 0.42) * lean * 2, w = 1.15 + 0.5 * r;
    c.moveTo(x - w, Y); c.quadraticCurveTo(x - w * 0.4 + l * 0.2, Y - h * 0.6, x + l, Y - h); c.quadraticCurveTo(x + w * 0.9 + l * 0.2, Y - h * 0.5, x + w, Y); c.closePath(); } c.fill();
}

export class Meadow {
  constructor(land) { this.land = land; this.pieces = new Map(); }
  size(S) { if (S !== this.S) { this.S = S; this.pieces.clear(); } }
  get(k) { let q = this.pieces.get(k); if (!q) this.pieces.set(k, q = piece(this.land, k, this.S)); return q; }
  draw(c, left, right) { // world units, y up already turned over
    const a = Math.floor(left / WIDE), b = Math.floor(right / WIDE); for (let k = a; k <= b; k++) c.drawImage(this.get(k), k * WIDE, -HIGH, WIDE + 1, HIGH - LOW);
    for (let k = b + 1; k <= b + 4; k++) if (!this.pieces.has(k)) { this.get(k); break; } // one ahead at a time
    for (const k of this.pieces.keys()) if (k < a - 1 || k > b + 6) this.pieces.delete(k);
  }
}
