// Screens, fingers and the clock. The ride itself is in ride.js, the picture in view.js.
import { Ride, STEP, RAINBOW } from './ride.js';
import { Pace } from './pace.js';
import { View, FONT } from './view.js';
import { Unicorn } from './unicorn.js';
import { UNICORNS, GROWS, open, freed, sums, nearest, surprise } from './unicorns.js';
import { Trail } from './trail.js';
import { Sound } from './sound.js';
import { load, save } from './store.js';
import { landOf, palette, begin as beginning } from './lands.js';
import { unseen } from './course.js';
import { wades, MUD } from './mud.js';
import { clamp, mix } from './art.js';

const $ = id => document.getElementById(id), store = load(), view = new View($('view')), sound = new Sound(store), number = n => Math.floor(n).toLocaleString('de-DE');
const design = () => UNICORNS.find(u => u.id === store.pick); let ride, unicorn, trail, screen = 'home', signs = [], fingers = new Set(), rest = 0, before = 0, was, gone = 0, shown = -1, news = [], top = 0, look = 0, mud = false, beat = false; const pace = new Pace();
const show = s => { screen = document.body.dataset.screen = s; };

const here = () => ride.land.at(ride.x);
function fresh(from) { // a new ride, or the one that waits; the unicorn stands on top of a hill. The very first begins on the meadow, after that never twice running in the same landscape
  const id = store.rides ? beginning(store.seen, store.land) : 'wiese'; ride = new Ride(Math.floor(Math.random() * 1e9), from, id, unseen([...store.seen, id])); top = from?.top ?? store.best; beat = !top || ride.points > top; news = []; ride.mine = store.free; dress(); view.land(ride.land); rest = 0; gone = 0; shown = -1; was = { x: ride.x, y: ride.y }; sound.full = false; $('found').textContent = '';
  const k = ride.land.isle(ride.isle).keys; signs = !from && store.slides < 6 ? [0, 2, 4].flatMap(i => [{ x: mix(k[i].x, k[i + 1].x, i ? 0.14 : 0.4), text: 'Drücken', tilt: 0.05 }, { x: k[i + 1].x + 34, text: 'Loslassen', tilt: -0.05 }]).map(q => ({ ...q, y: ride.land.ground(q.x).y })) : [];
}
function dress() { unicorn = new Unicorn(design()); trail = new Trail(design().trail, design().style); trail.moved = ride.land.moved; }
function home() { keep(); fresh(store.ride); show('home'); sound.turn('day'); const q = store.ride; $('start').textContent = q ? 'Drücken und weiterreiten' : 'Drücken und losrutschen'; $('best').textContent = q ? `${here().look.name}, ${number(q.points)} Punkte` : store.best ? `Bestleistung ${number(store.best)}` : ''; $('keep').hidden = !(store.rides >= 2 && /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone); switches(); $('open-stable').replaceChildren('Einhörner', Object.assign(document.createElement('small'), { textContent: count() })); }
const count = () => `${UNICORNS.filter(u => open(u, store.free)).length} von ${UNICORNS.length}`;
// Everything is written down while riding: nothing is lost when the app is closed, and the ride waits
function keep() { if (!ride?.started) return; store.best = Math.max(store.best, Math.floor(ride.points)); store.far = Math.max(store.far, ride.lands); if (!ride.asleep) store.ride = { ...ride.keep(), top }; save(store); }
function earn() { // a task is done: the new unicorn shows itself at once
  const now = freed(sums(ride, store), store.free); if (!now.length) return; store.free.push(...now); news.push(...now); keep(); sound.play('free'); for (const id of now) view.welcome(UNICORNS.find(u => u.id === id)); $('found').textContent = now.map(id => `Neu: ${UNICORNS.find(u => u.id === id).name}`).join(', ');
}
const sign = (u, text, locked) => { const f = document.createElement('figure'), cv = document.createElement('canvas'); portrait(cv, u, 116, 78, locked); f.append(cv, text); return f; };
function see(id) { if (store.seen.includes(id)) return false; store.seen.push(id); return !landOf(id).open; } // true for one that was only found by riding there
function begin() { fresh(); go(); }
function go() { if (!store.ride) { store.rides++; store.land = here().id; if (!signs.length) view.word(here().look.name, ride.x + 16, ride.y + 62, true); } see(here().id); show('play'); sound.turn(ride.dark ?? ride.hour.night > 0.5 ? 'night' : 'day', 1.2); }
function quit() { if (screen !== 'play' || ride.asleep) return; keep(); ride.sleep(); ride.events.length = 0; fingers.clear(); sound.turn('night', 0.5); sound.full = false; gone = 0.001; } // the only way a ride ends
function bed() { // it slides on into the next hollow and lies down there
  for (let n = here().n; ; n++) { const k = ride.land.isle(n).keys; for (let i = 1; i < k.length; i += 2) if (k[i].x >= ride.x - 60) return k[i].x; }
}
function finish() {
  gone = 0; store.ride = null; keep(); $('sum').textContent = number(ride.points); $('top').textContent = top && ride.points > top ? 'Neue Bestleistung' : `Bestleistung ${number(store.best)}`;
  $('facts').replaceChildren(...[['Meter', number(ride.way)], ['Landschaften', ride.lands], ['Gute Flutscher', ride.slides], ['Wolken', ride.clouds], ['Längster Schweif', `${Math.floor(ride.longest)} Sek.`]].flatMap(([a, b]) => [Object.assign(document.createElement('dt'), { textContent: a }), Object.assign(document.createElement('dd'), { textContent: b })]));
  $('new').replaceChildren(...news.map(id => { const u = UNICORNS.find(q => q.id === id); return sign(u, `Neu: ${u.name}`); }));
  const has = sums(ride, store), u = nearest(has, store.free), p = document.createElement('p'); $('next').replaceChildren(); if (u) { p.append(Object.assign(document.createElement('b'), { textContent: `Als Nächstes: ${u.name}` }), document.createElement('br'), task(u, has)); $('next').append(sign(u, '', true), p); } show('end');
}
function portrait(cv, u, w, h, locked, bare) { // the unicorn with its trail behind it
  const d = 2, c = cv.getContext('2d'); cv.width = w * d; cv.height = h * d; c.scale(d, d); const s = h / 92; c.translate(w * 0.5, h * 0.84); c.scale(s, s);
  const t = new Trail(locked ? u.trail.map(() => '#8fc4d6') : u.trail, locked ? null : u.style); for (let k = 0; k <= 60; k++) { const f = k / 60; t.follow(1 / 60, -104 + f * 98, 6 - 24 * Math.sin(f * 1.7), true, 0.1); } if (!bare) t.draw(c);
  const q = new Unicorn(u); for (let i = 0; i < 50; i++) q.move(1 / 60, { what: 'stand', speed: 0 }); c.translate(14, 0); q.draw(c, 1.05, locked ? '#5f9fb5' : undefined);
}
let from = 'home';
function stable() { // all unicorns, those still to come as shadows with their task
  from = screen; show('stable'); const has = sums(ride, store), late = []; $('count').textContent = count();
  $('boxes').replaceChildren(...UNICORNS.map((u, i) => { const b = document.createElement('button'), cv = document.createElement('canvas'), can = open(u, store.free), paint = () => portrait(cv, u, 156, 104, !can); if (i < 6) paint(); else late.push(paint); b.append(cv, u.name); if (!can || u.legend) { const s = document.createElement('small'); s.textContent = can ? 'Legendär' : task(u, has); b.append(s); } b.disabled = !can; b.setAttribute('aria-pressed', store.pick === u.id); b.onclick = () => { store.pick = u.id; save(store); sound.play('tap'); for (const q of $('boxes').children) q.setAttribute('aria-pressed', q === b); }; return b; })); $('stable').scrollTop = 0;
  const more = () => { for (let i = 0; i < 2; i++) late.shift()?.(); if (late.length && screen === 'stable') requestAnimationFrame(more); }; requestAnimationFrame(more);
}
const task = (u, has) => u.task.text + (GROWS.includes(u.task.key) && has[u.task.key] ? `, bisher ${has[u.task.key]}` : ''), back = () => { if (from === 'pause') { dress(); show('pause'); } else home(); };
function any() { // the game picks one, and there it stands and is glad
  store.pick = surprise(store.free, store.pick); save(store); back(); if (screen === 'home') { view.called(design().name); stroke(); } else view.word(design().name, ride.x + 16, ride.y + 62, true);
}
function stroke() { unicorn.cheer(); view.burst(ride.x + 6, ride.y + 44, 9, [...design().trail.slice(1, 5), '#ffffff'], { vy: 70, up: 120, wide: 190, shape: 'heart', life: 1.1, size: 4.6 }); const kind = design().pig || design().farm ? 'grunt' : 'stroke'; setTimeout(() => sound.play(kind), sound.a?.state === 'running' ? 0 : 260); } // the very first sound has to wait until the finger is up again
function switches() { for (const [id, word] of [['music', 'Musik'], ['sounds', 'Töne']]) { $(id).textContent = `${word} ${store[id] ? 'an' : 'aus'}`; $(id).setAttribute('aria-checked', store[id]); } }
const pause = () => { if (screen !== 'play' || ride.asleep) return; show('pause'); ride.held = false; fingers.clear(); keep(); };

