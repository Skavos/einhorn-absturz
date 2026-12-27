// Puddles of mud in some hollows of the farm. They only splash, the ride itself does not notice them. Pigs carry spots of it for a while.
import { dice } from './hills.js';
import { oval, blob, clamp } from './art.js';
export const SOME = 0.24, MUD = ['#8d5f3e', '#6f4a30', '#ab7b52']; // so many hollows have one; the mud, its edge, its shine
export function pool(land, q, i) { // the hollow at key i of stretch q: how far the mud reaches to both sides, when it stands level
  if (q.id !== 'bauernhof' || i % 2 === 0) return null; const r = dice(land.seed * 59 + q.n * 7001 + i * 263 + 23); if (r() > SOME) return null;
  const deep = 3.6 + 1.8 * r(), far = R => Math.min(78, Math.sqrt(2 * R * deep - deep * deep)), k = q.keys[i]; return { x: k.x, y: k.y, deep, left: far(q.sides[i - 1].low), right: far(q.sides[i].low), look: r() };
}
export function wades(land, x) { // the puddle at x, if there is one
  const q = land.at(x); if (q.id !== 'bauernhof') return null; for (let i = 1; i < q.keys.length; i += 2) if (Math.abs(q.keys[i].x - x) < 120) { const p = pool(land, q, i); if (p && x > p.x - p.left && x < p.x + p.right) return p; } return null;
}
export function puddles(c, land, left, right, t) { // drawn in world units, y already turned over
  for (let n = land.at(Math.max(left, land.isle(land.first).x0)).n; n; n++) { const q = land.isle(n); if (q.x0 > right) break; for (let i = 1; i < q.keys.length; i += 2) { if (q.keys[i].x < left - 120 || q.keys[i].x > right + 120) continue; const p = pool(land, q, i); if (p) puddle(c, p, t); } }
}
function puddle(c, p, t) { // a flat pancake that lies in the hollow, seen a little from above
  c.save(); c.translate(p.x, -p.y - p.deep); const L = -p.left, R = p.right, pan = (q, a, down) => { c.fillStyle = q; blob(c, [[L - 3 + a, 1], [L * 0.7, -1.2 + a * 0.3], [L * 0.1, -0.4 + a * 0.3], [R * 0.62, -1.5 + a * 0.3], [R + 3 - a, 1], [R * 0.78, 8.6 - down], [R * 0.2, 14.5 - down], [L * 0.52, 12.4 - down]]); c.fill(); };
  pan(MUD[1], 0, 0); pan(MUD[0], 3.5, 2.6); c.fillStyle = MUD[2]; oval(c, L * 0.42, 2.6, 9, 1.5); c.fill(); oval(c, R * 0.46, 4.2, 6, 1.2); c.fill();
  const u = (t * 0.45 + p.look) % 1, s = 2.6 * Math.sin(Math.min(1, u * 1.25) * Math.PI); if (s > 0.3) { oval(c, L * 0.1 + 14 * p.look, 5 - s * 0.4, s); c.fill(); } c.restore(); // a bubble now and then
}
export function spots(c, list, much) { // much: 1 = just been in the mud, 0 = clean again. One spot after the other dries and is gone
  c.fillStyle = MUD[0]; list.forEach(([x, y, r], i) => { const k = clamp(much * (list.length + 1) - i); if (k < 0.05) return; oval(c, x, y, r * k, r * 0.8 * k, 0.3); c.fill(); oval(c, x + r * 0.75 * k, y + r * 0.5 * k, r * 0.5 * k); c.fill(); });
}
