// Geometry kit. Everything solid is written into a few merged buffers, so a whole
// building costs a handful of draw calls. Pattern ids are read by the shader (materials.js).
import { BufferGeometry, Float32BufferAttribute, Color, Matrix4, ExtrudeGeometry, Shape, Path, CylinderGeometry, LatheGeometry, Vector2, Vector3, Quaternion, Euler } from 'three';

export const P = { PLAIN: 0, BRICK: 1, CONCRETE: 2, TIMBER: 3, LAWN: 4, PAVING: 5, ASPHALT: 6, PLASTER: 7, PAVERS: 8, WINDOW: 9, EARTH: 10, LAMP: 11, METAL: 12, SHEET: 13 };

export const C = {
  concrete: '#c9bfae', white: '#e6ddcd', brick: '#a06449', timber: '#8a5a36', darkTimber: '#5b3a24', jali: '#d9c8a6',
  metal: '#3a3a3c', lawn: '#6d7a45', paving: '#bcae97', asphalt: '#5a5650', earth: '#a08a6c', planter: '#3b352e',
};

const cache = new Map();
const lin = hex => { let c = cache.get(hex); if (!c) { c = new Color(hex); cache.set(hex, c); } return c; };
const v = new Vector3(), n3 = new Vector3();

export class Geo {
  /** glass=true packs each box's floor level and height for the room shader. */
  constructor(glass = false) { this.glass = glass; this.p = []; this.n = []; this.c = []; this.a = []; this.i = []; this.edges = []; }
  get empty() { return !this.p.length; }

  /** Box by footprint centre and base height. o: {c,p,g,ry,e,skip} */
  box(x, y, z, w, h, d, o = {}) {
    const m = new Matrix4().makeRotationY(o.ry || 0).setPosition(x, y, z);
    const X = w / 2, Z = d / 2;
    const q = [[-X, 0, -Z], [X, 0, -Z], [X, 0, Z], [-X, 0, Z], [-X, h, -Z], [X, h, -Z], [X, h, Z], [-X, h, Z]];
    const F = [[3, 2, 6, 7, 0, 0, 1], [1, 0, 4, 5, 0, 0, -1], [2, 1, 5, 6, 1, 0, 0], [0, 3, 7, 4, -1, 0, 0], [7, 6, 5, 4, 0, 1, 0], [0, 1, 2, 3, 0, -1, 0]];
    const col = lin(o.c || C.concrete), A = this.glass ? [Math.round(y * 20) + (o.p || .5) * .9, Math.round(h * 10) * 100 + (o.g || 0) % 90 + .5] : [o.p || 0, o.g || 0];
    F.forEach((f, k) => {
      if (o.skip && o.skip.includes('fbrlud'[k])) return;
      const b = this.p.length / 3;
      n3.set(f[4], f[5], f[6]).transformDirection(m);
      for (let j = 0; j < 4; j++) {
        v.fromArray(q[f[j]]).applyMatrix4(m);
        this.p.push(v.x, v.y, v.z); this.n.push(n3.x, n3.y, n3.z); this.c.push(col.r, col.g, col.b); this.a.push(A[0], A[1]);
      }
      this.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
    });
    if (o.e) {
      const E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
      for (const [s, t] of E) { v.fromArray(q[s]).applyMatrix4(m); this.edges.push(v.x, v.y, v.z); v.fromArray(q[t]).applyMatrix4(m); this.edges.push(v.x, v.y, v.z); }
    }
    return this;
  }

  add(g, m, o = {}) {
    const b = this.p.length / 3, pos = g.attributes.position, nor = g.attributes.normal, col = lin(o.c || C.concrete);
    for (let k = 0; k < pos.count; k++) {
      v.fromBufferAttribute(pos, k).applyMatrix4(m); n3.fromBufferAttribute(nor, k).transformDirection(m);
      this.p.push(v.x, v.y, v.z); this.n.push(n3.x, n3.y, n3.z); this.c.push(col.r, col.g, col.b); this.a.push(o.p || 0, o.g || 0);
    }
    if (g.index) for (let k = 0; k < g.index.count; k++) this.i.push(b + g.index.getX(k)); else for (let k = 0; k < pos.count; k++) this.i.push(b + k);
    return this;
  }

