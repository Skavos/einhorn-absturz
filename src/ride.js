// The ride itself, without any picture: weight, hills, sea, night, rainbow and points. Always the same steps for the same touches.
import { Land, SEA } from './hills.js';

export const STEP = 1 / 120;
export const FEEL = {
  fall: 300,        // how the unicorn falls on its own: little, so it sails far
  heavy: 900,       // and what holding the finger adds to it
  late: 0.35,       // how much of that is left uphill: letting go a little late costs hardly anything
  air: 0.05, wind: 0.00015, // what slows it: a little always, more the faster it is
  trot: 200,        // it never gets slower than this along the ground
  soft: 0.9,        // how much of a bad landing is forgiven
  keep: 0.55,       // and what is left of the speed at the very least
  fastest: 1300,
};
export const RAINBOW = { on: 780, off: 590, full: 1100 }; // swing at which it appears, at which it is gone, at which it is widest
export const NIGHT = { behind: 1900, slow: 290, more: 26, most: 620 }; // starts that far behind, gets a little quicker with every island
export const POINTS = { metre: 1, slide: 20, cloud: 20, island: 100 };
const METRE = 40;

export class Ride {
  constructor(seed) {
    this.seed = seed; this.land = new Land(seed); this.land.isle(2);
    const x = -8, g = this.land.ground(x);
    Object.assign(this, { x, y: g.y, vx: 0, vy: 0, ground: true, slope: g.s, held: false, t: 0, isle: 1, night: x - NIGHT.behind, asleep: false, started: false,
      rainbow: false, points: 0, far: x, slides: 0, row: 0, clouds: 0, bow: 0, longest: 0, best: 0, high: 0, events: [] });
    this.dip = null; this.touched = new Set();
  }
  get speed() { return Math.hypot(this.vx, this.vy); }
  get swing() { return Math.sqrt(this.vx * this.vx + this.vy * this.vy + 2 * FEEL.fall * Math.max(0, this.y - 40)); } // speed and height in one: high up it is slow, but nothing is lost
  get lead() { return this.x - this.night; }
  say(kind, more) { this.events.push({ kind, x: this.x, y: this.y, ...more }); }
  gain(n) { this.points += n * (this.rainbow ? 2 : 1); }

  step(dt = STEP) {
    if (this.asleep) return; const F = FEEL, was = this.ground; this.t += dt;
    if (!this.started) { this.started = true; this.vx = 190; }
    const pull = F.fall + (this.held ? F.heavy * (was && this.slope > 0 ? F.late : 1) : 0), v0 = this.speed, slow = Math.exp(-(F.air + F.wind * v0) * dt);
    this.vy -= pull * dt; this.vx *= slow; this.vy *= slow; this.x += this.vx * dt; this.y += this.vy * dt;
    const g = this.land.ground(this.x);
    if (g && this.y <= g.y + (was ? 0.02 : 0)) this.touch(g, was); else { if (was && this.ground) this.leave(); this.ground = false; this.slope = g ? g.s : 0; if (!g && this.y < SEA) this.splash(); }
    const v = this.speed; if (v > F.fastest) { this.vx *= F.fastest / v; this.vy *= F.fastest / v; }
    this.count(dt);
  }
  touch(g, was) {
    const l = Math.hypot(1, g.s), tx = 1 / l, ty = g.s / l, v = this.speed, along = this.vx * tx + this.vy * ty; let now;
    if (was) now = along > 0 ? v * Math.min(1, along / (v || 1) + 0.02) : along; // sliding through a dip costs nothing
    else { // landing: what points into the hill is lost, some of it forgiven
      const fit = v ? Math.max(0, along / v) : 1; now = v * Math.max(FEEL.keep, fit + (1 - fit) * FEEL.soft * fit);
      this.say('land', { fit, hard: v * Math.sqrt(Math.max(0, 1 - fit * fit)) }); if (fit < 0.8) this.miss();
      this.fit = fit;
    }
    now = Math.max(now, FEEL.trot); this.y = g.y; this.vx = now * tx; this.vy = now * ty; this.ground = true; this.slope = g.s;
    // a slide: down a hillside with the finger on the screen, through the bottom, and off again
    if (g.s < -0.12) { if (!this.dip) this.dip = { from: this.y, held: 0, all: 0, v: now }; this.dip.all++; if (this.held) this.dip.held++; this.dip.low = this.y; }
    else if (g.s > 0.1 && this.dip) { const d = this.dip; this.dip = null; const drop = d.from - d.low; if (drop > 26 && d.held > d.all * 0.55 && now > 330) this.near = { x: this.x, v: now, held: 0 }; else if (drop > 26) this.miss(); }
    if (this.near && this.held && g.s > 0.1 && (this.near.held += STEP) > 0.16) { this.near = null; this.miss(); } // pressing uphill spoils it
    if (this.near && g.s < 0) { this.near = null; } // never got off the ground: neither good nor bad
  }
  leave() { if (this.near) { this.near = null; this.slides++; this.row++; this.best = Math.max(this.best, this.row); this.gain(POINTS.slide); this.say('slide', { row: this.row }); } this.say('leave'); this.dip = null; }
  miss() { if (this.row) this.say('miss'); this.row = 0; this.near = null; }
  splash() { this.y = SEA; this.vy = Math.max(300, -this.vy * 0.42); this.vx = Math.max(300, this.vx * 0.72); this.miss(); this.say('splash'); }

  count(dt) {
    if (this.x > this.far) { this.gain((this.x - this.far) / METRE * POINTS.metre); this.far = this.x; }
    const v = this.swing; if (!this.rainbow && v > RAINBOW.on) { this.rainbow = true; this.bow = 0; this.say('rainbow'); } else if (this.rainbow && v < RAINBOW.off) { this.rainbow = false; this.say('fade'); }
    if (this.rainbow) { this.bow += dt; this.longest = Math.max(this.longest, this.bow); }
    const n = this.land.at(this.x).n; if (n > this.isle && this.ground) { this.isle = n; this.gain(POINTS.island); this.say('island', { n }); }
    this.high = Math.max(this.high, this.y);
    if (this.y > 300) for (const q of this.land.at(this.x).clouds) if (!this.touched.has(q.id) && Math.abs(q.x - this.x) < 62 * q.r + 18 && Math.abs(q.y - this.y - 24) < 34 * q.r + 24) { this.touched.add(q.id); this.clouds++; this.gain(POINTS.cloud); this.say('cloud', { cloud: q }); }
    this.night += Math.min(NIGHT.most, NIGHT.slow + NIGHT.more * (this.isle - 1)) * dt;
    if (this.night >= this.x) { this.asleep = true; this.say('night'); }
  }
}
