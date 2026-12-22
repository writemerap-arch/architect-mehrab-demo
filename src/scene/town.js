// A Gujrat street: flat-roofed plastered houses, stair heads, water tanks, poles and wires.
import { P, rng, Shape } from './kit.js';

const PLASTER = ['#d8c7a6', '#cdb89a', '#c9a58a', '#b9c0ae', '#bfc7cc', '#d9cfbd', '#c08a66', '#a9684a'];

export function townHouse(G, x, z, w, d, seed, { floors, face = 1, detail = true } = {}) {
  const r = rng(seed * 7919 + 13), n = floors || (r() > .45 ? 2 : r() > .5 ? 3 : 1), h = 3.15, c = PLASTER[r() * PLASTER.length | 0], p = c === '#a9684a' ? P.BRICK : P.PLASTER, H = n * h, f = z + face * d / 2;
  G.box(x, 0, z, w, H, d, { c, p }); G.box(x, H, z, w + .3, .16, d + .3, { c: '#c4b79f', p: P.CONCRETE });
  for (const [px, pz, pw, pd] of [[x, z + d / 2, w + .1, .14], [x, z - d / 2, w + .1, .14], [x + w / 2, z, .14, d], [x - w / 2, z, .14, d]]) G.box(px, H + .16, pz, pw, .85, pd, { c, p });
  const mx = x + (r() - .5) * w * .5, mz = z - face * d * .22; G.box(mx, H + .1, mz, 2.7, 2.5, 3, { c, p }); G.box(mx, H + 2.6, mz, 3.1, .14, 3.4, { c: '#c4b79f', p: P.CONCRETE });
  const tx = mx + (r() > .5 ? 2.6 : -2.6); G.box(tx, H + .1, mz, 1.3, 1.1, 1.3, { c: '#8b8479', p: P.CONCRETE }); G.cyl(tx, H + 1.2, mz, .58, .52, 1.25, { c: r() > .5 ? '#2c4f77' : '#2a2a2a' });
  if (!detail) return H;
  const bays = Math.max(2, Math.round(w / 3.1)), bw = w / bays;
  for (let i = 0; i < n; i++) for (let b = 0; b < bays; b++) {
    const bx = x - w / 2 + bw * (b + .5), y = i * h, door = i === 0 && b === (seed % bays), ww = door ? 1.2 : 1.1 + r() * .7, wh = door ? 2.2 : 1.35, wy = y + (door ? .05 : .95);
    G.box(bx, wy, f, ww, wh, .1, { c: door ? '#5b3a24' : '#222', p: door ? P.TIMBER : P.WINDOW, g: door ? 0 : 1 + (r() * 40 | 0) }); G.box(bx, wy - .06, f, ww + .24, .07, .3, { c: '#c4b79f' });
    G.box(bx, wy + wh + .12, f + face * .28, ww + .5, .09, .7, { c: '#c4b79f', p: P.CONCRETE });
    if (!door) G.box(bx, wy, f + face * .06, .05, wh, .05, { c: '#cfc7b6' });
  }
  if (n > 1 && r() > .3) { const bx = x + (r() - .5) * w * .3, bl = w * .45; G.box(bx, h, f + face * .65, bl, .14, 1.3, { c: '#c4b79f', p: P.CONCRETE }); G.box(bx, h + .14, f + face * 1.25, bl, .85, .08, { c, p }); }
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) for (let b = 0; b < 3; b++) if (r() > .4) G.box(x + s * w / 2, i * h + 1, z - d / 2 + d * (b + .5) / 3, .1, 1.2, 1.1, { c: '#222', p: P.WINDOW, g: 1 + (r() * 40 | 0) });
  return H;
}

export function minaret(G, x, z, h, c = '#e2d8c4') {
  G.box(x, 0, z, 2.4, h * .16, 2.4, { c, p: P.PLASTER }); G.cyl(x, h * .16, z, .95, .72, h * .6, { c, seg: 12, p: P.PLASTER });
  for (const k of [.42, .76]) G.cyl(x, h * k, z, 1.05, 1.25, h * .02, { c, seg: 16 });
  G.cyl(x, h * .78, z, .66, .62, h * .1, { c, seg: 12 }); G.lathe([[.82, 0], [.9, .5], [.72, 1.3], [.3, 2.1], [.05, 2.7], [.03, 3.7], [0, 3.8]], x, h * .88, z, { c, seg: 20 });
}
export const DOME = R => [[R * .93, 0], [R, R * .16], [R * 1.02, R * .34], [R * .95, R * .6], [R * .76, R * .88], [R * .48, R * 1.1], [R * .2, R * 1.24], [R * .06, R * 1.34], [R * .035, R * 1.55], [0, R * 1.6]];

