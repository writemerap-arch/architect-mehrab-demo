import { Vector3 } from 'three';
import { Engine, solar } from './engine.js';
import { buildLive, FP, H, PL, SPREAD } from './house.js';
import { drawing } from './materials.js';

export function createLive(canvas, { phone = false, dpr = 2, moveDpr, maxPx, samples = 48, shadow, sky, msaa = 4, preserve = false } = {}) {
  const e = new Engine(canvas, { dpr, moveDpr, maxPx, samples, shadow: shadow || (phone ? 1024 : 2048), sky: sky || (phone ? 512 : 1024), msaa, preserve }), h = buildLive(e.scene, { phone });
  e.water = h.water; e.mirHide = h.mirHide; e.radius = 27; let last = {}; const near = (a, b, t) => a !== undefined && Math.abs(a - b) < t;
  /** s: az r h ty sx sy fov look explode F w d sx_ sz hour bp clay sweep envBp */
  function apply(s) {
    let cam = false, geo = false, light = false; const L = last;
    if (!['w', 'd', 'bsx', 'bsz'].every(k => near(L[k], s[k], .0008))) { h.setPlot({ w: s.w, d: s.d, sx: s.bsx, sz: s.bsz }); geo = true; }
    if (!near(L.F, s.F, .0008) || !near(L.ex, s.ex, .0008)) { h.pose(s.F, s.ex); geo = true; }
    if (!near(L.hour, s.hour, .002) || !near(L.bpE, s.bpE, .002)) { e.light(s.hour, s.bpE); h.lights(e.k.g * (1 - Math.max(s.bp, s.bpE))); light = true; }
    for (const [k, u] of [['bp', 'uBp'], ['clay', 'uClay'], ['sweep', 'uSweep']]) if (!near(L[k], s[k], .002)) { drawing[u].value = s[k]; cam = true; }
    if (cam) h.lines(s.bp > .01 || s.clay > .01);
    if (geo) { e.focus.set(0, 4 + s.ex * 5, h.bz + 3); e.radius = 24 + s.ex * 6 + Math.max(0, s.w - 15) * .7; }
    if (!['az', 'r', 'h', 'ty', 'sx', 'sy', 'fov', 'look'].every(k => near(L[k], s[k], .0006))) cam = true;
    if (cam || geo) { const a = s.az * Math.PI / 180, z = (h.bz + 1) * (1 - s.look); Object.assign(e.view, { x: Math.sin(a) * s.r, y: s.h, z: z + Math.cos(a) * s.r, tx: 0, ty: s.ty, tz: z, sx: s.sx, sy: s.sy, fov: s.fov }); }
    if (cam || geo || light) { e.touch(geo || light); last = { ...s }; return true; } return false;
  }
  const v = new Vector3();
  return { engine: e, house: h, apply, solar, frame: () => e.frame(), size: (w, hh) => e.size(w, hh), FP, H, PL, SPREAD,
    point(kind, x, y, z) { v.set(x, y, z); if (typeof kind === 'number') h.floors[kind].localToWorld(v); else if (kind === 'top') h.top.localToWorld(v); else if (kind === 'world') v.applyMatrix4(h.env.matrixWorld); else if (kind === 'house') h.house.localToWorld(v); return e.project(v); } };
}
