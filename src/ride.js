// The ride itself, without any picture: weight, hills, landscapes, day and night, rainbow and points. Always the same steps for the same touches.
import { Land } from './hills.js';
import { comes, which, Flyer } from './pegasus.js';

export const STEP = 1 / 120;
export const FEEL = {
  fall: 300,        // what pulls it down along the ground: little, so it takes off easily
  fly: 520,         // and in the air: always the same, so without a finger it comes down exactly the way it went up
  heavy: 1000,       // and what holding the finger adds to it
  give: 0.7,        // how much of the speed won by the difference it keeps after landing
  dive: 1.9,          // how much heavier the finger makes it in the air than on the ground
  late: 0.4,       // how much of that is left uphill: letting go a little late costs hardly anything
  air: 0.03, wind: 0.0001, // what slows it: a little always, more the faster it is. In the air that is only noted down, it would bend the curve
  pay: 5, most: 1.8, // and taken off bit by bit once it is on the ground again, never more than this share of the speed in a second
  start: 460,       // how fast it sets off
  trot: 320,        // it never gets slower than this along the ground
  soft: 0.9,        // how much of a bad landing is forgiven
  keep: 0.62,       // and what is left of the speed at the very least
  cling: 0.12,      // it stays on the ground if it would touch down again within this time
  fastest: 1400,
};
// What pulls it down
export const pull = (held, air, slope = 0) => (air ? FEEL.fly : FEEL.fall) + (held ? FEEL.heavy * (air ? FEEL.dive : slope > 0 ? FEEL.late : 1) : 0);
export const RAINBOW = { on: 1020, off: 760, full: 1350 }; // swing at which it appears, at which it is gone, at which it is widest
// A day of the ride in seconds. The night comes and goes, it never ends anything
export const HOURS = { light: 84, dusk: 26, dark: 46, dawn: 18, start: 16 };
export const ROUND = HOURS.light + HOURS.dusk + HOURS.dark + HOURS.dawn;
const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
export function hour(t) { // sun: 1 = noon, 0 = gone. night: how much of the picture the night covers. way: 0 to 1 from sunrise to sunset
  const H = HOURS, s = (t + H.start) % ROUND, up = H.light + H.dusk + H.dawn, way = s < H.light + H.dusk ? (s + H.dawn) / up : s < ROUND - H.dawn ? (s < H.light + H.dusk + H.dark / 2 ? 1 : 0) : (s - ROUND + H.dawn) / up;
  if (s < H.light) return { sun: 0.62 + 0.38 * Math.min(ease(s / 14), ease((H.light - s) / 26)), night: 0, way }; let q = s - H.light;
  if (q < H.dusk) return { sun: 0.62 * (1 - ease(q / H.dusk)), night: ease((q / H.dusk - 0.62) / 0.38), way }; q -= H.dusk;
  if (q < H.dark) return { sun: 0, night: 1, way }; q -= H.dark; return { sun: 0.62 * ease(q / H.dawn), night: 1 - ease(q / H.dawn / 0.45), way };
}
export const POINTS = { metre: 1, slide: 20, cloud: 20, land: 200, legend: 100 };
const METRE = 40, KEPT = ['points', 't', 'way', 'lands', 'slides', 'clouds', 'longest', 'best', 'high', 'sail', 'nights', 'flown'];

