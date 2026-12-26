// Puts the picture together. World units, 1 unit = z points of the screen.
import { Meadow, blades } from './meadow.js';
import { LANDS, isleOf } from './lands.js';
import { Air } from './air.js';
import { back, sea, night, light, before, over, cloud } from './sky.js';
import { mix, clamp, oval } from './art.js';
import { star } from './unicorn.js';

export const FONT = '"Grandstander", sans-serif';
export class View {
  constructor(cv) { this.cv = cv; this.c = cv.getContext('2d', { alpha: false }); this.bits = []; this.words = []; this.t = 0; this.resize(); }
  resize() {
    const W = innerWidth, H = innerHeight, d = Math.min(2, devicePixelRatio || 1); Object.assign(this, { W, H, d }); this.cv.width = Math.round(W * d); this.cv.height = Math.round(H * d);
    this.tall = H > W; this.base = this.tall ? Math.min(W / 680, H / 640) : Math.max(H / 500, W / 1300); this.sea = this.tall ? H * 0.83 : H - Math.max(26, H * 0.075); this.at = W * (this.tall ? 0.25 : 0.24);
    this.z ??= this.base; this.zv = 0; this.z = Math.min(this.z, this.base); this.meadow?.size(this.S);
  }
  get S() { return Math.min(2.4, this.base * this.d); }
  land(land, look = LANDS[0]) { this.look = look; this.air = new Air(look.air); this.meadow = new Meadow(land, look); this.meadow.size(this.S); this.z = this.base; this.zv = 0; this.day = 1; this.dark = null; this.bits.length = this.words.length = 0; }

