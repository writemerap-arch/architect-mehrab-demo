// The hero house. Four movable floors, each a few draw calls.
import { PointLight, Group, Mesh, InstancedMesh, LineSegments, PlaneGeometry } from 'three';
import { Geo, P, C, jaliCell, jaliPanel } from './kit.js';
import { solid, jaliMat, roomGlass, edgeMat, drawing, waterMat } from './materials.js';
import { Plants } from './plants.js';
import { townHouse, skyline, street, person } from './town.js';

export const H = 3.4, PL = .75, SPREAD = 3.3;
export const FP = [
  { w: 11.5, d: 9, ox: 0, oz: 0 },
  { w: 10.5, d: 8.5, ox: .8, oz: -1.35 },
  { w: 9, d: 8, ox: -.9, oz: .9 },
  { w: 7.5, d: 7, ox: .4, oz: -.5 },
];
const rail = (G, x0, x1, y, z) => { G.box((x0 + x1) / 2, y + 1, z, x1 - x0, .045, .05, { c: C.metal }); G.box((x0 + x1) / 2, y + .1, z, x1 - x0, .035, .04, { c: C.metal }); for (let x = x0; x <= x1 + .01; x += .15) G.box(x, y + .1, z, .016, .9, .016, { c: C.metal }); };

/** Wrap built geometry in meshes. */
export function part(G, W, J, mats, cell, edges = true) {
  const g = new Group(); const m = new Mesh(G.build(), mats.solid); m.castShadow = m.receiveShadow = true; g.add(m);
  if (!W.empty) { const q = new Mesh(W.build(), mats.glass); q.castShadow = true; g.add(q); }
  if (J.length) { const q = new InstancedMesh(cell, mats.jali, J.length); J.forEach((x, i) => q.setMatrixAt(i, x)); q.castShadow = q.receiveShadow = true; q.computeBoundingSphere(); g.add(q); }
  if (edges && G.edges.length) { const l = new LineSegments(G.buildEdges(), mats.edge); l.renderOrder = 5; g.add(l); g.userData.lines = l; l.visible = false; }
  g.traverse(o => { o.frustumCulled = false; }); return g;
}