export class Ride {
  constructor(seed, from, id = 'wiese', next) { // from = what keep() gave, to ride on where it was left; id = the landscape a new ride begins in, next = the one after it
    this.seed = from?.seed ?? seed; this.isle = from?.isle ?? 1; this.land = new Land(this.seed, this.isle, from?.begin ?? { n: 1, id, i: 0, next }); this.land.isle(this.isle + 1);
    const x = 4, g = this.land.ground(x);
    Object.assign(this, { x, y: g.y, vx: 0, vy: 0, ground: true, slope: g.s, held: false, t: 0, asleep: false, started: false,
      rainbow: false, points: 0, far: x, slides: 0, row: 0, clouds: 0, bow: 0, longest: 0, best: 0, high: 0, way: 0, lands: 1, sail: 0, nights: 0, flown: 0, aloft: 0, extra: 0, tired: 0, events: [] });
    for (const k of KEPT) if (Number.isFinite(from?.[k]) && from[k] >= 0) this[k] = from[k];
    this.dip = null; this.touched = new Set(); this.mine = []; this.flyer = null; // mine = the legendary ones already caught, flown = the stretch in which the last one came
  }
  keep() { const q = { seed: this.seed, isle: this.isle, begin: this.land.begin }; for (const k of KEPT) q[k] = Math.round(this[k] * 100) / 100; return q; }
  sleep() { if (!this.asleep) { this.asleep = true; this.held = false; this.say('sleep'); } } // only when the rider wants to stop
  wake() { this.asleep = this.started = false; const g = this.land.ground(this.x); this.ground = true; this.y = g.y; this.near = this.dip = null; this.vy = 0; } // changed her mind, on it goes
  nearer() { if (this.x < 90000) return 0; const dx = Math.floor((this.x - 9000) / 300) * 300; this.land.pull(dx, this.isle - 1); for (const id of this.touched) if (parseInt(id) < this.isle - 1) this.touched.delete(id); this.x -= dx; this.far -= dx; if (this.near) this.near.x -= dx; if (this.flyer) this.flyer.x -= dx; return dx; }
  get speed() { return Math.hypot(this.vx, this.vy); }
  get swing() { return Math.sqrt(this.vx * this.vx + this.vy * this.vy + 2 * FEEL.fall * Math.max(0, this.y - 40)); } // speed and height in one: high up it is slow, but nothing is lost
  get hour() { return hour(this.t); }
  say(kind, more) { this.events.push({ kind, x: this.x, y: this.y, ...more }); }
  gain(n) { this.points += n * (this.rainbow ? 2 : 1); }

  step(dt = STEP) {
    if (this.asleep) return; const F = FEEL, was = this.ground; this.t += dt;
    if (!this.started) { this.started = true; this.vx = F.start; }
    let drag = (F.air + F.wind * this.speed) * dt; if (was) { const owed = Math.min(this.tired * F.pay, F.most) * dt; this.tired -= owed; drag += owed; } else { this.tired += drag; drag = 0; } const slow = Math.exp(-drag);
    const down = pull(this.held, !was, this.slope); if (!was) this.extra -= (F.fly - F.fall + (this.held ? F.heavy * (F.dive - 1) : 0)) * this.vy * dt * 2;
    this.vy -= down * dt; this.vx *= slow; this.vy *= slow; this.x += this.vx * dt; this.y += this.vy * dt;
    const g = this.land.ground(this.x);
    if (this.y <= g.y + (was ? 0.02 : 0) || was && this.clings()) this.touch(g, was); else { if (was) this.leave(); this.ground = false; this.slope = g.s; }
    const v = this.speed; if (v > F.fastest) { this.vx *= F.fastest / v; this.vy *= F.fastest / v; }
    this.count(dt);
  }
  clings() { const t = FEEL.cling, q = this.land.ground(this.x + this.vx * t, this.ahead ??= {}); return this.y + this.vy * t - pull(this.held, true) * t * t / 2 <= q.y; } // tiny hops feel like a rough road
  touch(g, was) {
    const l = Math.hypot(1, g.s), tx = 1 / l, ty = g.s / l, v = this.speed, along = this.vx * tx + this.vy * ty; let now;
    if (was) now = along > 0 ? v * Math.min(1, along / (v || 1) + 0.02) : along; // sliding through a dip costs nothing
    else { // landing: what points into the hill is lost, some of it forgiven
      const fit = v ? Math.max(0, along / v) : 1, own = Math.sqrt(Math.max(v * v * 0.25, v * v - Math.max(0, this.extra) * (1 - FEEL.give))); this.extra = 0; now = own * Math.max(FEEL.keep, fit + (1 - fit) * FEEL.soft * fit);
      this.say('land', { fit, hard: v * Math.sqrt(Math.max(0, 1 - fit * fit)) }); if (fit < 0.7) this.miss();
      this.fit = fit;
    }
    now = Math.max(now, FEEL.trot); if (!was) { const flow = Math.min(v, this.vx * l); if (flow > now) { this.tired += Math.log(flow / now); now = flow; } } // what a landing costs is taken off bit by bit, the picture never jerks
    this.y = g.y; this.vx = now * tx; this.vy = now * ty; this.ground = true; this.slope = g.s;
    // a slide: down a hillside with the finger on the screen, through the bottom, and off again
    if (g.s < -0.12) { if (!this.dip) this.dip = { from: this.y, held: 0, all: 0, v: now }; this.dip.all++; if (this.held) this.dip.held++; this.dip.low = this.y; }
    else if (g.s > 0.1 && this.dip) { const d = this.dip; this.dip = null; const drop = d.from - d.low; if (drop > 26 && d.held > d.all * 0.55 && now > 330) this.near = { x: this.x, v: now, held: 0 }; else if (drop > 26) this.miss(); }
    if (this.near && this.held && g.s > 0.1 && (this.near.held += STEP) > 0.16) { this.near = null; this.miss(); } // pressing uphill spoils it
    if (this.near && g.s < 0) { this.near = null; } // never got off the ground: neither good nor bad
  }
  leave() { if (this.near) { this.near = null; this.slides++; this.row++; this.best = Math.max(this.best, this.row); this.gain(POINTS.slide); this.say('slide', { row: this.row }); } this.say('leave'); this.dip = null; }
  miss() { if (this.row) this.say('miss'); this.row = 0; this.near = null; }

