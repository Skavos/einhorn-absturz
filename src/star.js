import { TAU } from './art.js';
export function star(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, q = i % 2 ? r * 0.46 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
export function heart(c, x, y, r, turn = 0) { c.save(); c.translate(x, y); c.rotate(turn); c.scale(r / 5, r / 5); c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-7.4, 0, -4.4, -5.2, 0, -1.8); c.bezierCurveTo(4.4, -5.2, 7.4, 0, 0, 5); c.fill(); c.restore(); }
