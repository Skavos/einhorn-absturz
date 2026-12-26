// Which landscape comes when. A landscape lasts several stretches, about two minutes, then the next one begins, and a while passes before one comes again.
// begin = { n, id, i, next }: from stretch n on it is landscape id, the i-th of this ride; next = the one after it, if that is settled already
import { LANDS, landOf } from './lands.js';
import { dice } from './hills.js';
const COMMON = LANDS.filter(l => !l.rare), RARE = LANDS.filter(l => l.rare), SELDOM = 0.22; // so often a rare one comes, never two in a row
export const lasts = (seed, i) => 5 + Math.floor(dice(seed * 17 + i * 911 + 5)() * 3.4); // stretches, each about 20 seconds
export function following(seed, i, recent) { // recent = what came before, the latest last
  const r = dice(seed * 53 + i * 1201 + 11); r(); const rare = r() < SELDOM && !landOf(recent[recent.length - 1]).rare, list = (rare ? RARE : COMMON).filter(l => !recent.slice(-7).includes(l.id)); let u = r() * list.reduce((m, l) => m + (l.rare ?? 1), 0); return (list.find(l => (u -= l.rare ?? 1) <= 0) ?? list[list.length - 1]).id;
}
export const unseen = (seen, u = Math.random()) => { const list = COMMON.filter(l => !l.open && !seen.includes(l.id)); return list[Math.floor(u * list.length)]?.id; }; // a new ride leads into a landscape not seen yet, as long as there is one
export function course(seed, begin) {
  const parts = [{ n: begin.n, i: begin.i, id: landOf(begin.id).id }];
  return n => { // the part that stretch n belongs to; first = the landscape begins with it
    for (;;) { const q = parts[parts.length - 1], next = q.n + lasts(seed, q.i); if (n < next) break; parts.push({ n: next, i: q.i + 1, id: parts.length === 1 && begin.next ? landOf(begin.next).id : following(seed, q.i + 1, parts.map(p => p.id)) }); }
    let k = parts.length - 1; while (k && parts[k].n > n) k--; const q = parts[k]; return { look: landOf(q.id), id: q.id, i: q.i, from: q.n, first: k > 0 && q.n === n, before: k ? parts[k - 1] : null };
  };
}