export function skyline(G, seed = 5, n = 150, gap = 52) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const a = r() * 6.283, R = gap + Math.pow(r(), .8) * 300, x = Math.cos(a) * R, z = Math.sin(a) * R; if (z > 6 && z < 60 && Math.abs(x) < 400) continue; if (Math.abs(x) < 60 && z > 0 && z < 90) continue; townHouse(G, x, z, 8 + r() * 8, 9 + r() * 8, 100 + i, { detail: R < 120, face: z < 0 ? 1 : -1 }); }
  const mx = -78, mz = -150; G.box(mx, 0, mz, 30, 9, 24, { c: '#ddd2bd', p: P.PLASTER }); G.lathe(DOME(8), mx, 11, mz, { c: '#ddd2bd' }); G.cyl(mx, 9, mz, 7.6, 7.6, 2, { c: '#ddd2bd', seg: 40 }); minaret(G, mx - 17, mz + 10, 36); minaret(G, mx + 17, mz + 10, 36);
}

export function street(G, L = 260, wires = true) { // z=0 is the plot line, street lies towards +z
  G.box(0, .0, 1.3, L, .14, 2.6, { c: '#a58b72', p: P.PAVERS }); G.box(0, 0, 2.72, L, .17, .22, { c: '#c9c0b0', p: P.CONCRETE }); G.box(0, 0, 7.4, L, .035, 9.1, { c: '#5a5651', p: P.ASPHALT }); G.box(0, 0, 12.1, L, .17, .22, { c: '#c9c0b0', p: P.CONCRETE }); G.box(0, 0, 14.4, L, .12, 4.4, { c: '#a58b72', p: P.PAVERS });
  for (let i = -7; i <= 7; i++) { const x = i * 17 + 9.5; if (Math.abs(x) < 24) continue; G.cyl(x, .1, 2.2, .07, .045, 5.4, { c: '#2c2b2b', seg: 8 }); G.box(x, 5.45, 2.75, .07, .06, 1.2, { c: '#2c2b2b' }); G.box(x, 5.36, 3.25, .2, .08, .5, { c: '#fff', p: P.LAMP }); }
  if (!wires) return; const pole = x => { G.box(x, 0, 12.9, .22, 8.6, .22, { c: '#a8a094', p: P.CONCRETE }); G.box(x, 7.9, 12.9, 1.7, .1, .1, { c: '#555' }); G.box(x, 7.2, 12.9, 1.3, .1, .1, { c: '#555' }); }; const X = [-92, -58, -24, 24, 58, 92]; X.forEach(pole);
  for (let k = 0; k < X.length - 1; k++) for (const [o, y] of [[-.75, 8], [0, 8], [.75, 8], [-.5, 7.3], [.5, 7.3]]) { let q = null; for (let j = 0; j <= 10; j++) { const t = j / 10, w = [X[k] + (X[k + 1] - X[k]) * t + o * .2, y - Math.sin(t * Math.PI) * .75, 12.9 + o * .16]; if (q) G.beam(q, w, .014, { c: '#1c1c1c' }); q = w; } }
}

/** Standing figure in shalwar kameez, for scale. */
export function person(G, x, y, z, { ry = 0, c = '#e9e3d6', h = 1.72, skin = '#8a5b3e', dup } = {}) {
  const s = h / 1.72, S = pts => { const q = new Shape(); pts.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](p[0] * s, p[1] * s)); q.closePath(); return q; };
  G.ext(S([[-.2, .52], [.2, .52], [.19, 1.0], [.23, 1.38], [.12, 1.46], [-.12, 1.46], [-.23, 1.38], [-.19, 1.0]]), x, y, z, .2, { c, ry }); G.ext(S([[-.17, .03], [-.03, .03], [-.02, .55], [-.18, .55]]), x, y, z, .17, { c, ry }); G.ext(S([[.04, .03], [.18, .03], [.18, .55], [.02, .55]]), x, y, z, .17, { c, ry });
  const dx = Math.sin(ry) * .1, dz = Math.cos(ry) * .1; G.lathe([[0, 0], [.085, .03], [.1, .13], [.09, .21], [.05, .25], [0, .26]].map(p => [p[0] * s, p[1] * s]), x + dx, y + 1.46 * s, z + dz, { c: skin, seg: 12 });
  if (dup) G.ext(S([[-.24, .7], [-.05, .75], [-.02, 1.42], [-.2, 1.4]]), x, y, z + .02, .24, { c: dup, ry });
}
