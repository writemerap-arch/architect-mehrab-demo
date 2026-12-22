// Trees as clouds of leaf cards, all in one instanced draw.
import { InstancedMesh, PlaneGeometry, CylinderGeometry, InstancedBufferAttribute, Object3D, Matrix4, Color, Vector3 } from 'three';
import { leafMat, solid } from './materials.js';
import { P, rng, Geo } from './kit.js';

const KIND = {
  neem:   { n: 165, card: 1.42, blobs: [[0, 4.3, 0, 1.7, 1.25], [1.1, 3.8, .5, 1.2, .9], [-1.05, 3.9, -.4, 1.25, .95], [.1, 3.7, -1.1, 1.1, .85], [-.2, 5.3, .2, 1.05, .8]], trunk: 3.6, r: .15, c: ['#66803c', '#8c9c4a'] },
  ashok:  { n: 120, card: .84, blobs: [[0, 1.6, 0, .64, 1.25], [0, 3.0, 0, .58, 1.3], [0, 4.4, 0, .44, 1.2], [0, 5.5, 0, .27, .95]], trunk: 1.2, r: .1, c: ['#557239', '#728a45'] },
  shrub:  { n: 32, card: .68, blobs: [[0, .42, 0, .5, .38]], trunk: 0, r: .05, c: ['#6b8646', '#96a455'] },
};

export class Plants {
  constructor(list) {
    this.list = list; const N = list.reduce((a, t) => a + KIND[t.k].n, 0);
    const g = new PlaneGeometry(1, 1), nor = new Float32Array(N * 3), tone = new Float32Array(N), m = this.leaves = new InstancedMesh(g, leafMat(), N);
    this.local = []; const o = new Object3D(), c = new Color(); let i = 0;
    list.forEach((t, ti) => {
      const K = KIND[t.k], r = rng(97 + ti * 31), vol = K.blobs.map(b => b[3] * b[3] * b[4]), V = vol.reduce((a, b) => a + b, 0), c0 = new Color(K.c[0]), c1 = new Color(K.c[1]), hue = r();
      for (let j = 0; j < K.n; j++) {
        let q = r() * V, b = 0; while (q > vol[b] && b < vol.length - 1) q -= vol[b++];
        const B = K.blobs[b], u = r() * 6.283, y = r() * 2 - 1, s = Math.sqrt(1 - y * y), d = .62 + .42 * Math.pow(r(), .6), n = new Vector3(Math.cos(u) * s, y, Math.sin(u) * s);
        o.position.set(B[0] + n.x * B[3] * d, B[1] + n.y * B[4] * d, B[2] + n.z * B[3] * d); o.rotation.set(r() * 6.28, r() * 6.28, r() * 6.28); o.scale.setScalar(K.card * (.7 + r() * .6)); o.updateMatrix(); this.local.push([ti, o.matrix.clone()]);
        n.set(o.position.x, (o.position.y - K.blobs[0][1]) * .8 + .5, o.position.z).normalize().lerp(new Vector3(0, 1, 0), .22).normalize(); nor.set([n.x, n.y, n.z], i * 3); tone[i] = .35 + .65 * d * (.55 + .45 * (y * .5 + .5)); m.setColorAt(i, c.copy(c0).lerp(c1, clamp01(hue * .7 + r() * .5))); i++;
      }
    });
    g.setAttribute('aN', new InstancedBufferAttribute(nor, 3)); g.setAttribute('aT', new InstancedBufferAttribute(tone, 1)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = 12;
    const tr = list.filter(t => KIND[t.k].trunk), G = new Geo(); G.add(new CylinderGeometry(.55, 1, 1, 7).translate(0, .5, 0), new Matrix4(), { c: '#6b5643', p: P.TIMBER });
    this.trunks = new InstancedMesh(G.build(), solid(), Math.max(1, tr.length)); this.trunks.castShadow = true; this.trunks.frustumCulled = false; this.tr = tr; this.place();
  }
  place() {
    const T = this.list.map(t => new Matrix4().makeRotationY(t.r || 0).scale(new Vector3(t.s || 1, t.s || 1, t.s || 1)).setPosition(t.x, t.y || 0, t.z)), m = new Matrix4();
    this.local.forEach(([ti, l], i) => this.leaves.setMatrixAt(i, this.list[ti].hide ? m.makeScale(0, 0, 0) : m.multiplyMatrices(T[ti], l))); this.leaves.instanceMatrix.needsUpdate = true;
    this.tr.forEach((t, i) => { const K = KIND[t.k], s = t.hide ? 0 : (t.s || 1); m.makeScale(K.r * s, K.trunk * s, K.r * s).setPosition(t.x, t.y || 0, t.z); this.trunks.setMatrixAt(i, m); }); this.trunks.instanceMatrix.needsUpdate = true;
  }
  addTo(s) { s.add(this.leaves, this.trunks); return this; }
}
const clamp01 = x => Math.min(1, Math.max(0, x));
