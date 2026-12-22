// The other eight concept projects, built from the same kit. Used only to render stills.
import { Group, Mesh, PlaneGeometry, PointLight, Matrix4, SphereGeometry } from 'three';
import { Geo, P, C, jaliCell, jaliPanel, wallWithArches, archPath, Shape, Path, rng } from './kit.js';
import { solid, jaliMat, roomGlass, edgeMat, waterMat, drawing } from './materials.js';
import { Plants } from './plants.js';
import { part } from './house.js';
import { townHouse, skyline, street, person, minaret, DOME } from './town.js';

const inArch = s => (u, v) => { if (v < s) return u > .02 && u < .98; const t = (v - s) / (1 - s), hw = .5 * Math.pow(1 - Math.pow(t, 1.75), .8); return Math.abs(u - .5) < hw - .02; };
const bulb = (G, x, y, z, r = .09) => G.add(new SphereGeometry(r, 10, 8), new Matrix4().setPosition(x, y, z), { c: '#fff', p: P.LAMP });

export const CONCEPTS = {
  jali: { view: { x: 5.5, z: 22, y: 1.75, tx: .2, tz: 0, sx: 0, sy: -.31, fov: 42 }, hour: 18.6, build(k) {
    const { G, W, J, T } = k; street(k.S, 260, false); k.streetZ = 6.2; const w = 10.4, h = 11.4, d = 16, z = -d / 2;
    G.ext(wallWithArches(w, h, [{ x: 1.25, w: 6.6, h: 9.9, y: .5, s: .56 }]), 0, 0, 0, .45, { c: C.brick, p: P.BRICK }); for (const s of [-1, 1]) G.box(s * (w / 2 - .15), 0, z, .3, h, d, { c: C.brick, p: P.BRICK });
    G.ext(wallWithArches(6.9, 10.05, [{ x: 0, w: 6.3, h: 9.7, y: 0, s: .56 }]), 1.25, .5, .3, .3, { c: C.white }); jaliPanel(J, 1.25, .52, .2, 6.45, 9.7, { cell: .54, depth: .14, mask: inArch(.56) });
    for (let i = 0; i < 3; i++) { W.box(0, .5 + i * 3.4, -1.6 - 6, w - .8, 3.1, 12, { p: .5, g: i + 2, skip: 'udlrb' }); G.box(0, .5 + i * 3.4 - .3, z, w - .4, .3, d - .8, { c: C.concrete, p: P.CONCRETE, g: .8 }); }
    G.box(0, h, z, w + .3, .22, d + .3, { c: C.concrete, p: P.CONCRETE }); G.box(0, 0, 1, w, .5, 2.6, { c: C.concrete, p: P.CONCRETE }); G.box(0, 0, 2.6, w, .25, .8, { c: C.concrete, p: P.CONCRETE });
    G.box(-3.75, .5, .42, 1.45, 2.75, .1, { c: C.timber, p: P.TIMBER, g: .5 }); G.box(-3.75, 3.35, 1, 2.1, .14, 1.5, { c: C.concrete, p: P.CONCRETE, g: .5 }); for (const y of [5, 8.1]) { G.box(-3.75, y, .44, .7, 1.7, .08, { c: '#222', p: P.WINDOW, g: 7 }); G.box(-3.75, y - .1, .5, .9, .08, .3, { c: C.concrete }); }
    G.box(0, h + .2, -.15, w, .9, .2, { c: C.brick, p: P.BRICK }); G.box(-2.6, h + .2, -6, 3.4, 2.6, 4, { c: C.white, p: P.PLASTER }); G.box(-2.6, h + 2.8, -6, 3.9, .16, 4.5, { c: C.concrete }); for (let i = 0; i < 9; i++) T.push({ k: 'shrub', x: -4.3 + i * 1.07, y: h + .7, z: -.5, s: .85, r: i });
    townHouse(G, -10.2, -7.6, 9.8, 15, 41, { floors: 2 }); townHouse(G, 10.3, -7.8, 10, 15, 12, { floors: 2 }); townHouse(G, 21, -8, 10.6, 15, 27, { floors: 3 }); townHouse(G, -21, -8, 11, 15, 8, { floors: 3 });
    person(G, -2.4, .12, 5.6, { ry: 2.6, c: '#e9e3d6' }); person(G, 4.6, .12, 6.9, { ry: -1.2, c: '#a8bcc9' }); T.push({ k: 'neem', x: -8.6, z: 4.6, s: .92, r: 2 }, { k: 'neem', x: 17, z: 5, s: 1, r: 4 }); for (let i = 0; i < 6; i++) T.push({ k: 'shrub', x: -1.4 + i * 1.02, y: .4, z: 1.9, s: .8, r: i });
    k.light(-3.6, 3, 1.4, 10); k.light(1.2, 1.2, 1.6, 9);
  } },

  plaza: { view: { x: 30, z: 56, y: 1.9, tx: -2, tz: 0, sx: .02, sy: -.33, fov: 44 }, hour: 18.35, build(k) {
    const { G, W, J, T } = k; street(k.S, 260, false); k.streetZ = 15; const w = 34, d = 20;
    G.box(0, 0, 1, w + 3, .3, d + 6, { c: C.paving, p: P.PAVING }); W.box(0, .3, 0, w - 3, 4.2, d - 3, { p: .6, g: 1, skip: 'ud' }); W.box(0, 4.8, 0, w - 2, 3.4, d - 2, { p: .5, g: 4, skip: 'ud' });
    G.box(0, 4.45, 0, w + 3, .4, d + 3.5, { c: C.concrete, p: P.CONCRETE, g: .9 }); G.box(0, 8.2, 0, w + .8, .5, d + .8, { c: C.concrete, p: P.CONCRETE, g: .5 });
    for (let i = 0; i <= 9; i++) { const x = -w / 2 - .4 + i * (w + .8) / 9; G.box(x, .3, d / 2 + .8, .45, 4.2, .45, { c: C.brick, p: P.BRICK, g: .3 }); } for (let i = 1; i <= 5; i++) G.box(w / 2 + .4, .3, d / 2 + .8 - i * 3.6, .45, 4.2, .45, { c: C.brick, p: P.BRICK });
    jaliPanel(J, 0, 4.86, d / 2 - .2, w - 1, 3.3, { cell: .72, depth: .16 }); jaliPanel(J, w / 2 - .2, 4.86, 0, d - 1, 3.3, { cell: .72, depth: .16, ry: Math.PI / 2 });
    const tw = 26, td = 15, tx = -3, tz = -1.8; for (let i = 0; i < 6; i++) { const y = 8.7 + i * 3.5; W.box(tx, y, tz, tw - 1.4, 3.2, td - 1.4, { p: .75, g: i * 2 + 5, skip: 'ud' }); G.box(tx, y + 3.2, tz, tw + 1.2, .3, td + 1.2, { c: C.concrete, p: P.CONCRETE, g: .55 }); }
    for (let i = 0; i <= 34; i++) { const x = tx - tw / 2 + i * tw / 34; if (i % 9 !== 4) G.box(x, 8.7, tz + td / 2 + .1, .12, 21, .62, { c: i % 3 ? C.jali : C.timber, p: i % 3 ? P.PLAIN : P.TIMBER }); } for (let i = 0; i <= 20; i++) G.box(tx + tw / 2 + .1, 8.7, tz - td / 2 + i * td / 20, .62, 21, .12, { c: C.jali });
    G.box(tx - tw / 2 - 1.6, 0, tz, 4, 32, 9, { c: C.brick, p: P.BRICK }); G.box(tx - tw / 2 - 1.6, 6, tz + 4.52, .5, 24, .1, { c: '#222', p: P.WINDOW, g: 5 }); G.box(tx + 3, 29.7, tz, 10, 2.8, 7, { c: C.white, p: P.PLASTER });
    for (let i = 0; i < 7; i++) T.push({ k: 'shrub', x: 10.6 + i * .95, y: 8.9, z: 9.4, s: 1.1, r: i }); T.push({ k: 'neem', x: 13.4, y: 8.4, z: 5, s: .72, r: 3 }, { k: 'neem', x: -22, z: 14, s: 1.2, r: 1 }, { k: 'neem', x: 23.5, z: 11, s: 1.15, r: 5 }, { k: 'neem', x: 26, z: -6, s: 1.2, r: 2 });
    [[-6, 13, 1, '#e9e3d6'], [-5.2, 13.2, -.8, '#8c3f32'], [4, 13.4, 2.4, '#a8bcc9'], [9.5, 16.4, .3, '#efe9dc'], [15, 14, -1.4, '#c98f3e'], [-12, 16.4, 1.9, '#5d6b4d']].forEach(([x, z, r, c]) => person(G, x, z > 15 ? .14 : .3, z, { ry: r, c }));
    townHouse(G, -33, -4, 14, 16, 12, { floors: 3 }); townHouse(G, 38, -14, 14, 16, 27, { floors: 2 }); k.light(-8, 3.8, 12, 26); k.light(8, 3.8, 12, 26);
  } },

  works: { view: { x: -44, z: 38, y: 5.2, tx: -3, tz: -3, sx: .02, sy: -.13, fov: 36 }, hour: 17.3, build(k) {
    const { G, W, J, T } = k; k.streetZ = 26; street(k.S, 260, false); const n = 6, b = 8.4, w = n * b, d = 30, h = 6.4;
    G.box(0, 0, 0, w + 26, .12, 60, { c: '#a3937c', p: P.PAVERS }); G.box(0, 0, -6, w, h, d, { c: C.brick, p: P.BRICK });
    for (let i = 0; i < n; i++) { const x = -w / 2 + i * b, s = new Shape(); s.moveTo(0, 0); s.lineTo(b, 0); s.lineTo(b, .25); s.lineTo(.15, 4.1); s.lineTo(0, 4.1); s.closePath(); G.ext(s, x, h, -6 - d / 2, d, { c: C.brick, p: P.BRICK }); W.box(x - .04, h + .55, -6, .06, 3.1, d - 1, { p: .9, g: i + 2, skip: 'udrfb' }); G.beam([x - .2, h + 4.2, -6 - d / 2], [x - .2, h + 4.2, -6 + d / 2], .13, { c: C.metal });
      const L = Math.hypot(b, 3.85), a = Math.atan2(3.85, b); for (let q = 0; q < 1; q++) G.add(new Geo().box(0, 0, 0, L + .3, .12, d + .5, { c: '#b9b3a6', p: P.SHEET }).build(), new Matrix4().makeRotationZ(-a).setPosition(x + b / 2, h + 2.18, -6), { c: '#b9b3a6', p: P.SHEET });
      for (const o of [0, b]) G.box(x + o, 0, 9.1, .6, h + .3, .5, { c: C.brick, p: P.BRICK }); if (i < 4) { jaliPanel(J, x + b / 2, 1.4, 9.1, b - 2.2, 3.6, { cell: .6, depth: .16 }); W.box(x + b / 2, 1.4, 8.93, b - 2.2, 3.6, .2, { p: .5, g: i, skip: 'udlrb' }); G.box(x + b / 2, 1.2, 9.2, b - 1.8, .2, .5, { c: C.concrete }); } }
    G.box(w / 2 - b, 0, 13.6, b * 2 + 2, .4, 10, { c: C.concrete, p: P.CONCRETE }); W.box(w / 2 - b, .4, 13, b * 2, 3.4, 8.4, { p: .8, g: 3, skip: 'ud' }); G.box(w / 2 - b, 3.8, 13.4, b * 2 + 3, .4, 11, { c: C.concrete, p: P.CONCRETE, g: .6 }); for (let i = 0; i < 26; i++) G.box(w / 2 - 2 * b + i * .34, .4, 17.5, .08, 3.4, .3, { c: C.timber, p: P.TIMBER });
    G.cyl(w / 2 + 5, 0, -14, 1.5, 1, 25, { c: C.brick, p: P.BRICK, seg: 20 }); G.cyl(w / 2 + 5, 23.4, -14, 1.25, 1.25, .5, { c: C.concrete });
    const r = rng(9), cc = ['#c98f3e', '#8c3f32', '#e2d3b0', '#5f7d86']; for (let i = 0; i < 14; i++) G.box(-7 + (i % 5) * 2.3 + r(), .12, 14 + (i / 5 | 0) * 1.7, 1.5, .7 + r() * .7, 1.1, { c: cc[i % 4] });
    [[-6, 19, 1, '#e9e3d6'], [6, 17.6, -1, '#a8bcc9'], [12, 15, 2.2, '#5d6b4d'], [-1, 14, .4, '#efe9dc']].forEach(([x, z, y, c]) => person(G, x, .12, z, { ry: y, c }));
    [[33, 17, 1.2], [38, 4, 1.35], [-34, -8, 1.3], [-40, -22, 1.4], [-20, 22.5, .92], [22, 23, .95]].forEach(([x, z, s], i) => T.push({ k: 'neem', x, z, s, r: i }));
  } },

  gallery: { view: { x: 25, z: 46, y: 1.6, tx: 0, tz: 0, sx: .01, sy: -.13, fov: 43 }, hour: 19.12, build(k) {
    const { G, W, T } = k; k.streetZ = 25; street(k.S, 260, false); const w = 40, d = 15;
    G.box(0, 0, 3, w + 10, .4, 26, { c: C.paving, p: P.PAVING }); W.box(4, .4, 0, w - 8, 5.4, d, { p: 1, g: 2, skip: 'ud' }); G.box(0, 6.1, 1.6, w + 9, .55, d + 9, { c: C.concrete, p: P.CONCRETE }); G.box(0, 6.0, 1.6, w + 8.4, .1, d + 8.4, { c: C.timber, p: P.TIMBER, g: 1.1 }); G.box(0, 5.75, 0, w - 1, .3, d - 1, { c: C.concrete });
    G.box(-w / 2 + 4, .4, 0, 8, 5.4, d + .6, { c: C.darkTimber, p: P.TIMBER }); for (let i = 0; i <= 70; i++) G.box(-w / 2 + i * 8.6 / 70, .4, d / 2 + .5, .07, 5.4, .3, { c: i % 4 ? C.timber : '#a8744a', p: P.TIMBER, g: .22 }); for (let i = 0; i <= 50; i++) G.box(-w / 2 - .2, .4, -d / 2 + i * .31, .3, 5.4, .07, { c: C.timber, p: P.TIMBER });
    for (let i = 0; i < 7; i++) G.cyl(-w / 2 + 1 + i * 7.6, .4, d / 2 + 4.9, .13, .13, 5.65, { c: C.metal }); 
    // furniture on show behind the glass line
    const tc = ['#8a5a36', '#a4583b', '#c9a050', '#5b3a24']; for (let i = 0; i < 6; i++) { const x = -6 + i * 4.6; G.box(x, .4, d / 2 + 1.7, 1.7, .06, .8, { c: '#2b2622' }); if (i % 2) { G.box(x, .8, d / 2 + 1.7, 1.5, .28, .72, { c: tc[i % 4] }); G.box(x, 1.05, d / 2 + 1.4, 1.5, .5, .14, { c: tc[i % 4] }); } else { G.box(x, 1.1, d / 2 + 1.7, 1.6, .06, .75, { c: tc[0], p: P.TIMBER }); for (const s of [-.7, .7]) G.box(x + s, .46, d / 2 + 1.7, .06, .66, .6, { c: tc[3] }); } }
    G.box(w / 2 + 7.5, 0, 14, 1.1, 8.4, 3.4, { c: C.brick, p: P.BRICK }); k.water(3, .3, 17.6, 34, 7); G.box(3, 0, 17.6, 35.2, .28, 8.2, { c: C.concrete, p: P.CONCRETE });
    [[-3, 12, 2.6, '#e9e3d6'], [-2.2, 12.2, 3.2, '#8c3f32'], [12.6, 11.6, .6, '#a8bcc9']].forEach(([x, z, y, c]) => person(G, x, .4, z, { ry: y, c })); [[-27, 12, 1.2], [-31, -5, 1.4], [29, -7, 1.3], [33, 6, 1.05], [-18, -17, 1.4], [8, -18, 1.5], [21, -17, 1.3]].forEach(([x, z, s], i) => T.push({ k: 'neem', x, z, s, r: i }));
    k.light(-15, 5, 10.5, 24); k.light(0, 5, 10.5, 24); k.light(14, 5, 10.5, 24);
  } },

  masjid: { view: { x: 9, z: 62, y: 1.75, tx: 0, tz: 0, sx: 0, sy: -.29, fov: 48 }, hour: 18.05, build(k) {
    const { G, W, T } = k, c = '#e6dcc8', S = { c, p: P.PLASTER }; G.box(0, 0, 14, 62, .3, 62, { c: C.paving, p: P.PAVING }); G.box(0, 0, 3, 48, .8, 26, { c: C.concrete, p: P.PAVING }); for (let i = 0; i < 3; i++) G.box(0, 0, 16.2 + i * .4, 30, .8 - .2 * (i + 1), .42, { c: C.concrete });
    G.box(0, .8, -6, 22, 10.5, 16, S); G.box(0, 11.3, -6, 22.6, .5, 16.6, { c: C.concrete }); G.cyl(0, 11.6, -6, 7.6, 7.6, 3, { ...S, seg: 48 }); G.lathe(DOME(7.7), 0, 14.6, -6, { ...S, seg: 64 }); G.beam([0, 26.4, -6], [0, 29, -6], .09, { c: '#c9a050' }); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; G.box(Math.cos(a) * 7.62, 12.2, -6 + Math.sin(a) * 7.62, .5, 1.6, .16, { c: '#222', p: P.WINDOW, g: i * 3, ry: -a + Math.PI / 2 }); }
    G.ext(wallWithArches(11.5, 14.6, [{ x: 0, w: 7.6, h: 11.6, s: .52 }]), 0, .8, 2.1, 2.2, S); const rim = archPath(Shape, 0, 0, 8.5, 12.1, .52); rim.holes.push(archPath(Path, 0, .002, 7.5, 11.5, .52)); G.ext(rim, 0, .8, 4.3, .12, { c: C.brick, p: P.BRICK }); G.box(0, 15.4, 3.2, 12, .45, 2.8, { c: C.concrete });
    const back = archPath(Shape, 0, 0, 7.6, 11.6, .52); G.ext(back, 0, .8, 1.9, .1, { c: '#d9c8a6', g: .5 }); jaliPanel(k.J, 0, 4.6, 2.25, 6.6, 6.4, { cell: .55, depth: .12, mask: inArch(.3) }); G.ext(archPath(Shape, 0, 0, 2.8, 3.7, .5), 0, .8, 2.02, .22, { c: C.darkTimber, p: P.TIMBER, g: .3 });
    for (const s of [-1, 1]) { const A = [-1.5, -.5, .5, 1.5].map(i => ({ x: i * 4.05, w: 3.1, h: 5.3, s: .5 })); G.ext(wallWithArches(16.4, 7.2, A), s * 14, .8, 3.1, .7, S); G.box(s * 14, 8, .2, 16.8, .45, 7.6, { c: C.concrete, g: .7 }); G.box(s * 14, .8, -3.3, 16.4, 7.2, .4, { ...S, g: .3 }); for (const a of A) { G.ext(archPath(Shape, 0, 0, 2.2, 3.6, .5), s * 14 + a.x, .8, -3.08, .1, { c: C.timber, p: P.TIMBER, g: .7 }); bulb(G, s * 14 + a.x, 5.6, 1, .12); } G.box(s * 22.4, .8, 0, .7, 7.2, 7.2, S); minaret(G, s * 25.5, 1, 33, c); for (let i = 0; i < 9; i++) G.box(s * 14 - 8 + i * 2, 8.45, 3.6, 1, .8, .3, S); }
    k.water(0, .38, 23.5, 13, 9); G.box(0, 0, 23.5, 14.4, .36, 10.4, { c: C.concrete, p: P.CONCRETE }); [[-9, 21, 2.9, '#efe9dc'], [-8.1, 21.3, 3.3, '#e9e3d6'], [9.4, 24, 2.4, '#cfd6d9'], [3, 17.4, 3.1, '#efe9dc'], [-4, 30, 3, '#e9e3d6'], [12, 31, 2.7, '#8fa3b0'], [-14, 9, 2.6, '#efe9dc']].forEach(([x, z, y, q]) => person(G, x, z < 16 ? .8 : .3, z, { ry: y, c: q }));
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) T.push({ k: 'ashok', x: s * 15, y: .3, z: 18 + i * 4, s: .8, r: i + s }); [[-36, 6, 1.3], [37, 3, 1.35], [-34, 24, 1.1], [36, 25, 1.1]].forEach(([x, z, s], i) => T.push({ k: 'neem', x, z, s, r: i })); k.light(0, 7, 5.5, 30); k.light(-14, 5, 1, 14); k.light(14, 5, 1, 14);
  } },

  embers: { view: { x: 7.5, z: 19.5, y: 1.7, tx: -2, tz: -4, sx: 0, sy: -.12, fov: 52 }, hour: 19.25, build(k) {
    const { G, W, T } = k; G.box(0, 0, 4, 60, .2, 50, { c: '#a58b72', p: P.PAVERS }); const A = [-2.5, -1.5, -.5, .5, 1.5, 2.5].map(i => ({ x: i * 4.3, w: 3.3, h: 4.7, s: .5 }));
    G.ext(wallWithArches(28, 6.6, A), 0, .2, -5, .6, { c: C.brick, p: P.BRICK }); G.box(0, 6.8, -8.5, 29, .4, 8.6, { c: C.concrete, p: P.CONCRETE, g: 1 }); W.box(0, .2, -11, 27, 5, 4, { p: .5, g: 3, skip: 'udlrb' }); G.box(0, .2, -13, 28, 6.6, 1, { c: C.white, p: P.PLASTER });
    for (const s of [-1, 1]) { const Q = [-1, 0, 1].map(i => ({ x: i * 4.3, w: 3.3, h: 4.7, s: .5 })); G.ext(wallWithArches(14, 6.6, Q), s * 14, .2, 2 + (s > 0 ? 0 : 0), .6, { c: C.brick, p: P.BRICK, ry: Math.PI / 2 }); G.box(s * 17.6, 6.8, 2, 7, .4, 14.6, { c: C.concrete, p: P.CONCRETE, g: 1 }); G.box(s * 21, .2, 2, .5, 6.6, 14, { c: C.white, p: P.PLASTER, g: .5 }); }
    for (let i = 0; i < 7; i++) { let q = null; const z = -3.4 + i * 1.9; for (let j = 0; j <= 22; j++) { const t = j / 22, w = [-13.7 + 27.4 * t, 6.7 - Math.sin(t * Math.PI) * 1.7, z + Math.sin(i * 2) * .8 * t]; if (q) G.beam(q, w, .01, { c: '#1b1b1b' }); q = w; if (j && j < 22) bulb(G, w[0], w[1] - .09, w[2], .05); } }
    k.water(-1, .34, 4.4, 3.4, 9.5); G.box(-1, 0, 4.4, 4.2, .32, 10.3, { c: C.concrete, p: P.CONCRETE });
    const tb = (x, z, n) => { G.cyl(x, .2, z, .06, .06, .72, { c: C.metal }); G.cyl(x, .92, z, .62, .62, .05, { c: C.timber, p: P.TIMBER, seg: 24 }); bulb(G, x, 1.06, z, .06); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + x, X = x + Math.cos(a) * 1.05, Z = z + Math.sin(a) * 1.05; G.box(X, .2, Z, .44, .46, .44, { c: C.timber, p: P.TIMBER, ry: -a }); G.box(X + Math.cos(a) * .22, .66, Z + Math.sin(a) * .22, .05, .46, .42, { c: C.timber, p: P.TIMBER, ry: -a }); if ((i + (x | 0)) % 2 === 0) person(G, X, -.22, Z, { ry: -a - Math.PI / 2, h: 1.62, c: ['#e9e3d6', '#8c3f32', '#a8bcc9', '#c98f3e'][(i + z | 0) & 3] }); } }; [[4.4, 0, 4], [8.6, 1.6, 4], [5.4, 4.8, 4], [10, 6.2, 4], [-6, -.5, 4], [-9.8, 1.8, 4], [-6.6, 4.4, 4], [-10, 7, 4], [5, 10, 4], [-7, 9.6, 4]].forEach(a => tb(...a));
    T.push({ k: 'neem', x: 2.4, z: 7.4, s: .98, r: 2 }, { k: 'neem', x: -12, z: 11, s: 1.1, r: 5 }, { k: 'neem', x: -22, z: -14, s: 1.7, r: 1 }, { k: 'neem', x: 18, z: -16, s: 1.6, r: 3 }); for (const [x, y, z, i] of [[-8, 5, -3, 16], [0, 5, -3, 16], [8, 5, -3, 16], [6, 3.4, 5, 15], [-8, 3.4, 5, 15], [-1, 3, 11, 9]]) k.light(x, y, z, i);
  } },

  township: { far: 0, view: { x: 62, z: 118, y: 74, tx: -2, tz: 4, ty: 0, sx: 0, sy: 0, fov: 38 }, hour: 17.1, build(k) {
    const { G, T } = k, r = rng(77); G.box(0, -.02, 0, 178, .06, 150, { c: '#8f8268', p: P.EARTH }); const road = (x, z, w, d) => { G.box(x, 0, z, w + 3, .09, d + (w > d ? 3 : 0), { c: '#a58b72', p: P.PAVERS }); G.box(x, 0, z, w, .11, d, { c: '#5a5651', p: P.ASPHALT }); };
    const X = [-74, -37, 0, 37, 74], Z = [-62, -31, 0, 31, 62]; G.box(0, 0, 0, 166, .04, 142, { c: C.lawn, p: P.LAWN }); X.forEach(x => road(x, 0, x ? 6.5 : 11, 142)); Z.forEach(z => road(0, z, 166, z ? 6.5 : 11)); let i = 0;
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const cx = (X[a] + X[a + 1]) / 2, cz = (Z[b] + Z[b + 1]) / 2; if (a === 2 && b === 2) { G.box(cx, 0, cz, 27, .14, 21, { c: '#7f8f50', p: P.LAWN }); G.cyl(cx, .1, cz, 5, 5, .1, { c: C.paving, seg: 40, p: P.PAVING }); G.box(cx, 0, cz, 27, .17, 1.6, { c: C.paving, p: P.PAVING }); G.box(cx, 0, cz, 1.6, .17, 21, { c: C.paving, p: P.PAVING }); k.water(cx, .26, cz, 5, 5); for (let q = 0; q < 26; q++) T.push({ k: 'neem', x: cx + (q % 2 ? 1 : -1) * (6 + r() * 7), z: cz + (r() - .5) * 18, s: .7 + r() * .4, r: q }); continue; }
      if (a === 1 && b === 1) { const c = '#e6dcc8'; G.box(cx, 0, cz, 26, .2, 20, { c: C.paving, p: P.PAVING }); G.box(cx, 0, cz - 3, 14, 7, 10, { c, p: P.PLASTER }); G.cyl(cx, 7, cz - 3, 4.4, 4.4, 1.6, { c, seg: 32 }); G.lathe(DOME(4.4), cx, 8.6, cz - 3, { c }); for (const s of [-1, 1]) minaret(G, cx + s * 9.5, cz + 2, 21, c); continue; }
      const n = b % 2 ? 3 : 4, ww = 27 / n; for (let row = 0; row < 2; row++) for (let q = 0; q < n; q++) { i++; const x = cx - 13.5 + ww * (q + .5), z = cz + (row ? 5.6 : -5.6); G.box(x, 0, z, ww - .3, .1, 10.6, { c: r() > .5 ? C.paving : '#7f8f50', p: r() > .5 ? P.PAVING : P.LAWN }); if (r() > .1) townHouse(G, x, z + (row ? -1.3 : 1.3), ww - 1.2, 7.4, i + 40, { face: row ? 1 : -1, floors: r() > .35 ? 2 : r() > .5 ? 3 : 1 }); else T.push({ k: 'neem', x, z, s: .8, r: i }); if (r() > .45) T.push({ k: 'neem', x: x + ww * .3, z: cz + (row ? 11.6 : -11.6), s: .5 + r() * .25, r: i }); } }
    for (let q = 0; q < 70; q++) { const s = q % 4, u = (r() - .5) * 170; T.push({ k: 'neem', x: s < 2 ? (s ? 88 : -88) + r() * 5 : u, z: s < 2 ? u * .85 : (s === 2 ? 76 : -76) + r() * 5, s: .9 + r() * .7, r: q }); } for (let q = -8; q <= 8; q++) for (const s of [-1, 1]) T.push({ k: 'ashok', x: q * 9 + 4, z: s * 7.6, s: .7, r: q });
    k.radius = 95; k.fog = .0011;
  } },

  farm: { view: { x: 21, z: 38, y: 1.7, tx: -1.5, tz: 0, sx: .01, sy: -.13, fov: 40 }, hour: 17.75, build(k) {
    const { G, W, J, T } = k; G.box(0, 0, 0, 120, .06, 100, { c: '#76854a', p: P.LAWN }); const barn = (x, z, w, d, h, r, seed, brick) => { const s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(0, h + r); s.lineTo(-w / 2, h); s.closePath(); const o = new Path(); o.moveTo(-w / 2 + .9, .35); o.lineTo(w / 2 - .9, .35); o.lineTo(w / 2 - .9, h - .2); o.lineTo(0, h + r - 1.25); o.lineTo(-w / 2 + .9, h - .2); o.closePath(); s.holes.push(o);
      G.ext(s, x, .3, z + d / 2 - .5, .5, brick ? { c: C.brick, p: P.BRICK } : { c: '#e8e0d0', p: P.PLASTER }); for (const q of [-1, 1]) G.box(x + q * (w / 2 - .2), .3, z, .4, h, d - .6, brick ? { c: C.brick, p: P.BRICK } : { c: '#e8e0d0', p: P.PLASTER }); G.box(x, 0, z + 1.2, w + 2.4, .34, d + 5, { c: C.paving, p: P.PAVING });
      for (let f = 0; f * 3.05 < h + r - 1; f++) { const y = .35 + f * 3.05, ww = y + 3 > h ? w - 2 - Math.max(0, (y + 2.6 - h)) * (w / r) * .72 : w - 1.4; if (ww > 1) W.box(x, y, z - .4, ww, 3.0, d - 1.6, { p: .8, g: seed + f, skip: 'udlrb' }); } G.box(x, h + .2, z + d / 2 - 1.2, w - 1, .2, 1, { c: C.concrete, g: .8 });
      const L = Math.hypot(w / 2 + .8, r * (1 + 1.6 / w)), a = Math.atan2(r, w / 2); for (const q of [-1, 1]) G.add(new Geo().box(0, 0, 0, L, .22, d + 1.5, { c: '#6d6257', p: P.SHEET }).build(), new Matrix4().makeRotationZ(-q * a).setPosition(x + q * (w / 4 + .3), .3 + h + r / 2 - .12, z), { c: brick ? '#5f564d' : '#7a4c39', p: P.SHEET }); for (let q = 0; q < 3; q++) { G.box(x + w / 2 + .03, 1.2, z - d / 2 + d * (q + .5) / 3, .1, 1.9, 2, { c: '#222', p: P.WINDOW, g: seed * 5 + q }); G.box(x + w / 2 + .25, 3.25, z - d / 2 + d * (q + .5) / 3, .7, .1, 2.4, { c: C.concrete }); } };
    barn(-9.5, -3, 11, 19, 5.6, 4.6, 3, false); barn(11.5, -5, 8.4, 14, 4.2, 3.6, 7, true); k.water(1.6, .12, 5.5, 9.4, 34); G.box(1.6, 0, 5.5, 10.4, .09, 35, { c: '#b7a88e', p: P.PAVERS });
    G.box(1.7, .5, -1.2, 12.6, .16, 2.4, { c: C.timber, p: P.TIMBER }); for (const z of [-2.35, -.05]) { G.box(1.7, 1.5, z, 12.6, .05, .06, { c: C.metal }); for (let i = 0; i < 43; i++) G.box(-4.5 + i * .3, .6, z, .018, .9, .018, { c: C.metal }); } person(G, 1.4, .66, -1, { ry: .2, c: '#e9e3d6' }); person(G, 2.3, .66, -1.3, { ry: -.5, c: '#8c3f32', dup: '#d9a441', h: 1.6 }); person(G, -4.6, .34, 8.6, { ry: 1.2, c: '#a8bcc9', h: 1.2 });
    for (const [a, b] of [[-.95, -.45], [.95, -.45], [.95, .45], [-.95, .45]]) G.cyl(-11 + a, .3, 9 + b, .045, .045, .5, { c: C.darkTimber, seg: 8 }); G.box(-11, .68, 9, 1.9, .06, .9, { c: '#e2d3b0' });
    [[-21, 8, 1.3], [-24, -8, 1.6], [23, 4, 1.15], [26, -10, 1.6], [-3, -20, 1.7], [9, -20, 1.6], [-15, -21, 1.8], [18, -19, 1.5], [-28, 16, 1.2], [31, -1, 1.4], [12.5, 13, .8]].forEach(([x, z, s], i) => T.push({ k: 'neem', x, z, s, r: i * 2 })); const r = rng(4); for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1; T.push({ k: 'shrub', x: 1.6 + s * (5.7 + r() * .7), y: .02, z: 1.5 + i * .55, s: .7 + r() * .7, r: i }); }
    k.light(-9.5, 5, 7.6, 14); k.light(11.5, 4, 3, 9);
  } },
};

