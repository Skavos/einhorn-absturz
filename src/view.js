// Puts the picture together. World units, 1 unit = z points of the screen.
import { Meadow, blades, bloom } from './meadow.js';
import { Critters } from './critters.js';
import { palette, landOf } from './lands.js';
import { Air } from './air.js';
import { back, night, light, melt, before, over, cloud, shower, GREY } from './sky.js';
import { weather, WET } from './weather.js';
import { puddles, wades } from './mud.js';
import { mix, clamp, oval } from './art.js';
import { Unicorn } from './unicorn.js';
import { star, heart } from './star.js';
import { Trail } from './trail.js';
import { UNICORNS } from './unicorns.js';

export const FONT = '"Grandstander", sans-serif';
const smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export class View {
  constructor(cv) { this.cv = cv; this.c = cv.getContext('2d', { alpha: false }); this.bits = []; this.words = []; this.t = 0; this.resize(); }
  resize() {
    const W = innerWidth, H = innerHeight, d = Math.min(2, devicePixelRatio || 1); Object.assign(this, { W, H, d }); this.cv.width = Math.round(W * d); this.cv.height = Math.round(H * d);
    this.tall = H > W; this.base = this.tall ? Math.min(W / 680, H / 640) : Math.max(H / 570, W / 1400); this.sea = this.tall ? H * 0.9 : H - Math.max(22, H * 0.06); this.at = W * (this.tall ? 0.25 : 0.24);
    this.z ??= this.base; this.zv = 0; this.z = Math.min(this.z, this.base); this.meadow?.size(this.S);
  }
  get S() { return Math.min(2.4, this.base * this.d); }
  land(land) { this.airs = new Map(); this.meadow = new Meadow(land); this.critters = new Critters(land); this.guests = []; this.flyer = null; this.meadow.size(this.S); this.z = this.base; this.zv = 0; this.day = null; this.dark = this.rain = this.soaked = this.bow = 0; this.sx = this.sy = undefined; this.lag = this.run = 0; this.bits.length = this.words.length = 0; this.was = null; }
  air(kind) { if (!this.airs.has(kind)) this.airs.set(kind, new Air(kind)); return this.airs.get(kind); }

  // s: { x, y, turn, speed, ground, ride, unicorn, trail, asleep, signs, noon }; noon = always daylight, for the start page
  draw(dt, s) {
    const { c, W, H, d } = this, ride = s.ride; this.t += dt; const t = this.t;
    // the camera steps back when it goes high or fast, and never jumps
    const want = Math.max(this.base * 0.5, Math.min(this.base * (1 - 0.2 * clamp((s.speed - 520) / 700)), (this.sea - 12) / (Math.max(0, s.y + clamp(ride.vy, 0, 500) * 0.12, ride.flyer && ride.flyer.x < s.x + 500 ? ride.flyer.y + 10 : 0) + 118))), w0 = 5.2; this.zv += ((want - this.z) * w0 * w0 - 2 * w0 * this.zv) * dt; this.z = Math.max(0.2, this.z + this.zv * dt);
    const at = s.x + ride.land.moved, went = at - (this.was ?? at); this.was = at; if (dt) { const w1 = 9; this.run += (this.lag * w1 * w1 + 2 * w1 * (went / dt - this.run)) * dt; this.lag += went - this.run * dt; } const eye = s.x - this.lag; // it follows softly: whoever gets faster is a little ahead of it
    const z = this.z, cam = { x: eye, z, k: this.base, sea: this.sea + (this.lift = Math.max(0, (s.y + 118) * z - (this.sea - 12))) }, h = ride.hour; this.slid = (this.slid ?? 0) + (dt ? this.run * dt : 0) * z; const far = { ...cam, x: eye + ride.land.moved, slid: this.slid }; // far = where it really is, for everything that drifts by slower
    this.day = s.asleep ? Math.max(0, (this.day ?? 1) - dt * 0.5) : mix(this.day ?? (s.noon ? 1 : h.sun), s.noon ? 1 : h.sun, 1 - Math.exp(-dt * 1.8)); this.dark = mix(this.dark, s.asleep ? 1 : s.noon ? 0 : h.night, 1 - Math.exp(-dt * (s.asleep ? 1.5 : 1.8))); const day = this.day, here = ride.land.at(s.x), old = here.before && here.from >= ride.land.first && s.x < ride.land.isle(here.from).x0 + 1500 ? here.before : null, w = old ? smooth((s.x - ride.land.isle(here.from).x0 + 300) / 1800) : 1; // the sky passes slowly from one landscape to the next
    // a shower by day, and a rainbow only where it has rained
    const air = s.noon || s.asleep ? weather(0, -1e9) : weather(ride.seed, ride.t), wet = (old && WET.has(old.id) ? 1 - w : 0) + (WET.has(here.id) ? w : 0); this.rain = mix(this.rain, air.rain * wet, 1 - Math.exp(-dt * 3)); this.soaked = air.rain || air.bow ? Math.max(this.soaked, this.rain) : 0; this.bow = mix(this.bow, air.bow * wet * (this.soaked > 0.5 ? 1 : 0) * clamp((day - 0.35) * 6), 1 - Math.exp(-dt * 3));
    let real = old ? melt(light(day, landOf(old.id).sky), light(day, here.look.sky), w) : light(day, here.look.sky); if (this.rain > 0.01) real = melt(real, GREY, this.rain * 0.62); const L = before(real), tint = real.tint;
    const screen = () => c.setTransform(d, 0, 0, d, 0, 0), world = () => c.setTransform(d * z, 0, 0, d * z, d * (this.at - eye * z), d * cam.sea);
    screen(); back(c, W, H, far, day, L, t, h.way, this.bow, air.drawn);
    const left = eye - this.at / z, right = eye + (W - this.at) / z; world();
    this.meadow.draw(c, left, right, (H - cam.sea) / z + 20); puddles(c, ride.land, left, right, t); if (s.signs) this.signs(s.signs, left, right); this.critters.draw(c, dt, left, right, s);
    for (let n = Math.max(ride.land.first, ride.isle - 1); n <= ride.isle + 2; n++) for (const q of ride.land.isle(n).clouds) if (q.x > left - 90 && q.x < right + 90) { const got = ride.touched.has(q.id); q.puff = mix(q.puff ?? 0, got ? 1 : 0, 1 - Math.exp(-dt * 7)); cloud(c, q.x, -q.y - Math.sin(t * 0.9 + q.x) * 4 + q.puff * 6, q.r * (1 + 0.14 * Math.sin(q.puff * Math.PI)), L.cloud, got ? 'awake' : 'asleep'); }
    screen();
    if (tint) { c.globalCompositeOperation = 'multiply'; c.fillStyle = tint; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
    if (old) this.air(landOf(old.id).air).draw(c, W, H, dt, far, tint, this.base, day, 1 - w); this.air(here.look.air).draw(c, W, H, dt, far, tint, this.base, day, w);
    if (this.rain > 0.02) { shower(c, W, H, this.rain, t, this.slid, s.speed); s.unicorn.mud -= s.unicorn.mud * dt * this.rain * 0.5; if (Math.random() < dt * 24 * this.rain) { const x = mix(left, right, Math.random()); this.burst(x, ride.land.ground(x).y + 2, 2, ['#f2fbff'], { vy: 34, up: 60, wide: 80, life: 0.3, size: 2.6, shape: 'drop' }); } }
    night(c, W, H, mix(-70, W + 60, this.dark), t, ride.seed);
    world(); this.guest(dt, s, left, right); this.legend(dt, s, left, right); s.trail.draw(c); this.dust(dt);
    c.save(); c.translate(s.x, -s.y); s.unicorn.draw(c, this.tall ? 1.12 : 1); c.restore(); this.spot = { x: this.at + this.lag * z, y: cam.sea - (s.y + 26) * z, r: Math.max(32, 44 * z) }; // where a finger strokes it
    if (s.ground && here.look.top === 'grass' && !wades(ride.land, s.x)) { const g = palette(here.look, here.i), q = {}, y = x => -ride.land.ground(x, q).y; c.fillStyle = over(over(g.ground[0], tint), this.dark > 0.45 ? '#7f8cc4' : null); blades(c, ride.seed + 12, s.x - 30, s.x + 34, x => y(x) + 3, 8.5, 4, 2.5, ride.land.moved); }
    if (s.ground && !s.asleep && here.look.bloom && Math.random() < dt * 26 * bloom(ride.seed, at)) this.burst(s.x - 6, s.y + 7, 1, [here.look.air === 'leaf' ? '#ffd766' : '#ffffff', '#ffb7cb', '#ffe27a', '#ff8a7a'], { vx: s.speed * 0.45, vy: 90, up: 130, wide: 130, life: 1.1, size: 4.4, shape: 'petal' }); // flowers let go of a petal or two
    this.sx = s.x; this.sy = s.y; this.say(dt, left, right); screen();
  }
  pull(dx) { this.meadow.pull(dx); this.sx -= dx; for (const b of this.bits) b.x -= dx; for (const g of [...this.guests, ...this.flyer ? [this.flyer] : []]) { g.x -= dx; g.trail.pull(dx); } } // the land moved back, see hills.js
  // A unicorn that was just set free gallops past, with its own trail and its name
  welcome(design) { this.guests.push({ u: new Unicorn(design), trail: new Trail(design.trail, design.style), name: design.name, t: 0 }); }
  guest(dt, s, left, right) {
    const g = this.guests[0], c = this.c; if (!g) return; const T = 3.9, wide = right - left; g.t += dt; const f = g.t / T * 2 - 1, x = left + wide * (0.56 + 0.72 * (0.42 * f + 0.58 * f * f * f)), h = s.ride.land.ground(x), v = clamp((x - (g.x ?? x)) / (dt || 1 / 60), 60, 2400);
    if (g.y == null) { g.y = h.y; g.vy = 0; } if (dt) { g.vy -= 1500 * dt; g.y += g.vy * dt; } g.air = g.y > h.y + 2; if (g.y <= h.y) { g.vy = clamp(h.s * v * 0.72, -900, 640); g.y = h.y; } g.x = x; // it hops from hill to hill
    const turn = g.air ? -Math.atan2(g.vy, v) * 0.6 : -Math.atan(h.s); g.u.move(dt, { what: g.air ? 'fly' : 'slide', turn, speed: 0.8, joy: 1 }); const a = g.u.turn; if (dt) g.trail.follow(dt, x - 17 * Math.cos(a) + 17 * Math.sin(a), -(g.y + 17 * Math.cos(a) + 17 * Math.sin(a)), true, 0.4);
    g.trail.draw(c); c.save(); c.translate(x, -g.y); g.u.draw(c, this.tall ? 1.12 : 1); c.restore();
    this.name(`Neu: ${g.name}`, x, g.y, clamp(Math.min(g.t * 4, (T - g.t) * 3)), s, left, right);
    if (g.t > T) this.guests.shift();
  }
  name(text, x, y, shown, s, left, right) { // above an animal that is not the rider's own
    const c = this.c, k = 1 / Math.max(0.55, this.z); c.font = `800 ${24 * k}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const half = c.measureText(text).width / 2 + 12 * k, X = clamp(x, left + half, right - half), Y = Math.min(-y - 84 - 12 * k, this.words.length && Math.abs(X - s.x) < half + 170 * k ? -s.y - 150 - 40 * k : 0); c.globalAlpha = shown; c.strokeStyle = '#1d3b24'; c.lineWidth = 5 * k; c.strokeText(text, X, Y); c.fillStyle = '#fffdf0'; c.fillText(text, X, Y); c.globalAlpha = 1;
  }
  // A legendary one in the sky (pegasus.js). When the ride stops it simply flies on and away
  legend(dt, s, left, right) {
    const q = s.ride.flyer, c = this.c; let f = this.flyer; if (q && !s.asleep && f?.q !== q) { const d = UNICORNS.find(u => u.id === q.id); f = this.flyer = { q, u: new Unicorn(d), trail: new Trail(d.trail, d.style), name: d.name, x: q.x, y: q.y, t: 0 }; } if (!f) return;
    if (q === f.q && !s.asleep) { f.x = q.x + (s.x - s.ride.x); f.y = q.y; f.vx = q.vx; f.vy = q.vy; } else { f.x += Math.max(500, f.vx + 300) * dt; f.y += 260 * dt; f.vy = 260; }
    if (f.q.got) f.t += dt; f.u.move(dt, { what: 'fly', turn: -Math.atan2(clamp(f.vy, -260, 260), Math.max(420, f.vx)) * 0.8 - 0.06, speed: 0.75, joy: f.q.got ? 1 : 0 }); const a = f.u.turn; if (dt) f.trail.follow(dt, f.x - 17 * Math.cos(a) + 17 * Math.sin(a), -(f.y + 17 * Math.cos(a) + 17 * Math.sin(a)), true, 0.5);
    f.trail.draw(c); c.save(); c.translate(f.x, -f.y); f.u.draw(c, this.tall ? 1.25 : 1.12); c.restore();
    if (f.fresh && f.t < 3) this.name(`Neu: ${f.name}`, f.x, f.y + 26, clamp(Math.min(f.t * 6, (3 - f.t) * 3)), s, left, right);
    if (q !== f.q && f.x > right + 700) this.flyer = null;
  }
  // Signs on the first hills, as long as they are needed
  signs(list, left, right) { const c = this.c; c.font = `800 21px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const q of list) if (q.x > left - 80 && q.x < right + 80) { const w = c.measureText(q.text).width + 24; c.save(); c.translate(q.x, -q.y); c.fillStyle = '#7a4c2c'; c.fillRect(-3.5, -52, 7, 60); c.rotate(q.tilt); c.fillStyle = '#8f5c36'; c.beginPath(); c.roundRect(-w / 2, -75, w, 35, 2); c.fill(); c.fillStyle = '#fff6df'; c.beginPath(); c.roundRect(-w / 2 + 3, -72, w - 6, 29, 1.5); c.fill(); c.fillStyle = '#1d3b24'; c.fillText(q.text, 0, -56); c.restore(); } }

  // small bits that fly about: grass, drops, stars
  burst(x, y, n, colours, { vx = 0, vy = 120, wide = 160, up = 160, life = 0.7, size = 4, shape = 'bit' } = {}) { for (let i = 0; i < n && this.bits.length < 150; i++) this.bits.push({ x: x + (Math.random() - 0.5) * 16, y, vx: vx + (Math.random() - 0.5) * wide, vy: vy + Math.random() * up, a: Math.random() * 6, w: (Math.random() - 0.5) * 14, life, t: life * (0.6 + 0.4 * Math.random()), size: size * (0.6 + 0.7 * Math.random()), q: colours[Math.floor(Math.random() * colours.length)], shape }); }
  dust(dt) { const c = this.c; this.bits = this.bits.filter(b => (b.t -= dt) > 0); for (const b of this.bits) { b.vy -= (b.shape === 'star' || b.shape === 'heart' ? 120 : b.shape === 'petal' ? 170 : 430) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; const s = b.size * Math.min(1, b.t * 4); c.save(); c.translate(b.x, -b.y); c.rotate(b.a); c.fillStyle = b.q; if (b.shape === 'star') star(c, 0, 0, s * 1.5); else if (b.shape === 'heart') heart(c, 0, 0, s * 1.5, -b.a + Math.sin(b.a) * 0.3); else if (b.shape === 'petal') { oval(c, 0, 0, s, s * (0.25 + 0.35 * Math.abs(Math.sin(b.t * 7)))); c.fill(); } else if (b.shape === 'drop') { oval(c, 0, 0, s * 0.7); c.fill(); } else c.fillRect(-s / 2, -s, s * 0.7, s * 2); c.restore(); } }
  // words that rise from the place where something happened
  called(text) { this.words = [{ text, x: 0, y: -34 / Math.max(0.55, this.z), t: 0, big: true, stay: 2.4, calm: true }]; } // the name of the one that waits at the start, below its feet
  word(text, x, y, big) { if (big) this.words.length = 0; for (const w of this.words) if (w.t < 0.6) w.y += (w.big ? 34 : 26) / Math.max(0.55, this.z); this.words = this.words.filter(w => this.sy + w.y < this.sea / this.z - 24); // what stands there already makes room, or goes if there is none
    this.words.push({ text, x: Math.max(-20, x - (this.sx ?? x)), y: Math.max(62, y - (this.sy ?? y)), t: 0, big, stay: 1.25 }); // they ride along above the unicorn, so they can be read and never cover it
    if (this.words.length > 4) this.words.shift(); }
  say(dt, left, right) { const c = this.c; this.words = this.words.filter(w => (w.t += dt) < w.stay); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (const w of this.words) { const k = 1 / Math.max(0.55, this.z), pop = w.t < 0.18 ? 0.6 + 0.4 * Math.sin(w.t / 0.18 * Math.PI / 2) : 1; c.globalAlpha = clamp((w.stay - w.t) * 3.5); c.font = `800 ${(w.big ? 27 : 20) * k * pop}px ${FONT}`; const y = -(this.sy + w.y + (w.calm ? 0 : 26 * Math.sqrt(w.t))), half = c.measureText(w.text).width / 2 + 9 * k, hud = this.W > 600 && this.sea + (this.lift ?? 0) + y * this.z < 64 ? 260 / this.z : 0, x = clamp(this.sx + w.x, left + hud + half, right - half); c.strokeStyle = '#1d3b24'; c.lineWidth = 5 * k; c.strokeText(w.text, x, y); c.fillStyle = '#fffdf0'; c.fillText(w.text, x, y); } c.globalAlpha = 1; }
}
