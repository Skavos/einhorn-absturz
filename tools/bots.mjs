// Test riders of different skill. They only see what a person sees and react late. node tools/bots.mjs [rides]
import { Ride, STEP, FEEL, RAINBOW } from '../src/ride.js';
import { dice } from '../src/hills.js';
const wants = (r, look) => { // hold downhill, let go before the bottom; in the air: hold if it would come down on a downhill side
  const L = r.land, v = Math.max(r.vx, 150);
  if (r.ground) { const g = L.ground(r.x + v * look); return !!g && g.s < -0.04; }
  let x = r.x, y = r.y, vy = r.vy; const g = {}; for (let i = 0; i < 160; i++) { vy -= (FEEL.fall + FEEL.heavy) / 60; x += r.vx / 60; y += vy / 60; const h = L.ground(x, g); if (!h) { if (y < 0) return false; continue; } if (y <= h.y) return h.s < -0.12; } return false;
};
export const RIDERS = {
  nie: { do: () => false }, immer: { do: () => true }, zufall: { every: 0.35, do: (r, d) => d() < 0.5 },
  anfang: { late: 0.24, shake: 0.16, slip: 0.22, look: 0.02 }, geübt: { late: 0.13, shake: 0.07, slip: 0.06, look: 0.07 }, stark: { late: 0.07, shake: 0.02, slip: 0, look: 0.05 },
};
export function ride(kind, seed, most = 900) {
  const b = RIDERS[kind], d = dice(seed * 31 + 5), r = new Ride(seed); const plan = []; let think = 0, want = false, sum = 0, n = 0, air = 0, bow = 0, first = null, sea = 0;
  while (!r.asleep && r.t < most) {
    if (r.t >= think) { think = r.t + (b.every ?? 1 / 30); let w = b.do ? b.do(r, d) : wants(r, b.look); if (w !== want) { want = w; if (!(b.slip && d() < b.slip)) plan.push({ t: r.t + (b.late ?? 0) + (b.shake ?? 0) * (d() - 0.5), w }); } }
    while (plan.length && plan[0].t <= r.t) r.held = plan.shift().w;
    r.step(STEP); sum += r.speed; n++; if (!r.ground) air++; if (r.rainbow) { bow++; first ??= r.t; }
    for (const e of r.events) if (e.kind === 'splash') sea++; r.events.length = 0;
  }
  return { t: r.t, isle: r.isle, points: Math.round(r.points), slides: r.slides, best: r.best, v: sum / n, bow: bow / n, air: air / n, first, longest: r.longest, sea, high: r.high, r };
}
const mid = a => [...a].sort((x, y) => x - y)[a.length >> 1];
if (import.meta.url === `file://${process.argv[1]}`) {
  const N = +(process.argv[2] ?? 40);
  for (const k in RIDERS) { const all = Array.from({ length: N }, (_, i) => ride(k, i + 1)); const m = f => mid(all.map(f)); const part = (p, f) => [...all.map(f)].sort((a, b) => a - b)[Math.floor(N * p)];
    console.log(k.padEnd(8), 'Zeit', m(q => q.t).toFixed(0).padStart(4), `(${part(.1, q => q.t).toFixed(0)} bis ${part(.9, q => q.t).toFixed(0)})`, 'Insel', m(q => q.isle), 'Punkte', m(q => q.points), 'Tempo', m(q => q.v).toFixed(0), 'Rutscher', m(q => q.slides), 'Reihe', m(q => q.best), 'Regenbogen', (100 * m(q => q.bow)).toFixed(0) + '%', 'zuerst', all.filter(q => q.first != null).length ? mid(all.filter(q => q.first != null).map(q => q.first)).toFixed(0) : '-', 'lang', m(q => q.longest).toFixed(0), 'Luft', (100 * m(q => q.air)).toFixed(0) + '%', 'hoch', m(q => q.high).toFixed(0), 'Wasser', m(q => q.sea)); }
}
