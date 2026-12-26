// Poses close up, and the size they have in the game
import { Unicorn } from '../src/unicorn.js'; import { UNICORNS } from '../src/unicorns.js';
const cv = document.body.appendChild(document.createElement('canvas')); cv.width = 1500; cv.height = 860; const c = cv.getContext('2d'); c.fillStyle = '#a8def0'; c.fillRect(0, 0, 1500, 860); c.fillStyle = '#5fb83a'; c.fillRect(0, 330, 1500, 60); c.fillRect(0, 700, 1500, 160);
const put = (d, x, y, s, o, n = 60, more = 0) => { const u = new Unicorn(UNICORNS[d]); u.blink = 99; for (let i = 0; i < n + more; i++) u.move(1 / 60, o); c.save(); c.translate(x, y); u.draw(c, s); c.restore(); };
[[0, { what: 'stand' }], [1, { what: 'walk', speed: .15 }], [0, { what: 'walk', speed: .15 }, 7], [3, { what: 'slide', speed: .8 }]].forEach(([d, o, m], i) => put(d, 200 + i * 370, 330, 4.4, o, 60, m ?? 0));
[[0, { what: 'fly', speed: .6 }], [7, { what: 'fly', speed: .6, joy: 1 }], [6, { what: 'dive', speed: .9, turn: .5 }], [0, { what: 'sleep' }]].forEach(([d, o], i) => put(d, 200 + i * 370, i === 3 ? 700 : 690, 4.4, o));
UNICORNS.forEach((_, i) => put(i, 90 + i * 185, 830, 1, i % 2 ? { what: 'stand' } : { what: 'walk', speed: .2 }));
