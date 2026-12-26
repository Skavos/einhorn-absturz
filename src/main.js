// Screens, fingers and the clock. The ride itself is in ride.js, the picture in view.js.
import { Ride, STEP, RAINBOW } from './ride.js';
import { View, FONT } from './view.js';
import { Unicorn } from './unicorn.js';
import { UNICORNS, open, freed } from './unicorns.js';
import { Trail } from './trail.js';
import { Sound } from './sound.js';
import { load, save } from './store.js';
import { LANDS, landOf, isleOf } from './lands.js';
import { TALL } from './plants.js';
import { dice } from './hills.js';
import { clamp, mix } from './art.js';

const $ = id => document.getElementById(id), store = load(), view = new View($('view')), sound = new Sound(store), number = n => Math.floor(n).toLocaleString('de-DE');
const design = () => UNICORNS.find(u => u.id === store.pick); let ride, unicorn, trail, screen = 'home', signs = [], fingers = new Set(), rest = 0, before = 0, was, gone = 0, shown = -1;
const show = s => { screen = document.body.dataset.screen = s; };

function fresh() { // a new ride, the unicorn waits on the first hill
  ride = new Ride(Math.floor(Math.random() * 1e9)); unicorn = new Unicorn(design()); trail = new Trail(design().trail); view.land(ride.land, landOf(store.land)); rest = 0; gone = 0; shown = -1; was = { x: ride.x, y: ride.y }; sound.morning(); sound.full = false;
  const k = ride.land.isle(1).keys; signs = store.slides < 6 ? [1, 3, 5].flatMap(i => [{ x: mix(k[i].x, k[i + 1].x, i === 1 ? 0.44 : 0.14), text: 'Drücken', tilt: 0.05 }, { x: k[i + 1].x + 34, text: 'Loslassen', tilt: -0.05 }]).map(q => ({ ...q, y: ride.land.ground(q.x).y })) : [];
}
function home() { fresh(); show('home'); $('best').textContent = store.best ? `Bestleistung ${number(store.best)}` : ''; $('keep').hidden = !(store.rides >= 2 && /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone); switches(); lands(); }
// The landscapes as small pictures: one tap, and the hills behind change at once
function lands() { $('lands').replaceChildren(...LANDS.map(l => { const b = document.createElement('button'), cv = document.createElement('canvas'), c = cv.getContext('2d'), g = l.isles[0], hill = x => 25 - Math.sin(x / 48 * 5.2 + 0.9) * 6; cv.width = 144; cv.height = 126; c.scale(3, 3); c.fillStyle = l.sky.sky ?? '#8fd3f2'; c.fillRect(0, 0, 48, 42); c.fillStyle = l.sky.sun ?? '#ffe15e'; c.beginPath(); c.arc(9, 9, 4.4, 0, 7); c.fill();
  c.save(); c.translate(33, hill(33)); c.scale(0.42, 0.42); TALL[l.tall[0]](c, 0, 0, 1, dice(3), g); c.restore(); [g.edge, g.ground[0], g.ground[1], g.ground[3]].forEach((q, i) => { c.fillStyle = q; c.beginPath(); c.moveTo(0, 42); for (let x = 0; x <= 48; x++) c.lineTo(x, hill(x) + [0, 2, 7, 13][i]); c.lineTo(48, 42); c.fill(); });
  b.append(cv); b.setAttribute('role', 'radio'); b.setAttribute('aria-label', l.name); b.setAttribute('aria-checked', store.land === l.id); b.onclick = () => { store.land = l.id; save(store); sound.play('tap'); view.land(ride.land, l); lands(); $('lands').children[LANDS.indexOf(l)].focus({ preventScroll: true }); }; return b; })); $('land-name').textContent = landOf(store.land).name; }
