// Renderer. While something moves: one cheap frame. When it stops: the image is refined by averaging
// frames lit from many points of the sky and sun disc (soft shadows, real ambient occlusion, clean
// edges), then the GPU goes idle until the next change.
import { ShaderChunk, WebGLRenderer, WebGLRenderTarget, Scene, PerspectiveCamera, OrthographicCamera, DirectionalLight, HemisphereLight, Mesh, SphereGeometry, PlaneGeometry, ShaderMaterial, HalfFloatType, FloatType, LinearFilter, NoToneMapping, PCFShadowMap, Color, Vector3, Vector4, Matrix4, Plane, NoBlending, CustomBlending, SrcAlphaFactor, OneMinusSrcAlphaFactor, LinearSRGBColorSpace } from 'three';
import { env, skyMat } from './materials.js';

// Three's PCF filter reads each shadow map 17 times per pixel. Softness here comes from averaging
// frames, so four reads with bilinear weights are enough.
{ const c = ShaderChunk.shadowmap_pars_fragment, a = c.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'), b = c.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
  if (a > 0 && b > a) ShaderChunk.shadowmap_pars_fragment = c.slice(0, a) + `#if defined( SHADOWMAP_TYPE_PCF )
    vec2 sUv = shadowCoord.xy * shadowMapSize - .5, sF = fract( sUv ), sT = 1. / shadowMapSize, sB = ( floor( sUv ) + .5 ) * sT; float sZ = shadowCoord.z;
    shadow = mix( mix( texture2DCompare( shadowMap, sB, sZ ), texture2DCompare( shadowMap, sB + vec2( sT.x, 0. ), sZ ), sF.x ), mix( texture2DCompare( shadowMap, sB + vec2( 0., sT.y ), sZ ), texture2DCompare( shadowMap, sB + sT, sZ ), sF.x ), sF.y );
  ` + c.slice(b); }

const RAD = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
export const FRONT_BEARING = 240;                      // the house faces west-south-west
const LAT = 32.57 * RAD, DEC = 15 * RAD, NOON = 12.02; // Gujrat, 1 May, Pakistan time

export function solar(hr) {
  const H = (hr - NOON) * 15 * RAD, s = Math.sin(LAT) * Math.sin(DEC) + Math.cos(LAT) * Math.cos(DEC) * Math.cos(H), alt = Math.asin(s);
  let az = Math.acos(clamp((Math.sin(DEC) - Math.sin(LAT) * s) / (Math.cos(LAT) * Math.cos(alt)), -1, 1)) / RAD; if (H > 0) az = 360 - az;
  const th = (az - FRONT_BEARING) * RAD, c = Math.cos(alt);
  return { alt: alt / RAD, az, dir: new Vector3(-Math.sin(th) * c, s, Math.cos(th) * c) };
}

// altitude, zenith, horizon, sun colour, sun strength, sky strength, interior lights, exposure
const KEYS = [
  [-20, '#050a18', '#101c38', '#9fb4e6', .22, .16, 1, 2.0],
  [-9, '#0c1d45', '#33507c', '#9fb4e6', .16, .30, 1, 1.85],
  [-4, '#184c8c', '#bf9a78', '#e8ab7c', .12, .62, 1, 1.6],
  [.5, '#2f64a2', '#fbb064', '#ff8a45', 1.7, .86, .84, 1.42],
  [6, '#437ab8', '#fdcf8e', '#ffa35c', 4.3, 1.0, .5, 1.3],
  [16, '#4579c0', '#f0dcbd', '#ffce98', 5.4, 1.12, .14, 1.2],
  [42, '#3a78c8', '#cfe0ec', '#fff0dc', 6.0, 1.2, .04, 1.12],
  [75, '#336fbe', '#c6dbea', '#fff6e8', 6.2, 1.2, .04, 1.08],
].map(k => ({ a: k[0], top: new Color(k[1]), hor: new Color(k[2]), sun: new Color(k[3]), i: k[4], s: k[5], g: k[6], e: k[7] }));

