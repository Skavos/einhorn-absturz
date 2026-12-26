// Tries values side by side: node tools/tune.mjs '{"heavy":900}' '{"on":740}' '{"slow":300}'
import { FEEL, RAINBOW, NIGHT } from '../src/ride.js';
import { ride } from './bots.mjs';
const mid = a => [...a].sort((x, y) => x - y)[a.length >> 1];
for (const arg of process.argv.slice(2)) {
  const keep = [{ ...FEEL }, { ...RAINBOW }, { ...NIGHT }], set = JSON.parse(arg);
  for (const k in set) for (const o of [FEEL, RAINBOW, NIGHT]) if (k in o) o[k] = set[k];
  console.log('\n' + arg);
  for (const k of ['anfang', 'geübt', 'stark']) { const all = Array.from({ length: 24 }, (_, i) => ride(k, i + 1, 600)), m = f => mid(all.map(f)), seen = all.filter(q => q.first != null);
    console.log(' ', k.padEnd(7), 'Zeit', m(q => q.t).toFixed(0), 'Insel', m(q => q.isle), 'Tempo', m(q => q.v).toFixed(0), 'Rutscher', m(q => q.slides), 'Reihe', m(q => q.best), 'Bogen', (100 * m(q => q.bow)).toFixed(0) + '%', 'zuerst', seen.length ? mid(seen.map(q => q.first)).toFixed(0) : '-', `(${seen.length}/24)`, 'lang', m(q => q.longest).toFixed(0), 'Luft', (100 * m(q => q.air)).toFixed(0) + '%', 'hoch', m(q => q.high).toFixed(0), 'Wasser', (m(q => q.sea) / Math.max(1, m(q => q.isle) - 1)).toFixed(2)); }
  Object.assign(FEEL, keep[0]); Object.assign(RAINBOW, keep[1]); Object.assign(NIGHT, keep[2]);
}