function go() { show('play'); ride.held = true; }
function bed() { // it slides on into the next hollow and lies down there; out at sea it just drifts
  const q = ride.land.at(ride.x); if (ride.x > q.foot.x) return ride.x > q.end ? ride.x : q.foot.x; for (let i = 2; i < q.keys.length; i += 2) if (q.keys[i].x >= ride.x - 60) return q.keys[i].x; return ride.x;
}
function finish() {
  const best = ride.points > store.best && store.best > 0, sums = { slides: ride.slides, isle: ride.isle, clouds: ride.clouds, row: ride.best, longest: ride.longest }, now = freed(sums, store.free);
  store.rides++; store.slides += ride.slides; store.best = Math.max(store.best, Math.floor(ride.points)); store.far = Math.max(store.far, ride.isle); store.free.push(...now); save(store);
  $('sum').textContent = number(ride.points); $('top').textContent = best ? 'Neue Bestleistung' : `Bestleistung ${number(store.best)}`;
  $('facts').replaceChildren(...[['Insel', ride.isle], ['Gute Rutscher', ride.slides], ['Wolken', ride.clouds], ['Längster Schweif', `${Math.floor(ride.longest)} Sek.`]].flatMap(([a, b]) => [Object.assign(document.createElement('dt'), { textContent: a }), Object.assign(document.createElement('dd'), { textContent: b })]));
  $('new').replaceChildren(...now.map(id => { const u = UNICORNS.find(q => q.id === id), f = document.createElement('figure'), cv = document.createElement('canvas'); portrait(cv, u, 116, 78); f.append(cv, `Neu: ${u.name}`); return f; }));
  if (now.length) sound.play('free'); show('end');
}
function portrait(cv, u, w, h, locked) { // the unicorn with a bit of its trail
  const d = 2, c = cv.getContext('2d'); cv.width = w * d; cv.height = h * d; c.scale(d, d); const s = h / 92; c.translate(w * 0.5, h * 0.84); c.scale(s, s);
  const t = new Trail(locked ? u.trail.map(() => '#8fc4d6') : u.trail); for (let k = 0; k <= 60; k++) { const f = k / 60; t.follow(1 / 60, -110 + f * 98, 22 - Math.sin((1 - f) * 2.6) * 10, true, 0.4); } t.draw(c);
  const q = new Unicorn(u); for (let i = 0; i < 50; i++) q.move(1 / 60, { what: 'stand', speed: 0 }); c.translate(14, 0); q.draw(c, 1.05, locked ? '#5f9fb5' : undefined);
}
let from = 'home';
function stable() { from = screen === 'end' ? 'end' : 'home'; show('stable'); $('boxes').replaceChildren(...UNICORNS.map(u => { const b = document.createElement('button'), cv = document.createElement('canvas'), can = open(u, store.free); portrait(cv, u, 156, 104, !can); b.append(cv, u.name); if (!can) { const s = document.createElement('small'); s.textContent = u.task.text; b.append(s); b.disabled = true; } b.setAttribute('aria-pressed', store.pick === u.id); b.onclick = () => { store.pick = u.id; save(store); sound.play('tap'); for (const q of $('boxes').children) q.setAttribute('aria-pressed', q === b); }; return b; })); $('stable').scrollTop = 0; }
function switches() { for (const [id, word] of [['music', 'Musik'], ['sounds', 'Töne']]) { $(id).textContent = `${word} ${store[id] ? 'an' : 'aus'}`; $(id).setAttribute('aria-checked', store[id]); } }
const pause = () => { if (screen !== 'play' || ride.asleep) return; show('pause'); ride.held = false; fingers.clear(); };

$('open-stable').onclick = $('end-stable').onclick = stable; $('close').onclick = home; $('again').onclick = $('over').onclick = () => { fresh(); show('play'); }; $('to-home').onclick = home; $('stop').onclick = pause; $('go-on').onclick = () => { show('play'); before = 0; };
for (const id of ['music', 'sounds']) $(id).onclick = () => { store[id] = !store[id]; save(store); switches(); sound.wake(); sound.set(); };
const cv = $('view'), down = id => { fingers.add(id); if (screen === 'home') go(); if (screen === 'play') ride.held = true; }, up = id => { fingers.delete(id); if (!fingers.size) ride.held = false; };
cv.addEventListener('pointerdown', e => { e.preventDefault(); down(e.pointerId); }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => up(e.pointerId));
for (const k of ['touchstart', 'touchmove', 'touchend']) cv.addEventListener(k, e => e.preventDefault(), { passive: false }); // no magnifier, no scrolling, no zoom on the iPhone
for (const k of ['gesturestart', 'contextmenu', 'selectstart', 'dblclick']) document.addEventListener(k, e => e.preventDefault());
for (const k of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, () => sound.wake(), { capture: true });
const press = e => e.code === 'Space' || e.code === 'ArrowDown'; addEventListener('keydown', e => { if (e.target.closest?.('button') && e.code === 'Space') return; if (press(e) && !e.repeat && (screen === 'home' || screen === 'play')) { e.preventDefault(); down('key'); } if (e.code === 'Escape') screen === 'play' ? pause() : screen === 'stable' ? home() : screen === 'pause' && $('go-on').click(); }); addEventListener('keyup', e => press(e) && up('key'));
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); sound.rest(); } else { before = 0; if (sound.a) sound.a.resume?.().catch(() => {}); } });
addEventListener('blur', () => { fingers.clear(); if (ride) ride.held = false; });
const fit = () => { view.resize(); }; addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 250));

