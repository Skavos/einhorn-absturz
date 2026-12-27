// The piglet: a real pig, no horn and no mane, like the ones on the farm. Built from the same rounded blocks and moved by the same poses as the unicorns.
// Its place is between the trotters on the ground, x points forwards, y down. The ears are floppy and lift like little wings when it flies.
import { clamp, blob } from './art.js';
import { spots } from './mud.js';
const SPOTS = [[-14, -14, 4.8], [-1, -11.4, 3.4], [-6.4, -20.6, 2.5], [6.4, -18, 2.7]], FACE = [[3, -12, 1.8]]; // where mud sticks
export function piglet(u, c, box, plain, breath) {
  const d = u.design, p = u.p, w = u.wind, beat = u.beat, stride = u.what === 'walk' ? 0.6 : u.what === 'fly' ? 0.24 : 0, lie = clamp(p.neck / 1.42 * (u.what === 'dive' ? 0 : 1)), t = u.t;
  const leg = (x, a, far) => { c.save(); c.translate(x + 3.7, -9.5); c.rotate(-a); box(-3.7, -3, 7.4, 9.6, far ? d.shade : d.coat, 1.6); box(-3.7, 5.4, 7.4, 4.1, d.hoof, 1.2); c.restore(); };
  // the curly tail wags, faster the faster it goes
  c.save(); c.translate(-20.5, -21); c.scale(1.2, 1.2); c.rotate(Math.sin(t * (5 + w * 9)) * 0.16 - w * 0.1); c.strokeStyle = plain ?? d.nose; c.lineWidth = 3.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(1, 1); c.bezierCurveTo(-9 - w * 2, 3, -9 - w * 2, -9, -4 - w, -8); c.bezierCurveTo(1, -7, -4, 3, -12 - w * 5, -2); c.stroke(); c.restore();
  leg(-13, p.h2 + Math.sin(beat + 0.6) * stride, true); leg(7, p.f2 + Math.sin(beat + 3.7) * stride, true);
  box(-23, -31.5 - breath * 1.4, 40, 25.5 + breath * 1.4, d.coat, 9); if (!plain) { box(-17.5, -9.4, 29, 3.4, d.shade, 1.7); if (u.mud) spots(c, SPOTS, u.mud); }
  leg(-20, p.h1 + Math.sin(beat + 3.4) * stride); leg(4, p.f1 + Math.sin(beat) * stride);
  // the head sits right on the body, a pig has hardly any neck
  c.save(); c.translate(13, -23 + lie * 7.5 - breath * 0.5); c.rotate(u.what === 'dive' ? p.neck * 0.4 : (p.neck + p.chin) * 0.9 - u.turn * 0.08);
  const ear = (x, y, far) => { const up = -w * 0.95 - Math.max(0, Math.sin(t * (3 + w * 11) + (far ? 0.7 : 0))) * (0.1 + w * 0.5) - p.ear * 0.1; c.save(); c.translate(x, y); c.rotate(clamp(-up, 0, 1.5) * (far ? 0.86 : 1)); c.fillStyle = plain ?? (far ? d.shade : d.nose); blob(c, [[5, -3.4], [6.4, 1.6], [2.4, 8.6], [-3.4, 12.4], [-7, 8.6], [-6.6, 1], [-1, -4]]); c.fill(); c.restore(); };
  ear(9.5, -13.6, true); box(-8, -16, 25.5, 22.5, d.coat, 6.4); box(13.4, -6.4, 11.6, 12.8, d.nose, 3.4);
  if (!plain) {
    box(17, -2.6, 2.1, 4.8, d.dark, 1.05); box(21, -2.6, 2.1, 4.8, d.dark, 1.05); const dark = d.eye ?? '#3a2a3c', closed = u.shut > 0.5 || u.blink < 0;
    if (closed) box(6.4, -6.9, 4.4, 1.4, dark, 0.3); else if (u.joy > 0.5) { box(6.2, -7.6, 1.5, 2.2, dark, 0); box(7.5, -8.9, 2.7, 1.6, dark, 0); box(10, -7.6, 1.5, 2.2, dark, 0); } else box(7.3, -9, 2.9, 3.5, dark, 0.3);
    box(3.6, -1.6, 4.8, 2.9, d.cheek, 0.8); if (u.mud) spots(c, FACE, u.mud);
  }
  ear(-1.6, -14, false); c.restore();
}
