// The legendary ones. Very rarely one flies along ahead for a while, up and down, within reach of a good jump. Whoever touches it has it.
// It is settled by the number of the ride where one comes; which one it is depends on who is still missing.
import { UNICORNS } from './unicorns.js';
import { dice } from './hills.js';
export const LEGENDS = UNICORNS.filter(u => u.legend).map(u => u.id);
export const RARE = 1 / 40, FROM = 4; // so many stretches of about 20 seconds have one, never the first ones
export const comes = (seed, n) => n >= FROM && dice(seed * 271 + n * 6007 + 41)() < RARE;
export const which = (seed, n, mine) => { const k = Math.floor(dice(seed * 13 + n * 577 + 3)() * LEGENDS.length), all = [...LEGENDS.slice(k), ...LEGENDS.slice(0, k)]; return all.find(id => !mine.includes(id)) ?? all[0]; };
const COME = 2.6, STAY = 11, GO = 3, ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
export class Flyer {
  constructor(id, ride) { this.id = id; this.t = 0; this.got = false; this.x = ride.x + 1150; this.y = 700; this.vx = ride.vx; this.vy = 0; }
  get gone() { return this.t > COME + STAY + GO; }
  step(dt, ride) {
    this.t += dt; const t = this.t, here = t - COME, off = ease((here - STAY) / GO);
    // it stays a little ahead and lets itself be caught up with again and again, and it rises and sinks slowly
    const ahead = 1150 * (1 - ease(t / COME)) + 150 + 150 * Math.cos(here * 0.8) + 1400 * off, high = Math.max(540 + 130 * Math.sin(here * 0.95 + 0.6) + 420 * off, ride.land.ground(this.x + 90, this.g ??= {}).y + 120);
    const w = 5, x0 = this.x, y0 = this.y; this.x += (ride.x + ahead - this.x) * (1 - Math.exp(-w * dt)) + ride.vx * dt * Math.exp(-w * dt); this.y += (high - this.y) * (1 - Math.exp(-3.4 * dt)); this.vx = (this.x - x0) / dt; this.vy = (this.y - y0) / dt;
  }
  touches(ride) { return !this.got && Math.abs(this.x - ride.x) < 46 && Math.abs(this.y - ride.y) < 44; }
  catch() { this.got = true; this.t = Math.max(this.t, COME + STAY - 1.4); } // it stays another moment and then flies off
}