function happened(e) {
  const g = isleOf(view.look, ride.land.at(e.x).n), t = design().trail, v = ride.vx;
  if (e.kind === 'land') { if (e.hard > 90) { unicorn.bump(e.hard / 420); sound.play('land', clamp(e.hard / 300, 0.3, 1)); view.burst(e.x, e.y + 4, 4 + e.hard / 40, [g.edge, g.ground[0], g.ground[2]], { vx: v * 0.3, vy: 40, up: 150 }); } }
  else if (e.kind === 'slide') { sound.play('slide', e.row); view.word(e.row > 1 ? `${e.row} in Folge` : 'Guter Rutscher', e.x + 16, e.y + 62); view.burst(e.x, e.y + 14, 7, ['#fff6c0', '#ffe15e', t[1]], { vx: v * 0.55, shape: 'star', wide: 200 }); view.burst(e.x, e.y + 2, 8, [g.edge, g.ground[0]], { vx: v * 0.4 }); }
  else if (e.kind === 'rainbow') { sound.play('rainbow'); sound.full = true; view.word('Schweif!', e.x + 16, e.y + 62, true); view.burst(e.x, e.y + 24, 16, t, { vx: v * 0.5, wide: 320, up: 240, shape: 'star', life: 1 }); }
  else if (e.kind === 'fade') sound.full = false;
  else if (e.kind === 'cloud') { sound.play('cloud'); view.word(`+${ride.rainbow ? 40 : 20}`, e.cloud.x, e.cloud.y + 40); view.burst(e.cloud.x, e.cloud.y, 9, ['#ffffff', '#eef7fb'], { vx: v * 0.2, vy: 0, shape: 'drop', size: 8 }); }
  else if (e.kind === 'splash') { sound.play('splash'); view.burst(e.x, 4, 22, ['#ffffff', '#b5e8f6', '#7cc7e6'], { vx: v * 0.45, vy: 120, up: 230, wide: 240, shape: 'drop', size: 6 }); unicorn.bump(0.7); }
  else if (e.kind === 'island') { sound.play('island'); view.word(`Insel ${e.n}`, e.x + 16, e.y + 62, true); }
  else if (e.kind === 'night') { sound.lullaby(); ride.held = false; gone = 0.001; }
}
function frame(now) {
  requestAnimationFrame(frame); const dt = before ? Math.min(0.05, (now - before) / 1000) : 1 / 60; before = now; if (screen === 'stable' || document.hidden) return;
  if (screen === 'play' && !ride.asleep) { rest += dt; while (rest >= STEP) { was.x = ride.x; was.y = ride.y; ride.step(STEP); rest -= STEP; } for (const e of ride.events) happened(e); ride.events.length = 0; }
  else if (ride.asleep) { ride.x += (bed() - ride.x) * (1 - Math.exp(-dt * 2.4)); const g = ride.land.ground(ride.x); if (g) { ride.y = mix(ride.y, g.y, 1 - Math.exp(-dt * 6)); ride.slope = g.s; ride.ground = true; } else ride.y = mix(ride.y, 2, 1 - Math.exp(-dt * 5)); was = { x: ride.x, y: ride.y }; }
  if (gone) { if ((gone += dt) > 2.3 && screen === 'play') finish(); }
  const f = rest / STEP, x = mix(was.x, ride.x, f), y = mix(was.y, ride.y, f), v = ride.asleep || !ride.started ? 0 : ride.speed, still = screen === 'pause';
  const what = ride.asleep ? 'sleep' : !ride.started ? 'stand' : ride.ground ? (v < 235 && ride.slope > -0.12 ? 'walk' : 'slide') : ride.held ? 'dive' : 'fly', turn = ride.ground || !ride.started ? -Math.atan(ride.slope) : -Math.atan2(ride.vy, ride.vx) * 0.72;
  if (!still) { unicorn.move(dt, { what, turn, speed: clamp((v - 120) / 700), joy: ride.rainbow && !ride.asleep ? 1 : 0 }); const a = unicorn.turn; trail.follow(dt, x - 17 * Math.cos(a) + 17 * Math.sin(a), -(y + 17 * Math.cos(a) + 17 * Math.sin(a)), ride.rainbow && !ride.asleep, clamp((v - RAINBOW.off) / (RAINBOW.full - RAINBOW.off))); }
  sound.wind(screen === 'play' ? v : 0, ride.ground); if (sound.a && screen !== 'play' && !ride.asleep) sound.full = false;
  view.draw(still ? 0 : dt, { x, y, speed: v, ground: ride.ground && ride.started, ride, unicorn, trail, asleep: ride.asleep, signs: screen === 'home' ? null : signs });
  if (screen === 'play') { const p = Math.floor(ride.points); if (p !== shown) $('points').textContent = number(shown = p); $('play').classList.toggle('fast', ride.rainbow); }
}
$('home').querySelector('h1').append(...['Einhorn', 'Absturz'].map((w, k) => { const s = document.createElement('span'); s.className = k ? 'fall' : ''; [...w].forEach((l, i) => { const q = document.createElement('i'); q.textContent = l; q.style.setProperty('--n', i); s.append(q); }); return s; }));
home(); requestAnimationFrame(frame); document.fonts?.load(`800 20px ${FONT}`);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
window.game = { get ride() { return ride; }, get screen() { return screen; }, view, store, sound }; // for the checks in tools/