  count(dt) {
    if (this.x > this.far) { this.gain((this.x - this.far) / METRE * POINTS.metre); this.way += (this.x - this.far) / METRE; this.far = this.x; }
    const v = this.swing; if (!this.rainbow && v > RAINBOW.on) { this.rainbow = true; this.bow = 0; this.say('rainbow'); } else if (this.rainbow && v < RAINBOW.off) { this.rainbow = false; this.say('fade'); }
    if (this.rainbow) { this.bow += dt; this.longest = Math.max(this.longest, this.bow); }
    const q = this.land.at(this.x); if (q.n > this.isle) { this.isle = q.n; if (q.first) { this.lands++; this.gain(POINTS.land); this.say('enter', { id: q.id, before: q.before.id }); } }
    if (this.look !== q.n) { this.look = q.n; this.due = q.n > this.flown && comes(this.seed, q.n); } if (this.due && !this.flyer && this.x > q.x0 + 700) { this.due = false; this.flown = q.n; this.flyer = new Flyer(which(this.seed, q.n, this.mine), this); this.say('legend', { id: this.flyer.id }); }
    if (this.flyer) { this.flyer.step(dt, this); if (this.flyer.touches(this)) { this.flyer.catch(); this.gain(POINTS.legend); this.say('caught', { id: this.flyer.id, fresh: !this.mine.includes(this.flyer.id) }); } if (this.flyer.gone) this.flyer = null; }
    this.high = Math.max(this.high, this.y);
    if (this.y > 380) for (const q of this.land.at(this.x).clouds) if (!this.touched.has(q.id) && Math.abs(q.x - this.x) < 62 * q.r + 18 && Math.abs(q.y - this.y - 24) < 34 * q.r + 30) { this.touched.add(q.id); this.clouds++; this.gain(POINTS.cloud); this.say('cloud', { cloud: q }); }
    if (this.ground) this.aloft = 0; else this.sail = Math.max(this.sail, this.aloft += dt); // the longest flight
    const n0 = Math.floor((this.t - dt + HOURS.start + HOURS.dawn * 0.6) / ROUND), n1 = Math.floor((this.t + HOURS.start + HOURS.dawn * 0.6) / ROUND); if (n1 > n0) { this.nights++; this.say('morning'); }
    const h = this.hour.night > 0.5; if (h !== !!this.dark) { this.dark = h; if (h) this.say('night'); }
  }
}