$('open-stable').onclick = $('pause-stable').onclick = stable; $('close').onclick = back; $('surprise').onclick = any; $('again').onclick = $('over').onclick = () => { store.ride = null; begin(); }; $('to-home').onclick = $('end-home').onclick = home; $('stop').onclick = pause; $('quit').onclick = quit; $('go-on').onclick = () => { show('play'); before = 0; };
$('ride-on').onclick = () => { ride.wake(); news = []; before = 0; store.ride = { ...ride.keep(), top }; save(store); go(); };
for (const id of ['music', 'sounds']) $(id).onclick = () => { store[id] = !store[id]; save(store); switches(); sound.wake(); sound.set(); };
const cv = $('view'), down = id => { fingers.add(id); if (screen === 'home') go(); if (screen === 'play' && !ride.asleep) ride.held = true; }, up = id => { fingers.delete(id); if (!fingers.size) ride.held = false; };
const touches = e => { const q = view.spot; return screen === 'home' && q && Math.hypot(e.clientX - q.x, e.clientY - q.y) < q.r; };
cv.addEventListener('pointerdown', e => { e.preventDefault(); if (!touches(e)) return down(e.pointerId); stroke(); fingers.add(e.pointerId); setTimeout(() => { if (screen === 'home' && fingers.has(e.pointerId)) down(e.pointerId); }, 420); }); // a tap on the animal strokes it, holding on rides off
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => up(e.pointerId));
for (const k of ['touchstart', 'touchmove', 'touchend']) cv.addEventListener(k, e => e.preventDefault(), { passive: false }); // no magnifier, no scrolling, no zoom on the iPhone
for (const k of ['gesturestart', 'contextmenu', 'selectstart', 'dblclick']) document.addEventListener(k, e => e.preventDefault());
for (const k of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, () => sound.wake(), { capture: true });
const press = e => e.code === 'Space' || e.code === 'ArrowDown'; addEventListener('keydown', e => { if (e.target.closest?.('button') && e.code === 'Space') return; if (press(e) && !e.repeat && (screen === 'home' || screen === 'play')) { e.preventDefault(); down('key'); } if (e.code === 'Escape') screen === 'play' ? pause() : screen === 'stable' ? back() : screen === 'pause' && $('go-on').click(); }); addEventListener('keyup', e => press(e) && up('key'));
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); sound.rest(); } else { before = 0; if (sound.a) sound.a.resume?.().catch(() => {}); } }); addEventListener('pagehide', keep);
addEventListener('blur', () => { fingers.clear(); if (ride) ride.held = false; });
const fit = () => { view.resize(); }; addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 250));

