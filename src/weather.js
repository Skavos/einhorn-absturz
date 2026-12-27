// Now and then a short shower by day, and afterwards a rainbow stands over the hills. When, is settled by the number of the ride and its time.
import { dice } from './hills.js';
import { HOURS, ROUND } from './ride.js';
export const WET = new Set(['wiese', 'kirschbluete', 'herbst', 'bauernhof', 'sonnenblumen', 'alm', 'lavendel', 'bambus', 'pilzwald', 'dschungel']); // where it rains at all
export const OFTEN = 0.5, RAIN = 12, BOW = 26; // so many days have a shower; how many seconds it rains, how long the rainbow stays
const DRY = { rain: 0, bow: 0, drawn: 0 }, ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
export function weather(seed, t) { // rain, bow: how strong. drawn: how far the rainbow has come, from left to right
  const s = t + HOURS.start, day = Math.floor(s / ROUND), r = dice(seed * 67 + day * 3301 + 19); if (r() > OFTEN) return DRY;
  const a = s - day * ROUND - 36 - 18 * r(), b = a - RAIN + 3.5; if (a <= 0 || b >= BOW) return DRY; return { rain: ease(a / 2.5) * ease((RAIN - a) / 3.5), bow: b > 0 ? ease((BOW - b) / 6) : 0, drawn: ease(b / 3.5) };
}
export const EVERY = 8.6; // seconds from one shooting star to the next
export const heartly = (seed, n) => dice(seed * 97 + n * 1301 + 5)() < 1 / 18; // and very rarely one is a heart
