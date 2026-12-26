// What stays on the phone. Fields are only ever added, an old state stays readable.
import { UNICORNS } from './unicorns.js';
import { LANDS } from './lands.js';
export const KEY = 'einhorn-absturz';
export const FRESH = { v: 1, best: 0, rides: 0, slides: 0, far: 0, free: [], pick: 'wolke', land: 'wiese', music: true, sounds: true };
const num = v => Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
export function read(text) { let q; try { q = JSON.parse(text); } catch {} if (!q || typeof q !== 'object') return { ...FRESH, free: [] };
  const free = Array.isArray(q.free) ? [...new Set(q.free.filter(id => UNICORNS.some(u => u.id === id)))] : [], pick = UNICORNS.find(u => u.id === q.pick && (!u.task || free.includes(u.id)))?.id ?? 'wolke';
  return { ...q, v: 1, best: num(q.best), rides: num(q.rides), slides: num(q.slides), far: num(q.far), free, pick, land: LANDS.some(l => l.id === q.land) ? q.land : 'wiese', music: q.music !== false, sounds: q.sounds !== false }; }
export function load() { let t = null; try { t = localStorage.getItem(KEY); } catch {} return read(t); }
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } }
