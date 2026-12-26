// Tries values side by side: node tools/tune.mjs '{}' '{"heavy":900}' '{"on":740,"big":1.2}'
import { FEEL, RAINBOW } from '../src/ride.js'; import { SIZE } from '../src/hills.js'; import { ride } from './bots.mjs';
const mid = a => [...a].sort((x, y) => x - y)[a.length >> 1], ALL = [FEEL, RAINBOW, SIZE];
for (const arg of process.argv.slice(2)) {
  const keep = ALL.map(o => ({ ...o })), set = JSON.parse(arg); for (const k in set) for (const o of ALL) if (k in o) o[k] = set[k]; console.log('\n' + arg);
  for (const k of ['anfang', 'geübt']) { const all = Array.from({ length: 16 }, (_, i) => ride(k, i + 1, 180)), m = f => mid(all.map(f)), part = p => mid(all.map(q => q.hops[Math.floor(q.hops.length * p)] ?? 0)).toFixed(1), seen = all.filter(q => q.first != null);
    console.log(' ', k.padEnd(7), 'Landschaft', m(q => q.r.lands), 'Stück', (180 / m(q => q.isle - 0.5)).toFixed(0) + ' s', 'Tempo', m(q => q.v).toFixed(0), 'Sprünge/Min', (m(q => q.hops.length) / 3).toFixed(0), 'Dauer', part(0.5), '90 %', part(0.9), 'längster', part(0.999), 'Weite', m(q => q.far).toFixed(0), 'Winkel', m(q => q.angle).toFixed(0), 'runter', m(q => q.down).toFixed(2), '90 %', m(q => q.slow).toFixed(2), 'Luft', (100 * m(q => q.air)).toFixed(0) + '%', 'fliegt nach', mid(all.map(q => q.fly ?? 99)).toFixed(1), 'Bogen', (100 * m(q => q.bow)).toFixed(0) + '%', 'zuerst', seen.length ? mid(seen.map(q => q.first)).toFixed(0) : '-', `(${seen.length})`, 'Flutscher', m(q => q.slides), 'Reihe', m(q => q.best), 'hoch', m(q => q.high).toFixed(0), 'Wolken', m(q => q.r.clouds)); }
  ALL.forEach((o, i) => Object.assign(o, keep[i]));
}