function happened(e) {
  const q = ride.land.at(e.x), g = palette(q.look, q.i), t = design().trail, v = ride.vx;
  if (e.kind === 'land') { if (e.hard > 90) { unicorn.bump(e.hard / 420); sound.play('land', clamp(e.hard / 300, 0.3, 1)); view.burst(e.x, e.y + 4, 4 + e.hard / 40, [g.edge, g.ground[0], g.ground[2]], { vx: v * 0.3, vy: 40, up: 150 }); } }
  else if (e.kind === 'slide') { store.slides++; sound.play('slide', e.row); view.word(e.row > 1 ? `${e.row} in Folge` : 'Guter Flutscher', e.x + 16, e.y + 62); view.burst(e.x, e.y + 14, 7, ['#fff6c0', '#ffe15e', t[1]], { vx: v * 0.55, shape: 'star', wide: 200 }); view.burst(e.x, e.y + 2, 8, [g.edge, g.ground[0]], { vx: v * 0.4 }); }
  else if (e.kind === 'rainbow') { sound.play('rainbow'); sound.full = true; view.word('Schweif!', e.x + 16, e.y + 62, true); view.burst(e.x, e.y + 24, 16, t, { vx: v * 0.5, wide: 320, up: 240, shape: 'star', life: 1 }); }
  else if (e.kind === 'fade') sound.full = false;
  else if (e.kind === 'cloud') { sound.play('cloud'); view.word(`+${ride.rainbow ? 40 : 20}`, e.cloud.x, e.cloud.y + 40); view.burst(e.cloud.x, e.cloud.y, 9, ['#ffffff', '#eef7fb'], { vx: v * 0.2, vy: 0, shape: 'drop', size: 8 }); }
  else if (e.kind === 'enter') { store.through[e.before] = (store.through[e.before] ?? 0) + 1; const found = see(e.id); keep(); sound.play('enter'); view.word(`${found ? 'Neu: ' : ''}${landOf(e.id).name}`, e.x + 16, e.y + 62, true); }
  else if (e.kind === 'legend') { sound.play('legend'); view.word('Ein Pegasus!', e.x + 16, e.y + 62, true); }
  else if (e.kind === 'caught') { const u = UNICORNS.find(q => q.id === e.id); sound.play('free'); view.burst(e.x + 20, e.y + 30, 26, [...u.trail.slice(0, 4), '#ffffff'], { vx: v * 0.7, vy: 60, wide: 420, up: 300, shape: 'star', life: 1.2, size: 5 }); if (view.flyer) view.flyer.fresh = e.fresh; if (e.fresh) { store.free.push(e.id); news.push(e.id); keep(); $('found').textContent = `Neu: ${u.name}`; } else view.word(`+${ride.rainbow ? 200 : 100}`, e.x + 16, e.y + 62); }
  else if (e.kind === 'night') sound.turn('night', 1.6); else if (e.kind === 'morning') sound.turn('day', 1.6);
}
function splash(dt) { // through a puddle on the farm: it splashes high once, then along behind
  const v = ride.vx, hard = clamp((v - 200) / 800), fling = (n, up) => view.burst(ride.x - 4, ride.y + 7, n, MUD, { vx: v * 0.5, vy: up * 0.5, up, wide: 90 + 0.34 * v, shape: 'drop', size: 5.6, life: 0.85 });
  if (!mud) { mud = true; fling(9 + 13 * hard, 170 + 190 * hard); sound.play('mud', hard); unicorn.mud = 1; } else if (Math.random() < dt * 46) fling(1, 120 + 120 * hard);
}
function frame(now) {
  requestAnimationFrame(frame); const dt = before ? Math.min(0.05, pace.next((now - before) / 1000)) : 1 / 60; before = now; if (document.hidden) return; sound.work(screen === 'play' ? 2 : 8); if (screen === 'stable') return;
  let deep = false, steps = 0; if (screen === 'play' && !ride.asleep) { rest += dt; while (rest >= STEP) { was.x = ride.x; was.y = ride.y; ride.step(STEP); rest -= STEP; steps++; if (ride.ground && wades(ride.land, ride.x)) deep = true; } if (deep) splash(dt); else if (steps) mud = false; for (const e of ride.events) happened(e); ride.events.length = 0; if ((look -= dt) < 0) { look = 0.4; earn(); }
    if (!beat && ride.points > top) { beat = true; sound.play('enter'); view.word('Neue Bestleistung', ride.x + 16, ride.y + 62, true); view.burst(ride.x, ride.y + 24, 14, ['#fff6c0', '#ffe15e', '#ffffff'], { vx: ride.vx * 0.5, wide: 300, up: 230, shape: 'star', life: 1 }); }
    const dx = ride.nearer(); if (dx) { was.x -= dx; view.pull(dx); trail.pull(dx); signs = []; } }
  else if (ride.asleep) { ride.x += (bed() - ride.x) * (1 - Math.exp(-dt * 2.4)); const g = ride.land.ground(ride.x); ride.y = mix(ride.y, g.y, 1 - Math.exp(-dt * 6)); ride.slope = g.s; ride.ground = true; was = { x: ride.x, y: ride.y }; }
  if (gone) { if ((gone += dt) > 2.3 && screen === 'play') finish(); }
  const f = rest / STEP, x = mix(was.x, ride.x, f), y = mix(was.y, ride.y, f), v = ride.asleep || !ride.started ? 0 : ride.speed, still = screen === 'pause';
  const what = ride.asleep ? 'sleep' : !ride.started ? 'stand' : ride.ground ? (v < 235 && ride.slope > -0.12 ? 'walk' : 'slide') : ride.held ? 'dive' : 'fly', turn = ride.ground || !ride.started ? -Math.atan(ride.slope) : -Math.atan2(ride.vy, ride.vx) * 0.72;
  if (screen === 'play' && ride.rainbow && !ride.ground && ride.y > 660 && ride.vy < 90 && ride.vy > 0 && !ride.held) unicorn.flip();
  if (!still) { unicorn.move(dt, { what, turn, speed: clamp((v - 120) / 700), joy: ride.rainbow && !ride.asleep ? 1 : 0 }); const a = unicorn.turn; trail.follow(dt, x - 17 * Math.cos(a) + 17 * Math.sin(a), -(y + 17 * Math.cos(a) + 17 * Math.sin(a)), ride.rainbow && !ride.asleep, clamp((ride.swing - RAINBOW.off) / (RAINBOW.full - RAINBOW.off))); }
  sound.wind(screen === 'play' ? v : 0, ride.ground); if (sound.a && screen !== 'play' && !ride.asleep) sound.full = false;
  view.draw(still ? 0 : dt, { x, y, speed: v, ground: ride.ground && ride.started, ride, unicorn, trail, asleep: ride.asleep, noon: screen === 'home', signs: screen === 'home' ? null : signs });
  if (screen === 'play') { const p = Math.floor(ride.points); if (p !== shown) $('points').textContent = number(shown = p); $('play').classList.toggle('fast', ride.rainbow); }
}
$('home').querySelector('h1').append(...['Einhorn', 'Absturz'].map((w, k) => { const s = document.createElement('span'); s.className = k ? 'fall' : ''; [...w].forEach((l, i) => { const q = document.createElement('i'); q.textContent = l; q.style.setProperty('--n', i); s.append(q); }); return s; }));
home(); requestAnimationFrame(frame); document.fonts?.load(`800 20px ${FONT}`);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
window.game = { get ride() { return ride; }, get screen() { return screen; }, view, store, sound, earn }; // for the checks in tools/