function floor(i, mats, cell, big) {
  const p = FP[i], G = new Geo(), W = new Geo(true), J = [], e = 1, X = p.w / 2, Z = p.d / 2, h = H - .34, c = big ? .84 : .6;
  W.box(0, 0, 0, p.w - 1.1, h, p.d - 1.1, { p: .45, g: i * 3 + 1, skip: 'ud' });
  G.box(0, h, 0, p.w + .9, .34, p.d + .9, { c: C.concrete, p: P.CONCRETE, e }); G.box(0, h - .05, 0, p.w + .5, .05, p.d + .5, { c: C.timber, p: P.TIMBER, g: 1 }); G.box(0, 0, 0, p.w - .2, .03, p.d - .2, { c: '#8f816c', g: .25 });
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1]]) G.box(a * (X - .1), 0, b * (Z - .05), .22, h, .22, { c: C.concrete, p: P.CONCRETE, e });
  const frame = (x, z, w, ry) => { const s = Math.sin(ry), q = Math.cos(ry); for (const y of [0, h - .13]) G.box(x, y, z, w, .08, .16, { c: C.white, ry }); for (const k of [-1, 1]) G.box(x + k * w / 2 * q, 0, z - k * w / 2 * s, .08, h - .05, .16, { c: C.white, ry }); };
  const panel = (x, z, w, ry) => { jaliPanel(J, x, .08, z, w - .08, h - .21, { ry, cell: c, depth: .11 }); frame(x, z, w, ry); };
  const x0 = -5.75 - p.ox, core = 2.5; // brick stair tower, fixed in plan through the floors
  if (i < 2) { G.box(x0 + core / 2, 0, (i ? .15 : -.1) - p.oz + (i ? 0 : 0), core, H, 8.2, { c: C.brick, p: P.BRICK, e }); G.box(x0 + core / 2, .4, 4.02 - p.oz + (i ? .25 : 0), .34, H - .8, .12, { c: '#222', p: P.WINDOW, g: 5 }); }
  if (i === 0) {
    const l = x0 + core, dw = 2.5; G.box(l + dw / 2, 0, Z - 1.6, dw, h, .14, { c: C.timber, p: P.TIMBER, g: .75 }); G.box(l + dw / 2 + .2, 0, Z - 1.5, 1.35, 2.5, .1, { c: C.darkTimber, p: P.TIMBER, g: .4, e }); G.box(l + dw / 2 + .72, .9, Z - 1.42, .04, .7, .05, { c: '#c9a050' }); G.box(l + dw + .06, 0, Z - .7, .16, h, 1.9, { c: C.concrete, p: P.CONCRETE, g: .3, e });
    panel((l + dw + .2 + X) / 2, Z + .1, X - l - dw - .3, 0); panel(X + .1, 0, p.d - .4, Math.PI / 2);
  } else if (i === 1) { const l = x0 + core; panel((l + X) / 2, Z + .1, X - l - .1, 0); G.box(X + .02, 0, -1.6, .2, h, 4.6, { c: C.brick, p: P.BRICK, e }); }
  else if (i === 2) {
    const n = Math.round(p.w / .27); for (let k = 0; k <= n; k++) G.box(-X + k * p.w / n, .02, Z + .12, .055, h - .08, .26, { c: k % 5 === 2 ? C.darkTimber : C.timber, p: P.TIMBER, g: .16 });
    panel(X + .1, 0, p.d - .4, Math.PI / 2); G.box(-X, 0, -.4, .2, h, p.d - 1.2, { c: C.white, p: P.PLASTER, e });
  } else { panel(-1.7, Z + .1, p.w / 2 + .2, 0); G.box(X, 0, 0, .2, h, p.d - .6, { c: C.brick, p: P.BRICK, e }); G.box(-X, 0, -1.4, .2, h, 3.4, { c: C.white, p: P.PLASTER, e }); }
  const y = H, plants = [];
  if (i === 0) { G.box(1.3, y, Z + .1, 8.6, .48, .55, { c: C.concrete, p: P.CONCRETE, e }); for (let k = 0; k < 9; k++) plants.push({ k: 'shrub', x: -2.6 + k * .98, y: y + .3, z: Z + .1, s: .8 + (k * 37 % 5) * .07, r: k }); rail(G, 5.65, 6.1, y, Z + .3); person(G, 3.6, y, 3.25, { ry: .5, c: '#b9c4cf' }); }
  if (i === 1) rail(G, 4, X + .3, y, Z + .2);
  if (i === 2) { G.box(-1.2, y, Z, 5.6, .48, .55, { c: C.concrete, p: P.CONCRETE, e }); for (let k = 0; k < 6; k++) plants.push({ k: 'shrub', x: -3.6 + k * .98, y: y + .3, z: Z, s: .78 + (k * 53 % 5) * .08, r: k * 2 }); rail(G, 1.7, X + .3, y, Z + .3); G.box(x0 + core / 2 + .3, y, -2.6, 2.4, 2.55, 3.2, { c: C.brick, p: P.BRICK, e }); G.box(x0 + core / 2 + .3, y + 2.55, -2.6, 2.8, .16, 3.6, { c: C.concrete, p: P.CONCRETE, e }); }
  const g = part(G, W, J, mats, cell); if (plants.length) new Plants(plants).addTo(g); return g;
}

function roof(mats, cell) {
  const G = new Geo(); for (const [a, b] of [[-2.2, -1.5], [2.2, -1.5], [2.2, 1.7], [-2.2, 1.7]]) G.box(a, 0, b, .12, 2.55, .12, { c: C.metal, e: 1 });
  for (const b of [-1.5, 1.7]) G.box(0, 2.45, b, 5, .16, .1, { c: C.metal, e: 1 }); for (let k = 0; k < 17; k++) G.box(-2.4 + k * .3, 2.61, .1, .07, .15, 3.9, { c: C.timber, p: P.TIMBER });
  // charpai: the woven bed every rooftop has
  for (const [a, b] of [[-.95, -.45], [.95, -.45], [.95, .45], [-.95, .45]]) G.cyl(a - .3, 0, b + .3, .045, .045, .5, { c: C.darkTimber, seg: 8 }); G.box(-.3, .36, .3, 1.9, .06, .9, { c: '#e2d3b0' }); G.box(-.95, .42, .3, .42, .12, .74, { c: '#a4583b' });
  G.cyl(2.7, 0, -2.4, .55, .5, 1.3, { c: '#2c4f77' }); G.box(2.7, 0, -1.6, 1.7, 1.5, .08, { c: C.timber, p: P.TIMBER }); person(G, 1.3, 0, .9, { ry: -.3, c: '#efe9dc' }); return part(G, new Geo(), [], mats, cell);
}

