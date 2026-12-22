// Dev only: renders the concept stills with the site's own engine.
import { Engine } from './engine.js';
import { buildConcept } from './concepts.js';
import { env } from './materials.js';
import { createLive } from './live.js';
window.renderStill = async ({ id, w, h, samples = 64, state, over }) => {
  const c = document.createElement('canvas'); document.body.append(c); let e;
  if (state) { const L = createLive(c, { dpr: 1, samples, shadow: 2048, sky: 1024, preserve: true, msaa: 0 }); L.size(w, h); L.apply(state); e = L.engine; }
  else { e = new Engine(c, { dpr: 1, samples, shadow: 2048, sky: 1024, preserve: true, msaa: 0 }); const k = buildConcept(e.scene, id), v = { ty: k.view.y, ...k.view, ...over }; if (k.fog) env.uFogD.value = k.fog; e.water = k.water; e.radius = k.radius; e.focus.set(0, 5, 0); e.size(w, h); e.light(k.hour); k.lights(e.k.g); Object.assign(e.view, v); }
  const t = performance.now(); let n = 0; while (e.frame()) { if (++n % 4 === 0) await new Promise(r => setTimeout(r)); }
  const b = await new Promise(r => c.toBlob(r, 'image/png')), u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return { ms: Math.round(performance.now() - t), png: btoa(s) };
};