export function buildConcept(scene, id) {
  const c = CONCEPTS[id], mats = { solid: solid(drawing), glass: roomGlass(drawing), jali: jaliMat(drawing), edge: edgeMat(drawing) }, g = new Group(), lights = [];
  const k = { G: new Geo(), W: new Geo(true), J: [], T: [], S: new Geo(), streetZ: 0, radius: 40, light: (x, y, z, i) => lights.push([x, y, z, i]), waters: [], water: (x, y, z, w, d) => k.waters.push([x, y, z, w, d]) }; c.build(k);
  scene.add(g); g.add(part(k.G, k.W, k.J, mats, jaliCell(), false)); if (!k.S.empty) { const m = new Mesh(k.S.build(), solid()); m.position.z = k.streetZ; m.receiveShadow = m.castShadow = true; g.add(m); }
  const F = new Geo(); F.box(0, -.3, 0, 1600, .28, 1600, { c: C.earth, p: P.EARTH, skip: 'fbrld' }); skyline(F, id.length * 3 + 5, 170, id === 'township' ? 120 : 62); const far = new Mesh(F.build(), solid()); far.receiveShadow = true; g.add(far); new Plants(k.T).addTo(g);
  let water = null; for (const [x, y, z, w, d] of k.waters) { water = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), waterMat()); water.scale.set(w, 1, d); water.position.set(x, y, z); g.add(water); }
  const pts = lights.map(([x, y, z, i]) => { const l = new PointLight('#ffb066', 0, 0, 1.8); l.position.set(x, y, z); l.userData.i = i; g.add(l); return l; });
  return { ...c, fog: k.fog, water, radius: k.radius, lights: v => pts.forEach(l => { l.intensity = l.userData.i * v; }) };
}