function key(alt) {
  if (alt <= KEYS[0].a) return KEYS[0]; for (let i = 0; i < KEYS.length - 1; i++) { const a = KEYS[i], b = KEYS[i + 1]; if (alt <= b.a) { const t = (alt - a.a) / (b.a - a.a); return { top: a.top.clone().lerp(b.top, t), hor: a.hor.clone().lerp(b.hor, t), sun: a.sun.clone().lerp(b.sun, t), i: lerp(a.i, b.i, t), s: lerp(a.s, b.s, t), g: lerp(a.g, b.g, t), e: lerp(a.e, b.e, t) }; } }
  return KEYS[KEYS.length - 1];
}
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

export class Engine {
  constructor(canvas, { shadow = 2048, sky = 1024, samples = 48, dpr = 2, moveDpr = 1.5, maxPx = 6.5e6, msaa = 4, preserve = false } = {}) {
    const r = this.r = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: preserve, stencil: false, depth: false });
    r.toneMapping = NoToneMapping; r.outputColorSpace = LinearSRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.shadowMap.autoUpdate = false; r.autoClear = true; r.info.autoReset = false;
    this.mirQ = shadow > 1024 ? .4 : .25; this.samples = samples; this.dpr = dpr; this.msaa = msaa; this.n = -1; this.scale = 1; this.maxPx = maxPx; this.moveDpr = moveDpr; this.exposure = 1; this.radius = 30;
    this.scene = new Scene(); this.cam = new PerspectiveCamera(32, 1, .5, 1600);
    this.view = { x: 0, y: 0, z: 30, tx: 0, ty: 3, tz: 0, sx: 0, sy: 0, fov: 32 };
    this.sun = new DirectionalLight(0xffffff, 3); this.dome = new DirectionalLight(0xffffff, 1); this.hemi = new HemisphereLight(0xffffff, 0x554433, 1);
    for (const [l, s] of [[this.sun, shadow], [this.dome, sky]]) { l.castShadow = true; l.shadow.mapSize.set(s, s); l.shadow.bias = -.0006; l.shadow.normalBias = .035; l.shadow.autoUpdate = false; this.scene.add(l, l.target); }
    this.sun.shadow.radius = 1.6; this.dome.shadow.radius = 6;
    this.scene.add(this.hemi);
    const dm = this.sky = new Mesh(new SphereGeometry(1, 32, 20), skyMat()); dm.frustumCulled = false; dm.renderOrder = 50; this.scene.add(dm);
    this.focus = new Vector3(0, 4, 0); this.water = null; this.hour = 18.1; this.bp = 0;

    const gl = r.getContext(), floatOK = gl.getExtension('EXT_color_buffer_float') && gl.getExtension('EXT_float_blend');
    const opt = { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: true, stencilBuffer: false };
    this.rt = new WebGLRenderTarget(4, 4, { ...opt, samples: msaa });
    this.one = new WebGLRenderTarget(4, 4, { ...opt });
    this.acc = new WebGLRenderTarget(4, 4, { ...opt, type: floatOK ? FloatType : HalfFloatType, depthBuffer: false, minFilter: floatOK && !gl.getExtension('OES_texture_float_linear') ? 1003 : LinearFilter, magFilter: floatOK && !gl.getExtension('OES_texture_float_linear') ? 1003 : LinearFilter });
    this.mir = new WebGLRenderTarget(4, 4, { ...opt, samples: 0 }); this.g1 = new WebGLRenderTarget(4, 4, { ...opt, depthBuffer: false }); this.g2 = new WebGLRenderTarget(4, 4, { ...opt, depthBuffer: false });
    this.ortho = new OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new Mesh(new PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.fs = new Scene(); this.fs.add(this.quad);
    const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
    this.mBlend = new ShaderMaterial({ uniforms: { t: { value: this.one.texture }, a: { value: 1 } }, vertexShader: vs, fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform float a;void main(){gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(40.)),a);}', depthTest: false, depthWrite: false, transparent: true, blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor });
    this.mGlow = new ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new Vector4() }, q: { value: 1 }, k: { value: 0 } }, vertexShader: vs, depthTest: false, depthWrite: false, blending: NoBlending,
      fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform vec4 d;uniform float q,k;vec3 s(vec2 o){return min(texture2D(t,min((v+o*d.xy)*q,vec2(q)-d.zw)).rgb,vec3(12.));}void main(){vec3 c=s(vec2(0))*.2;for(int i=0;i<8;i++){float a=float(i)*.7854;c+=s(vec2(cos(a),sin(a))*(i%2==0?1.:2.1))*.1;}gl_FragColor=vec4(max(c-vec3(k),0.),1.);}' });
    this.mOut = new ShaderMaterial({
      uniforms: { g1: { value: this.g1.texture }, g2: { value: this.g2.texture }, q: { value: 1 }, base: { value: this.rt.texture }, acc: { value: this.acc.texture }, k: { value: 0 }, ex: { value: 1 }, bloom: { value: .5 }, px: { value: new Vector4() }, bpk: { value: 0 } }, vertexShader: vs, depthTest: false, depthWrite: false, blending: NoBlending,
      fragmentShader: /* glsl */`varying vec2 v;uniform sampler2D base,acc,g1,g2;uniform float k,ex,bloom,bpk,q;uniform vec4 px;
        vec3 tone(vec3 x){ mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x=A*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081); return clamp(B*x,0.,1.); }
        void main(){ vec3 c=texture2D(base,min(v*q,vec2(q)-px.zw)).rgb; if(k>0.) c=mix(c,texture2D(acc,v).rgb,k);
          if(bloom>0.) c+=(texture2D(g1,v).rgb*.5+texture2D(g2,v).rgb*.7)*bloom;
          c=tone(c*ex); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.09); 
          vec2 q=v-.5; c*=1.-dot(q,q)*.34*(1.-bpk);
          c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
          float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); gl_FragColor=vec4(c+(d-.5)/255.,1.); }`,
    });
  }

  // Two resolutions: the finished picture (W x H, always the screen's own) and the moving one (MW x MH).
  size(w, h) { this.w = w; this.h = h; const d = Math.max(1, Math.min(this.dpr, Math.sqrt(this.maxPx / (w * h)))), md = Math.min(d, this.moveDpr); this.r.setPixelRatio(d); this.r.setSize(w, h, false); this.W = Math.round(w * d); this.H = Math.round(h * d);
    for (const t of [this.one, this.acc]) t.setSize(this.W, this.H); const W = this.MW = Math.round(w * md), H = this.MH = Math.round(h * md); this.rt.setSize(W, H); this.g1.setSize(Math.ceil(W / 8), Math.ceil(H / 8)); this.g2.setSize(Math.ceil(W / 24), Math.ceil(H / 24)); this.mir.setSize(Math.round(W * this.mirQ), Math.round(H * this.mirQ)); this.mOut.uniforms.px.value.set(W, H, 1 / W, 1 / H); this.touch(); }
  touch(shadows = false) { this.n = -1; if (shadows) this.stale = true; }

  light(hour, bp = 0) {
    this.hour = hour; this.bp = bp; const s = solar(hour), k = key(s.alt), moon = new Vector3(-.5, .74, .45).normalize();
    const mm = clamp((-s.alt + 1) / 5); this.solar = s; const d = s.dir.clone(); d.y = Math.max(d.y, .015); d.normalize(); this.sunDir = d.lerp(moon, mm).normalize();
    env.uTop.value.copy(k.top); env.uHor.value.copy(k.hor); env.uSun.value.copy(s.alt > -7 ? s.dir : moon); env.uSunC.value.copy(k.sun).multiplyScalar(s.alt > -7 ? clamp((s.alt + 7) / 7) * 1.1 : .12);
    env.uGlow.value = k.g; env.uDay.value = clamp((s.alt + 5) / 25); env.uStars.value = clamp((-s.alt - 5) / 8); env.uBpE.value = bp;
    env.uFog.value.copy(k.hor).lerp(k.top, .14);
    this.k = k; this.exposure = k.e; this.sun.color.copy(k.sun); this.domeC = k.top.clone().lerp(k.hor, .42); const m = Math.max(this.domeC.r, this.domeC.g, this.domeC.b); this.domeC.multiplyScalar(1 / m).lerp(new Color(1, .99, .95), .45);
    this.hemi.color.copy(this.domeC); this.hemi.groundColor.copy(k.sun).lerp(this.domeC, .5).multiply(new Color('#a88a68')); this.touch(true);
  }

  aim(l, dir) { l.target.position.copy(this.focus); l.position.copy(dir).multiplyScalar(this.radius * 3).add(this.focus); const c = l.shadow.camera, R = this.radius; c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = R * 6; c.updateProjectionMatrix(); l.shadow.needsUpdate = true; l.updateMatrixWorld(); l.target.updateMatrixWorld(); }

  camera(jx = 0, jy = 0) {
    const c = this.cam, v = this.view; c.fov = v.fov; c.aspect = this.w / this.h; c.position.set(v.x, v.y, v.z); c.lookAt(v.tx, v.ty, v.tz); c.updateProjectionMatrix();
    c.projectionMatrix.elements[8] -= v.sx * 2 + jx * 2 / this.W; c.projectionMatrix.elements[9] -= v.sy * 2 + jy * 2 / this.H; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld();
  }

  mirror() {
    const w = this.water; if (!w || !w.visible || this.bp > .98) return; const u = w.material.uniforms, y = w.getWorldPosition(new Vector3()).y, c = this.cam;
    // a proper (right-handed) camera below the water: reflect the basis, then negate its x axis
    const m = this.mc || (this.mc = new PerspectiveCamera()), a = c.matrixWorld.elements, M = m.matrixWorld.elements;
    m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false;
    for (let i = 0; i < 16; i++) M[i] = a[i]; for (const i of [1, 5, 9]) M[i] = -a[i]; M[13] = 2 * y - a[13]; M[0] = -M[0]; M[1] = -M[1]; M[2] = -M[2];
    m.matrixWorldInverse.copy(m.matrixWorld).invert(); m.projectionMatrix.copy(c.projectionMatrix); m.projectionMatrix.elements[8] *= -1; m.near = c.near; m.far = c.far;
    // oblique near plane at the water line
    const pl = new Plane(new Vector3(0, 1, 0), -y).applyMatrix4(m.matrixWorldInverse), cp = new Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), e = m.projectionMatrix.elements, q = new Vector4((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cp.multiplyScalar(2 / cp.dot(q)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w;
    u.uRM.value = (u.uRM.value || new Matrix4()).set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(m.matrixWorldInverse);
    w.visible = false; (this.mirHide || []).forEach(o => { o.visible = false; }); this.r.setRenderTarget(this.mir); this.r.render(this.scene, m); w.visible = true; (this.mirHide || []).forEach(o => { o.visible = true; }); u.tR.value = this.mir.texture; u.uHasR.value = 1;
  }

  pass(mat, target) { this.quad.material = mat; const ac = this.r.autoClear; this.r.autoClear = false; this.r.setRenderTarget(target); this.r.render(this.fs, this.ortho); this.r.autoClear = ac; }

  /** Does the next piece of GPU work. Returns false when the picture is finished. */
  frame() {
    const r = this.r, k = this.k, bpDim = 1 - .55 * this.bp;
    if (this.n >= this.samples) return false;
    r.info.reset();
    if (this.n === 0 && this.soft) { this.n = -1; this.full = true; }
    if (this.n < 0) {
      const q = this.full ? 1 : this.scale; this.soft = q < 1; this.full = false;
      this.camera();
      if (this.stale) { this.aim(this.sun, this.sunDir); this.aim(this.dome, new Vector3(.18, 1, .3).normalize()); r.shadowMap.needsUpdate = true; this.stale = false; }
      this.fresh = true; this.sun.intensity = k.i * bpDim; this.dome.color.copy(this.domeC); this.dome.intensity = k.s * 1.05; this.hemi.intensity = k.s * 1.75;
      this.mirror(); { const a = Math.round(this.MW * q), b = Math.round(this.MH * q); this.rt.viewport.set(0, 0, a, b); this.rt.scissor.set(0, 0, a, b); this.rt.scissorTest = q < 1; this.mOut.uniforms.q.value = q; } r.setRenderTarget(this.rt); r.render(this.scene, this.cam);
      this.n = 0; this.mOut.uniforms.k.value = 0;
      this.glow = env.uGlow.value > .2 && this.bp < .9; if (this.glow) { const g = this.mGlow.uniforms; g.t.value = this.rt.texture; g.q.value = q; g.k.value = .6; g.d.value.set(5 / this.MW, 5 / this.MH, 1 / this.MW, 1 / this.MH); this.pass(this.mGlow, this.g1); g.t.value = this.g1.texture; g.q.value = 1; g.k.value = 0; g.d.value.set(24 / this.MW, 24 / this.MH, 4 / this.MW, 4 / this.MH); this.pass(this.mGlow, this.g2); }
    } else {
      const i = ++this.n, a = halton(i, 2), b = halton(i, 3), c = halton(i, 5), d = halton(i, 7);
      this.camera(halton(i, 11) - .5, halton(i, 13) - .5);
      const up = Math.abs(this.sunDir.y) > .95 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0), t = new Vector3().crossVectors(this.sunDir, up).normalize(), q = new Vector3().crossVectors(this.sunDir, t), rr = Math.sqrt(a) * .011;
      this.aim(this.sun, this.sunDir.clone().addScaledVector(t, Math.cos(b * 6.283) * rr).addScaledVector(q, Math.sin(b * 6.283) * rr).normalize());
      const y = .04 + .96 * c, s = Math.sqrt(1 - y * y), dir = new Vector3(Math.cos(d * 6.283) * s, y, Math.sin(d * 6.283) * s); this.aim(this.dome, dir);
      // uniform hemisphere sampling: irradiance = mean(2 * L * cos), horizon brighter than zenith
      this.dome.color.copy(k.hor).lerp(k.top, Math.min(1, y * 1.15)); const lum = Math.max(.001, .3 * this.dome.color.r + .59 * this.dome.color.g + .11 * this.dome.color.b); { const q = this.dome.color; q.r = lerp(q.r, lum, .42); q.g = lerp(q.g, lum, .42); q.b = lerp(q.b, lum * .95, .42); q.multiplyScalar(lerp(.62, .36, y) / Math.pow(lum, .72)); }
      this.dome.intensity = k.s * 5.2; this.hemi.intensity = k.s * .46; this.sun.intensity = k.i * bpDim;
      r.shadowMap.needsUpdate = true; r.setRenderTarget(this.one); r.render(this.scene, this.cam);
      this.mBlend.uniforms.a.value = 1 / i; this.pass(this.mBlend, this.acc); this.stale = true;
      const m = Math.min(this.samples, 48); this.mOut.uniforms.k.value = clamp((i - m * .14) / (m * .4));
    }
    const o = this.mOut.uniforms; o.ex.value = lerp(this.exposure, 1.25, this.bp); o.bloom.value = this.glow ? env.uGlow.value * (1 - this.bp) : 0; o.bpk.value = this.bp; this.pass(this.mOut, null);
    return true;
  }
  project(v) { const c = this.cam; v.project(c); return [(v.x * .5 + .5) * this.w, (-v.y * .5 + .5) * this.h, v.z < 1]; }
}
