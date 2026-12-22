// Renders every still used by the site. node tools/stills.mjs [name ...]
import { spawn } from 'node:child_process'; import { mkdirSync } from 'node:fs';
const live = { az: 24, r: 37, h: 1.9, ty: 1.9, sx: .2, sy: -.22, fov: 36, look: 0, ex: 0, F: 4, w: 15.2, d: 33.3, bsx: 1, bsz: 1, hour: 18.15, bp: 0, clay: 0, sweep: 99, bpE: 0 };
const cmp = { ...live, az: 30, r: 37, h: 6.5, ty: 6, sx: 0, sy: -.06, fov: 34, hour: 17.6 };
const S = 64, big = { w: 2100, h: 1400 }, sq = { w: 1600, h: 1504 };
export const JOBS = {
  chenab: { ...big, state: { ...live, az: 21, r: 36, h: 4.6, ty: 4.6, sx: .0, sy: -.17, fov: 38, hour: 17.1 } }, jali: { ...sq, id: 'jali' }, plaza: { ...sq, id: 'plaza', over: { fov: 41, sy: -.31 } }, masjid: { ...big, id: 'masjid', over: { fov: 41 } }, gallery: { w: 2640, h: 1200, id: 'gallery', over: { x: 25, z: 24.2, tx: -1, fov: 34, sy: -.1 } },
  works: { ...big, id: 'works', over: { fov: 33 } }, embers: { ...sq, id: 'embers' }, farm: { ...sq, id: 'farm', over: { fov: 44, sy: -.16, x: 17 } }, township: { ...big, id: 'township', over: { fov: 32 } },
  'hero-wide': { w: 1920, h: 1080, state: live }, 'hero-tall': { w: 780, h: 1688, state: { ...live, az: 22, r: 58, sx: 0, sy: .02 } },
  'cmp-render': { w: 2400, h: 1350, state: cmp }, 'cmp-drawing': { w: 2400, h: 1350, samples: 32, state: { ...cmp, bp: 1, bpE: 1, sweep: -1 } },
};
const want = process.argv.slice(2), q = (want.length ? want : Object.keys(JOBS)), N = +(process.env.J || 3); mkdirSync('.cache/out', { recursive: true });
const next = () => { const k = q.shift(); if (!k) return Promise.resolve(); return new Promise(r => spawn('node', ['tools/render-one.mjs', `.cache/out/${k}.png`, JSON.stringify({ samples: S, ...JOBS[k] })], { stdio: 'inherit' }).on('exit', r)).then(next); };
await Promise.all(Array.from({ length: N }, next));