export function buildLive(scene, { phone = false } = {}) {
  const mats = { solid: solid(drawing), glass: roomGlass(drawing), jali: jaliMat(drawing), edge: edgeMat(drawing) }, cell = jaliCell(), envS = solid();
  const house = new Group(); scene.add(house);
  const B = new Geo(); B.box(0, 0, .9, 14, PL, 11.6, { c: C.brick, p: P.BRICK, e: 1 }); B.box(0, PL - .06, .9, 14.2, .1, 11.8, { c: C.concrete, p: P.PAVING, e: 1 }); for (let k = 0; k < 4; k++) B.box(-1.9, 0, 6.85 + k * .36, 4.2, PL - .15 * (k + 1), .37, { c: C.concrete, p: P.CONCRETE, e: 1 });
  B.box(4.6, PL, 6.2, 3.6, .42, .5, { c: C.concrete, p: P.CONCRETE }); person(B, -1.7, PL, 5.6, { ry: .25, c: '#e9e3d6' }); person(B, -1.1, PL, 5.5, { ry: -.4, c: '#8c3f32', dup: '#d9a441', h: 1.6 });
  const base = part(B, new Geo(), [], mats, cell); const sh = []; for (let k = 0; k < 4; k++) sh.push({ k: 'shrub', x: 3.2 + k * .94, y: PL + .24, z: 6.2, s: .8, r: k }); new Plants(sh).addTo(base); house.add(base);
  const floors = FP.map((p, i) => { const g = floor(i, mats, cell, phone); house.add(g); return g; }), top = roof(mats, cell); house.add(top);

  // ground, street, neighbours
  const E = new Group(); scene.add(E); const g0 = new Geo(); g0.box(0, -.3, 0, 1500, .28, 1500, { c: C.earth, p: P.EARTH, skip: 'fbrld' }); skyline(g0, 5, phone ? 90 : 150); const far = new Mesh(g0.build(), envS); far.receiveShadow = true; far.castShadow = false; far.frustumCulled = false; E.add(far);
  const st = new Geo(); street(st, 260, false); const road = new Mesh(st.build(), envS); road.receiveShadow = road.castShadow = true; E.add(road);
  const side = (s, rows, gap) => { const G = new Geo(); let x = gap; rows.forEach(([w, d, f, sd], i) => { townHouse(G, s * (x + w / 2 + .4), -d / 2 - 9 - (i % 2) * 1.5, w, d, sd, { floors: f }); G.box(s * (x + w / 2 + .4), 0, -.1, w, 1.5, .2, { c: '#c9b592', p: P.PLASTER }); x += w + .5; }); const m = new Mesh(G.build(), envS); m.castShadow = m.receiveShadow = true; E.add(m); return m; };
  const L = side(-1, [[9.5, 15, 2, 41], [12, 13, 3, 12], [10, 16, 2, 27], [13, 14, 2, 8], [10, 15, 3, 33]], 0);
  // a corner plot: a small park to the right, the next houses beyond it
  const R = side(1, [[11, 15, 2, 15], [12, 14, 3, 30], [10, 15, 2, 11], [12, 14, 2, 36]], 23);
  const pk = new Geo(); pk.box(11.5, 0, -18, 21, .1, 36, { c: C.lawn, p: P.LAWN }); pk.box(11.5, 0, -18, 1.6, .13, 36, { c: C.paving, p: P.PAVERS }); pk.box(1.1, 0, -18, 1.6, .13, 36, { c: '#a58b72', p: P.PAVERS }); const park = new Mesh(pk.build(), envS); park.receiveShadow = true; R.add(park);
  const yard = new Mesh(new Geo().build(), envS); yard.castShadow = yard.receiveShadow = true; yard.frustumCulled = false; E.add(yard);
  const water = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), waterMat()); E.add(water);
  const list = []; for (let i = 0; i < 8; i++) list.push({ k: 'ashok', side: i < 6 ? -1 : 1, f: [.04, .2, .5, .62, .74, .86, .03, .14][i], x: 0, z: 0, s: .82 + (i * 37 % 7) * .035, r: i }); for (let i = 0; i < 9; i++) list.push({ k: 'shrub', hedge: i, x: 0, z: 0, s: .85 + (i * 29 % 5) * .07, r: i });
  [[-24, 15.2, 1.1], [41, 15, 1.2], [-47, 15.5, 1.1], [-15, -27, 1.35], [13, -30, 1.4], [16.5, -13, 1.05], [25, -21, 1.25], [27, -4, 1.05], [-33, -29, 1.25], [2, -31, 1.2], [36, -30, 1.3]].forEach(([x, z, s], i) => list.push({ k: 'neem', street: 1, x0: x, z0: z, x, z, s, r: i * 2 }));
  const trees = new Plants(list).addTo(E);

  const porch = new PointLight('#ffb066', 0, 16, 1.6), garden = new PointLight('#ffb878', 0, 20, 1.7); house.add(porch, garden); porch.position.set(-2, PL + 2.7, 5.4); garden.position.set(3.4, 1.5, 8.6);
  const api = { lights: g => { porch.intensity = 26 * g; garden.intensity = 20 * g; }, house, base, floors, top, water, plot: null, drawing, bz: 0 };
  api.setPlot = q => { // {w,d,sx,sz,F}
    const { w, d, sx, sz } = q, bz = api.bz = -d / 2 + .7 + 4.95 * sz; house.position.set(0, 0, bz); house.scale.set(sx, 1, sz);
    road.position.z = d / 2; L.position.set(-w / 2, 0, d / 2 - .4); R.position.set(w / 2, 0, d / 2 - .4);
    const Y = new Geo(), front = bz + sz * 8.4, end = d / 2, len = end - front, gx = -1.9 * sx, pathW = Math.min(2.4, w * .2);
    Y.box(0, 0, 0, w, .1, d, { c: C.lawn, p: P.LAWN }); Y.box(gx, 0, (front + end) / 2, pathW, .13, Math.max(.1, len), { c: C.paving, p: P.PAVING });
    const pool = len > 7, pw = Math.min(w * .43, 7.4), pd = Math.min(len * .56, 9), px = Math.min(w / 2 - pw / 2 - 1.5, gx + pathW / 2 + .9 + pw / 2), pz = front + 1.6 + pd / 2; water.visible = pool;
    if (pool) { water.scale.set(pw, 1, pd); water.position.set(px, .17, pz); Y.box(px, 0, pz, pw + 1.1, .16, pd + 1.1, { c: C.paving, p: P.PAVING }); }
    const gw = pathW + .7, wall = (x, z, a, b, wh = .62) => { Y.box(x, 0, z, a, wh, b, { c: C.brick, p: P.BRICK }); Y.box(x, wh, z, a + .1, .09, b + .1, { c: C.concrete, p: P.CONCRETE }); }, l1 = gx - gw / 2 + w / 2, l2 = w / 2 - gx - gw / 2;
    wall(-w / 2, 0, .24, d, 1.9); wall(w / 2, 0, .24, d); wall(0, -d / 2, w, .24, 1.9); wall(-w / 2 + l1 / 2, d / 2, l1, .24); wall(w / 2 - l2 / 2, d / 2, l2, .24);
    yard.geometry.dispose(); yard.geometry = Y.build();
    trees.list.forEach(t => { if (t.side) { t.hide = w < 9.5; t.x = t.side * (w / 2 - .62); t.z = -d / 2 + 1.2 + t.f * (d - 2.4); } else if (t.hedge !== undefined) { t.hide = w < 9; t.x = w / 2 - .75; t.z = d / 2 - 1.2 - t.hedge * Math.min(1.35, len * .085); } else if (t.corner) { t.hide = w < 9; t.x = t.corner * (w / 2 - 1.7); t.z = d / 2 - 2.4; } else { t.x = t.x0; t.z = (t.z0 > 0 ? d / 2 : -d / 2 + 16) + t.z0; } }); trees.place();
  };
  api.pose = (F, ex) => { let y = PL; floors.forEach((g, i) => { const a = Math.min(1, Math.max(0, F - i)); g.visible = a > .01; g.scale.y = Math.max(a, .001); g.position.set(FP[i].ox, y + ex * (i + 1) * SPREAD * a, FP[i].oz); y += H * a; }); const k = Math.min(3, Math.max(0, F - 1)), i = Math.floor(k), j = Math.min(3, i + 1), t = k - i, A = FP[i], Q = FP[j]; top.visible = F > .99; top.position.set(A.ox + (Q.ox - A.ox) * t + .5, y + ex * (F + .85) * SPREAD, A.oz + (Q.oz - A.oz) * t - .3); };
  api.lines = on => [base, ...floors, top].forEach(g => { if (g.userData.lines) g.userData.lines.visible = on; });
  api.env = E; far.renderOrder = 20; road.renderOrder = L.renderOrder = R.renderOrder = 10; yard.renderOrder = 5; api.mirHide = [far, road, R]; return api;
}
