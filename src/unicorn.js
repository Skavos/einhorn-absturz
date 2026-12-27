// The unicorn: built from square blocks, only mane and tail are soft and blow in the wind.
// Drawn fresh for every picture from a handful of numbers, so every move flows into the next.
// Its place is between the hooves on the ground, x points forwards, y down. About 75 units long, view.js scales it.
import { TAU, mix, clamp, blob } from './art.js';
import { PATTERNS, WEAR } from './wear.js';
import { piglet } from './pig.js';
import { star } from './star.js';
import { spots } from './mud.js';

const SPOTS = [[-13, -12, 4.6], [2, -9.8, 3.3], [-4, -18, 2.4], [12, -16.6, 2.6]]; // where mud sticks to a pig

const POSES = { // near and far front leg, near and far hind leg (0 = straight down, plus = forwards), body height, neck and chin turn, length
  stand: { f1: 0, f2: 0, h1: 0, h2: 0, up: 0, neck: 0, chin: 0, ear: 0, long: 1 },
  walk:  { f1: 0, f2: 0, h1: 0, h2: 0, up: 0, neck: 0.03, chin: 0, ear: 0.1, long: 1 },
  slide: { f1: 1.45, f2: 1.25, h1: -1.45, h2: -1.25, up: -9, neck: 0.12, chin: 0.02, ear: 0.6, long: 1.03 },
  fly:   { f1: 0.95, f2: 0.55, h1: -0.95, h2: -0.55, up: -2, neck: -0.06, chin: -0.04, ear: 0.3, long: 1 },
  dive:  { f1: 1.6, f2: 1.45, h1: -1.6, h2: -1.45, up: -8, neck: 0.42, chin: -0.1, ear: 1, long: 1.07 },
  sleep: { f1: 1.57, f2: 1.57, h1: 1.57, h2: 1.57, up: -9, neck: 1.42, chin: -1.36, ear: 0.4, long: 1 },
};
// Hair is one smooth shape in coloured stripes. Each has two outlines: hanging down at rest and streaming back in the wind.
// out = the outer edge from root to tip, in = the edge along the neck; stripes lie between the two
const MANE = { // it grows from the crown all the way down the neck, so the neck is never bare
  out: [[[8, -12], [8, -12]], [[0, -17.5], [0, -18]], [[-9, -15.5], [-11, -19.5]], [[-15, -6.5], [-22, -18.5]], [[-16.5, 4.5], [-33, -16]], [[-18, 14.5], [-42, -13]]],
  in: [[[8, -10.5], [8, -10.5]], [[4, -8], [2, -6]], [[1, -2], [-1, 3]], [[0, 6], [-5, 13]], [[-2, 14], [-18, 13]], [[-7, 20], [-32, 7]]], tip: [[-21, 24], [-50, -5]], fan: [[-2.6, -3.6], [-0.6, -5.2]],
};
const TAIL = {
  out: [[[-18, -26], [-18, -26]], [[-26, -27], [-28, -28]], [[-32, -22], [-38, -28]], [[-35.5, -14.5], [-48, -26]]],
  in: [[[-18, -18], [-18, -18]], [[-24, -17], [-28, -18.5]], [[-27, -12.5], [-38, -18]], [[-30, -8], [-48, -17.5]]], tip: [[-38, -6.5], [-61, -22]], fan: [[-1.6, -3.2], [-1.4, -3.4]],
};

export class Unicorn {
  constructor(design) { this.design = design; this.p = { ...POSES.stand }; this.turn = 0; this.beat = 0; this.squash = 0; this.push = 0; this.blink = 2; this.t = 0; this.joy = 0; this.shut = 0; this.wind = 0; this.late = 0; this.before = 0; this.roll = 0; this.hop = 0; this.idle = 2.5; this.wing = 0; this.glad = 0; this.mud = 0; }
  // what: name of the pose; turn: angle of the body; speed: 0 to 1; joy: 0 or 1
  move(dt, { what, turn = 0, speed = 0, joy = 0 }) {
    const to = POSES[what], soft = r => 1 - Math.exp(-dt * r), k = soft(what === 'sleep' ? 4 : 13), still = what === 'sleep' || what === 'stand'; for (const q in to) this.p[q] = mix(this.p[q], to[q], k);
    this.wing = mix(this.wing, what === 'fly' ? 1 : what === 'slide' ? 0.42 : what === 'dive' ? 0.2 : 0, soft(9)); this.what = what; this.t += dt; this.beat += dt * (what === 'walk' ? 12 : what === 'fly' ? 7 : 0); this.turn += Math.atan2(Math.sin(turn - this.turn), Math.cos(turn - this.turn)) * soft(16);
    this.push += (-this.squash * 420 - this.push * 17) * dt; this.squash += this.push * dt; this.joy = mix(this.joy, this.glad ? 1 : joy, soft(this.glad ? 24 : 9)); this.mud = Math.max(0, this.mud - dt / 13); this.wind = mix(this.wind, still ? 0 : Math.max(0.12, speed), soft(6));
    this.shut = mix(this.shut, what === 'sleep' ? 1 : 0, soft(6)); if ((this.blink -= dt) < -0.13) this.blink = 1.6 + Math.random() * 3;
    this.roll = what === 'fly' ? Math.max(0, this.roll - dt / 0.85) : this.roll && this.roll < 0.5 ? Math.max(0, this.roll - dt * 5) : 0; // cut short when it dives or lands
    if (what === 'stand' && (this.idle -= dt) < 0) { this.idle = 2.6 + Math.random() * 3; this.hop = 1; } this.hop = what === 'stand' ? Math.max(0, this.hop - dt / 0.42) : 0; this.glad = what === 'stand' ? Math.max(0, this.glad - dt / 0.92) : 0; // waiting it takes a little jump now and then
    this.late = mix(this.late, clamp((turn - this.before) * 1.6, -0.6, 0.6), soft(10)); this.before = mix(this.before, turn, soft(7)); // hair follows a turn a little later
  }
  flip() { if (!this.roll) this.roll = 1; } // a somersault backwards, high up in the air
  cheer() { this.glad = 1; this.hop = 0; this.idle = 3.5; } // two jumps for joy, when somebody strokes it
  bump(hard) { this.push -= clamp(hard, 0, 1) * 5.2; } // a landing presses it flat for a moment