  /** Extrude a front-elevation shape (x right, y up) along z. */
  ext(shape, x, y, z, depth, o = {}) {
    const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: o.seg || 14 });
    return this.add(g, new Matrix4().makeRotationY(o.ry || 0).setPosition(x, y, z), o);
  }
  cyl(x, y, z, r0, r1, h, o = {}) { return this.add(new CylinderGeometry(r1, r0, h, o.seg || 14).translate(0, h / 2, 0), new Matrix4().setPosition(x, y, z), o); }
  lathe(pts, x, y, z, o = {}) { return this.add(new LatheGeometry(pts.map(q => new Vector2(q[0], q[1])), o.seg || 48), new Matrix4().setPosition(x, y, z), o); }
  beam(a, b, t, o = {}) {
    const A = new Vector3(...a), B = new Vector3(...b), L = A.distanceTo(B);
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), B.clone().sub(A).normalize());
    return this.add(new CylinderGeometry(t, t, L, 6).translate(0, L / 2, 0), new Matrix4().compose(A, q, new Vector3(1, 1, 1)), o);
  }

  build() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new Float32BufferAttribute(this.c, 3));
    g.setAttribute('aP', new Float32BufferAttribute(this.a, 2));
    g.setIndex(this.i);
    return g;
  }
  buildEdges() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.edges, 3)); return g; }
}

/** One jali block: an eight-point star cut through a square with chamfered corners. Unit size, 1 deep. */
export function jaliCell() {
  const c = .17, s = new Shape();
  s.moveTo(c, 0); s.lineTo(1 - c, 0); s.lineTo(1, c); s.lineTo(1, 1 - c); s.lineTo(1 - c, 1); s.lineTo(c, 1); s.lineTo(0, 1 - c); s.lineTo(0, c); s.closePath();
  const h = new Path();
  for (let k = 0; k < 16; k++) { const r = k % 2 ? .43 * .765 : .43, a = k * Math.PI / 8; h[k ? 'lineTo' : 'moveTo'](.5 + r * Math.cos(a), .5 + r * Math.sin(a)); }
  h.closePath(); s.holes.push(h);
  const g = new ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(-.5, -.5, -.5); g.deleteAttribute('uv');
  return g;
}

/** Instance matrices for a jali panel. x,y,z = bottom centre. mask(u,v) can cut an arch. */
export function jaliPanel(out, x, y, z, w, h, { ry = 0, cell = .62, depth = .12, mask } = {}) {
  const nx = Math.max(1, Math.round(w / cell)), ny = Math.max(1, Math.round(h / cell)), sx = w / nx, sy = h / ny;
  const base = new Matrix4().makeRotationY(ry).setPosition(x, y, z), q = new Quaternion(), s = new Vector3(sx, sy, depth), t = new Vector3();
  for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) {
    if (mask && !mask((k + .5) / nx, (j + .5) / ny)) continue;
    t.set(-w / 2 + (k + .5) * sx, (j + .5) * sy, 0);
    out.push(new Matrix4().compose(t, q, s).premultiply(base));
  }
}

/** Pointed (mehrab) arch opening. */
export function archPath(PathT, x, y, w, h, spring = .55) {
  const s = new PathT(), l = x - w / 2, r = x + w / 2, sp = y + h * spring;
  s.moveTo(l, y); s.lineTo(r, y); s.lineTo(r, sp);
  s.bezierCurveTo(r, sp + (y + h - sp) * .62, x + w * .2, y + h * .93, x, y + h);
  s.bezierCurveTo(x - w * .2, y + h * .93, l, sp + (y + h - sp) * .62, l, sp);
  s.closePath(); return s;
}
export function wallWithArches(w, h, arches) {
  const s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  for (const a of arches) s.holes.push(archPath(Path, a.x, a.y || .001, a.w, a.h, a.s));
  return s;
}
export const rng = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
export { Shape, Path, Matrix4, Vector3, Quaternion, Euler };