  // s: { x, y, turn, speed, ground, ride, unicorn, trail, asleep, signs }
  draw(dt, s) {
    const { c, W, H, d } = this, ride = s.ride; this.t += dt; const t = this.t;
    // the camera steps back when it goes high or fast, and never jumps
    const want = Math.max(this.base * 0.5, Math.min(this.base * (1 - 0.13 * clamp((s.speed - 500) / 600)), (this.sea - 12) / (Math.max(0, s.y + clamp(ride.vy, 0, 500) * 0.12) + 118))), w0 = 5.2; this.zv += ((want - this.z) * w0 * w0 - 2 * w0 * this.zv) * dt; this.z = Math.max(0.2, this.z + this.zv * dt);
    const z = this.z, cam = { x: s.x, z, k: this.base, sea: this.sea + (this.lift = Math.max(0, (s.y + 118) * z - (this.sea - 12))) }, lead = ride.lead; this.day = mix(this.day, clamp(lead / 2000), 1 - Math.exp(-dt * 1.4)); if (s.asleep) this.day = Math.max(0, this.day - dt * 0.5); const day = this.day, real = light(day, this.look.sky), L = before(real), tint = real.tint;
    const screen = () => c.setTransform(d, 0, 0, d, 0, 0), world = () => c.setTransform(d * z, 0, 0, d * z, d * (this.at - s.x * z), d * cam.sea);
    screen(); back(c, W, H, cam, day, L, t);
    const left = s.x - this.at / z, right = s.x + (W - this.at) / z; world();
    this.meadow.draw(c, left, right); if (s.signs) this.signs(s.signs, left, right);
    for (let n = Math.max(1, ride.isle - 1); n <= ride.isle + 2; n++) for (const q of ride.land.isle(n).clouds) if (q.x > left - 90 && q.x < right + 90) { const got = ride.touched.has(q.id); q.puff = mix(q.puff ?? 0, got ? 1 : 0, 1 - Math.exp(-dt * 7)); cloud(c, q.x, -q.y - Math.sin(t * 0.9 + q.x) * 4 + q.puff * 6, q.r * (1 + 0.14 * Math.sin(q.puff * Math.PI)), L.cloud, got ? 'awake' : 'asleep'); }
    screen(); sea(c, W, H, cam, L, t);
    if (tint) { c.globalCompositeOperation = 'multiply'; c.fillStyle = tint; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
    this.air.draw(c, W, H, dt, cam, tint, this.base);
    const edge = this.at + (ride.night - s.x) * z - 6; this.dark = s.asleep ? mix(this.dark ?? edge, W + 60, 1 - Math.exp(-dt * 1.5)) : edge; night(c, W, H, this.dark, t);
    world(); s.trail.draw(c); this.dust(dt);
    c.save(); c.translate(s.x, -s.y); s.unicorn.draw(c, this.tall ? 1.12 : 1); c.restore();
    if (s.ground && this.look.top === 'grass') { const g = isleOf(this.look, ride.land.at(s.x).n), q = {}, y = x => -(ride.land.ground(x, q)?.y ?? -99); c.fillStyle = over(over(g.ground[0], tint), s.asleep ? '#7f8cc4' : null); blades(c, ride.seed + 12, s.x - 30, s.x + 34, x => y(x) + 3, 8.5, 4, 2.5); }
    this.sx = s.x; this.sy = s.y; this.say(dt, left, right); screen();
  }
  // Signs on the first hills, as long as they are needed
  signs(list, left, right) { const c = this.c; c.font = `800 21px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const q of list) if (q.x > left - 80 && q.x < right + 80) { const w = c.measureText(q.text).width + 24; c.save(); c.translate(q.x, -q.y); c.fillStyle = '#7a4c2c'; c.fillRect(-3.5, -52, 7, 60); c.rotate(q.tilt); c.fillStyle = '#8f5c36'; c.beginPath(); c.roundRect(-w / 2, -75, w, 35, 2); c.fill(); c.fillStyle = '#fff6df'; c.beginPath(); c.roundRect(-w / 2 + 3, -72, w - 6, 29, 1.5); c.fill(); c.fillStyle = '#1d3b24'; c.fillText(q.text, 0, -56); c.restore(); } }

  // small bits that fly about: grass, drops, stars
  burst(x, y, n, colours, { vx = 0, vy = 120, wide = 160, up = 160, life = 0.7, size = 4, shape = 'bit' } = {}) { for (let i = 0; i < n && this.bits.length < 150; i++) this.bits.push({ x: x + (Math.random() - 0.5) * 16, y, vx: vx + (Math.random() - 0.5) * wide, vy: vy + Math.random() * up, a: Math.random() * 6, w: (Math.random() - 0.5) * 14, life, t: life * (0.6 + 0.4 * Math.random()), size: size * (0.6 + 0.7 * Math.random()), q: colours[Math.floor(Math.random() * colours.length)], shape }); }
  dust(dt) { const c = this.c; this.bits = this.bits.filter(b => (b.t -= dt) > 0); for (const b of this.bits) { b.vy -= (b.shape === 'star' ? 120 : 430) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; const s = b.size * Math.min(1, b.t * 4); c.save(); c.translate(b.x, -b.y); c.rotate(b.a); c.fillStyle = b.q; if (b.shape === 'star') star(c, 0, 0, s * 1.5); else if (b.shape === 'drop') { oval(c, 0, 0, s * 0.7); c.fill(); } else c.fillRect(-s / 2, -s, s * 0.7, s * 2); c.restore(); } }
  // words that rise from the place where something happened
  word(text, x, y, big) { if (big) this.words.length = 0; this.words.push({ text, x: Math.max(-20, x - (this.sx ?? x)), y: Math.max(62, y - (this.sy ?? y)), t: 0, big }); // they ride along above the unicorn, so they can be read and never cover it
    if (this.words.length > 4) this.words.shift(); }
  say(dt, left, right) { const c = this.c; this.words = this.words.filter(w => (w.t += dt) < 1.25); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (const w of this.words) { const k = 1 / Math.max(0.55, this.z), pop = w.t < 0.18 ? 0.6 + 0.4 * Math.sin(w.t / 0.18 * Math.PI / 2) : 1; c.globalAlpha = clamp((1.25 - w.t) * 3.5); c.font = `800 ${(w.big ? 27 : 20) * k * pop}px ${FONT}`; const y = -(this.sy + w.y + 26 * Math.sqrt(w.t)), half = c.measureText(w.text).width / 2 + 9 * k, x = clamp(this.sx + w.x, left + half, right - half); c.strokeStyle = '#1d3b24'; c.lineWidth = 5 * k; c.strokeText(w.text, x, y); c.fillStyle = '#fffdf0'; c.fillText(w.text, x, y); } c.globalAlpha = 1; }
}