  draw(c, size = 1, plain) { // plain: one colour only, for the ones not yet set free
    const d = this.design, p = this.p, beat = this.beat, stride = this.what === 'walk' ? 0.6 : this.what === 'fly' ? 0.2 : 0, skin = plain ? null : PATTERNS[d.pattern], wear = WEAR[d.wear], ink = d.ink;
    const box = (x, y, w, h, q, r = 0.7) => { c.fillStyle = plain ?? q; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
    const leg = (x, a, far) => { c.save(); c.translate(x + 3.5, -11); c.rotate(-a); box(-3.5, -3, 7, 11, d.legs ?? (far ? d.shade : d.coat)); if (skin?.band && !far) { box(-3.5, 0.4, 7, 1.8, ink, 0.2); box(-3.5, 4, 7, 1.7, ink, 0.2); } box(-3.5, 7.2, 7, 3.8, d.hoof); c.restore(); };
    const hair = (q, phase) => { const w = clamp(this.wind * 1.25), n = d.mane.length, m = q.out.length, pace = 4 + this.wind * 10;
      const at = ([rest, wind], i, more = 0) => { const far = i / m, wave = Math.sin(this.t * pace - i * 0.95 + phase) * far * far * (0.7 + 3.2 * this.wind); return [mix(rest[0], wind[0], w) + wave * (1 - w) * 0.8 + more * mix(q.fan[0][0], q.fan[1][0], w), mix(rest[1], wind[1], w) + wave * (0.25 + w) + this.late * far * 16 + more * mix(q.fan[0][1], q.fan[1][1], w)]; };
      for (let k = n; k > 0; k--) { const part = k / n, edge = q.out.map((o, i) => { const a = at(o, i), b = at(q.in[i], i); return [mix(b[0], a[0], part), mix(b[1], a[1], part)]; }), back = q.in.map((o, i) => at(o, i)).reverse(); c.fillStyle = plain ?? d.mane[k - 1]; blob(c, [...edge, at(q.tip, m, k - 1 - (n - 1) / 2), ...back]); c.fill(); } };
    const s = clamp(this.squash, -0.3, 0.3); c.save(); c.scale(size, size); c.rotate(this.turn); if (this.roll) { const u = 1 - this.roll; c.translate(0, -24); c.rotate(-TAU * u * u * (3 - 2 * u)); c.translate(0, 24); } if (this.hop) c.translate(0, -44 * this.hop * (1 - this.hop)); if (this.glad) { const u = (1 - this.glad) * 2, f = u % 1; c.translate(0, -(u < 1 ? 68 : 46) * f * (1 - f)); c.rotate((u < 1 ? -0.22 : 0.16) * f * (1 - f) * 4); } c.scale((1 - s * 0.6) * p.long, (1 + s) / Math.sqrt(p.long)); c.translate(0, -p.up - (this.what === 'walk' ? Math.abs(Math.sin(beat)) * 3.5 : 0));
    const breath = this.what === 'sleep' ? 0.5 + Math.sin(this.t * 1.9) * 0.5 : 0;
    if (d.farm) { piglet(this, c, box, plain, breath); c.restore(); return; } wear?.far?.(c, box, d, this, plain);
    if (d.pig) { const w = this.wind; c.save(); c.translate(-21, -20); c.scale(1.25, 1.25); c.rotate(Math.sin(this.t * (4 + w * 8)) * 0.12 - w * 0.12); c.strokeStyle = plain ?? d.nose; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(1, 1); c.bezierCurveTo(-9 - w * 3, 3, -9 - w * 3, -9, -4 - w * 2, -8); c.bezierCurveTo(1, -7, -4, 3, -14 - w * 7, -1.4); c.stroke(); c.restore(); } else hair(TAIL, 1.4); // a pig has a curly tail
    leg(-12, p.h2 + Math.sin(beat + 0.6) * stride, true); leg(11, p.f2 + Math.sin(beat + 3.7) * stride, true);
    if (d.spikes) for (const x of [-17.5, -10.5, -3.5]) { c.save(); c.translate(x, -27); c.rotate(Math.PI / 4); box(-3, -3, 6, 6, d.spikes, 0.6); c.restore(); }
    if (d.pig) box(-22.6, -28.4 - breath, 42.6, 24 + breath, d.coat, 6.5); else box(-21, -27 - breath, 40, 18 + breath, d.coat); if (!plain) { if (d.pig) box(-20, -8.6, 37, 4.2, d.shade, 2); else box(-21, -13, 40, 4, d.shade); skin?.body(c, box, ink); if (d.pig && this.mud) spots(c, SPOTS, this.mud); if (d.stars) { c.fillStyle = d.stars; for (const [x, y, r] of [[-15, -21, 2.6], [-7, -17, 1.8], [-3, -23, 2.1]]) star(c, x, y, r); } }
    leg(-20, p.h1 + Math.sin(beat + 3.4) * stride); leg(10, p.f1 + Math.sin(beat) * stride);
    // neck and head: the neck turns at the chest, the head on top of the neck
    c.save(); c.translate(14, -27); c.rotate(p.neck - this.turn * 0.1); box(-5, -13, 10, 21, d.coat);
    c.save(); c.translate(0, -9); c.rotate(p.chin); const X = -14, Y = 36; // from here on head coordinates: x - 14, y + 36
    c.save(); c.translate(17 + X, -44 + Y); c.rotate(-p.ear * 0.8); box(-2.7, -7, 5.4, 9, d.ears ?? d.coat); if (!plain) box(-1.2, -5, 2.6, 5.5, '#ffb3bf', 0.4); c.restore();
    c.save(); c.translate(26 + X, -46 + Y); c.rotate(0.42); box(-2.7, -7.6, 5.4, 9, d.horn, 0.3); box(-1.7, -14, 3.4, 7, d.twist, 0.3); c.restore();
    box(11 + X, -47 + Y, 23, 19, d.coat); box(30 + X, -39 + Y, 9, 11, d.nose ?? '#ffc9cf'); skin?.head?.(c, box, ink);
    hair(MANE, 0);
    { c.save(); c.translate(3.5, -11.5); c.rotate(-this.wind * 0.2 + Math.sin(this.t * 5) * 0.04 * (0.4 + this.wind)); c.fillStyle = plain ?? d.mane[1]; blob(c, [[-2, 1], [1, -2.6], [6, -1.4], [8, 3], [7.4, 6.4], [4.4, 4.6], [1, 3]]); c.fill(); c.fillStyle = plain ?? d.mane[0]; blob(c, [[-3, 1.4], [-0.5, -2.8], [3.4, -1.4], [4.6, 2.4], [3.6, 5.2], [1, 3.8]]); c.fill(); c.restore(); }
    if (d.pig) { box(17, -5.4, 11, 13.6, d.nose, 2.4); if (!plain) { box(23.6, -2.4, 2.2, 3.8, d.dark, 1.1); box(23.6, 2.6, 2.2, 3.8, d.dark, 1.1); } c.fillStyle = plain ?? d.nose; c.save(); c.translate(2.4, -10.6); c.rotate(-this.wind * 0.3 + Math.sin(this.t * 5) * 0.05); blob(c, [[-6.4, -2.6], [0.6, -5], [6.4, -2], [6.6, 7.4], [-0.6, 5.2]]); c.fill(); c.restore(); } // snout and a floppy ear
    if (!plain) { const dark = d.eye ?? '#3a2a3c', closed = this.shut > 0.5 || this.blink < 0;
      if (closed) box(22.6 + X, -38.4 + Y, 4.4, 1.3, dark, 0); else if (this.joy > 0.5) { box(22.4 + X, -39 + Y, 1.4, 2, dark, 0); box(23.6 + X, -40.2 + Y, 2.6, 1.5, dark, 0); box(26 + X, -39 + Y, 1.4, 2, dark, 0); } else box(23.4 + X, -40.5 + Y, 2.8, 3.3, dark, 0.2);
      box(19.4 + X, -35 + Y, 4, 2.4, d.cheek ?? '#ffa9b8', 0.3); if (!d.pig) box(35.4 + X, -36.4 + Y, 1.5, 1.8, '#d98a95', 0); }
    wear?.head?.(c, box, d, this, plain); c.restore(); wear?.neck?.(c, box, d, this, plain); c.restore(); wear?.back?.(c, box, d, this, plain); c.restore();
  }
}
export { star } from './star.js';
