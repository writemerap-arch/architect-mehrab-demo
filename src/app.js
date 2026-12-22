import { PROJECTS } from './projects.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), span = (x, a, b) => clamp((x - a) / (b - a));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches, root = document.documentElement;
const tall = () => innerWidth / innerHeight < 1;

/* ---------- camera and scene, by section ---------- */
const base = { az: 24, r: 37, h: 1.9, ty: 1.9, sx: .2, sy: -.22, fov: 36, look: 0, ex: 0, F: 4, hour: 18.15, bp: 0, clay: 0, sweep: 99, bpE: 0 };
const k = (o, p) => ({ d: { ...base, ...o }, m: { ...base, ...o, sx: 0, ...p } });
const K = {
  hero: k({}, { az: 22, r: 58, sy: .02 }), hero2: k({ az: 34, r: 36, h: 3.4, ty: 3.4, sy: -.16, hour: 18.4 }, { az: 32, r: 60, sy: .04 }),
  light: k({ az: -6, r: 17.5, h: 5.4, ty: 5.4, sx: .27, sy: -.02, fov: 40, hour: 12.6 }, { r: 26, sy: .17 }), light2: k({ az: 13, r: 15.5, h: 6.6, ty: 6.6, sx: .27, sy: 0, fov: 40, hour: 17.75 }, { r: 24, sy: .17 }),
  ana: k({ az: 30, r: 44, h: 15, ty: 8, sx: .17, sy: 0, hour: 16.4 }, { r: 74, h: 22, sy: .16 }), ana2: k({ az: 34, r: 66, h: 21, ty: 16.5, sx: .17, sy: 0, ex: 1, hour: 15.6 }, { r: 100, h: 30, sy: .15 }), ana3: k({ az: 47, r: 66, h: 19, ty: 16.5, sx: .17, sy: 0, ex: 1, hour: 15 }, { az: 42, r: 100, h: 28, sy: .15 }),
  plot: k({ az: 16, r: 52, h: 43, ty: 2.5, sx: .19, sy: -.045, look: 1, hour: 15.9 }, { r: 78, h: 62, sy: .165 }),
  p0: k({ az: 24, r: 42, h: 19, ty: 4.5, sx: .17, sy: 0, F: 0, bp: 1, bpE: 1, sweep: -2, hour: 15.5 }, { r: 72, h: 30, sy: .215 }),
  p1: k({ az: 30, r: 42, h: 13, ty: 6.5, sx: .17, sy: 0, clay: 1, bpE: 1, sweep: -2, hour: 15.8 }, { r: 74, h: 20, sy: .2 }),
  p2: k({ az: 38, r: 41, h: 11, ty: 7, sx: .17, sy: 0, bp: 1, bpE: 1, sweep: -2, hour: 16.4 }, { r: 74, h: 18, sy: .2 }),
  p3: k({ az: 26, r: 37, h: 5, ty: 5, sx: .17, sy: -.12, bp: 1, bpE: .0, sweep: 22, hour: 17.7 }, { r: 68, h: 8, sy: .14 }),
  end: k({ az: -7, r: 39, h: 1.8, ty: 1.8, sx: .035, sy: -.2, hour: 19.3 }, { r: 58, sy: .14 }), end2: k({ az: 6, r: 38, h: 2.4, ty: 2.4, sx: .035, sy: -.18, hour: 19.6 }, { r: 58, sy: .16 }),
};
const KEYS = Object.keys(base);
let segs = [], spots = [], vh = innerHeight, vw = innerWidth, visible = true;
const box = id => { const r = document.getElementById(id).getBoundingClientRect(); return [r.top + scrollY, r.height]; };
function layout() {
  vh = innerHeight; vw = innerWidth; const [l, lh] = box('light'), [a, ah] = box('anatomy'), [p, ph] = box('plot'), [q, qh] = box('process'), [c, ch] = box('contact'), [, hh] = box('hero');
  const Q = t => q + (qh - vh) * t, A = t => a + (ah - vh) * t;
  segs = [['hero', 'hero2', 0, hh], ['light', 'light2', l - vh * .1, l + lh - vh], ['light2', 'ana', a - vh, a], ['ana', 'ana2', A(.02), A(.55)], ['ana2', 'ana3', A(.55), A(1)], ['ana3', 'plot', p - vh, p - vh * .1], ['plot', 'plot', p, p + ph],
    ['p0', 'p0', q - vh, Q(.2)], ['p0', 'p1', Q(.2), Q(.44)], ['p1', 'p2', Q(.5), Q(.62)], ['p2', 'p3', Q(.72), Q(1)], ['end', 'end2', c - vh, c + ch - vh * .6]];
  spots = $$('main > section, footer').map(e => { const r = e.getBoundingClientRect(); return { id: e.id, t: r.top + scrollY, b: r.bottom + scrollY, live: e.classList.contains('live'), paper: e.classList.contains('paper') }; });
}
const T = {}, S = {}; let sunUser = null, dragAz = 0;
function target(y) {
  const m = tall() ? 'm' : 'd'; Object.assign(T, K.hero[m]);
  for (const [a, b, s, e] of segs) { if (y < s) break; const t = ease(span(y, s, e)), A = K[a][m], B = K[b][m]; for (const n of KEYS) T[n] = lerp(A[n], B[n], t); }
  const [q, qh] = [segs[7][2] + vh, segs[10][3] - segs[7][2]]; // the environment turns real once the cut line has climbed past the first floor
  if (y > segs[10][2] && y < segs[11][2]) { const t = span(y, segs[10][2], segs[10][3]); T.sweep = lerp(-1, 21, clamp(t * 1.08)); T.bpE = 1 - ease(span(t, .3, .72)); } void q; void qh;
  if (m === 'd') { const c = clamp((16 / 9) / (vw / vh), .7, 1.16); T.sx *= c; if (vw / vh > 16 / 9) T.fov = 2 * Math.atan(Math.tan(T.fov * Math.PI / 360) * (16 / 9) / (vw / vh)) * 180 / Math.PI, T.sy *= Math.min(1.15, (vw / vh) / (16 / 9)); }
  T.az += dragAz; if (sunUser !== null && T.bpE < .01) T.hour = sunUser;
}

/* ---------- plot tool ---------- */
const PLOTS = { 5: { bsx: .5, bsz: 1.12, F: 3, beds: 3, w: 7.6, d: 16.6, u: 'A young family' }, 10: { bsx: .707, bsz: 1.2, F: 3, beds: 4, w: 10.7, d: 23.6, u: 'Five to six people' }, 20: { bsx: 1, bsz: 1, F: 4, beds: 5, w: 15.2, d: 33.3, u: 'A joint family' }, 40: { bsx: 1.3, bsz: 1.3, F: 4, beds: 6, w: 21.5, d: 47.1, u: 'A family compound' } };
const Pt = {}, Pl = {}; const chips = $$('#chips button');
function setPlot(n) {
  const p = PLOTS[n], f = x => Math.round(x).toLocaleString('en-US'); for (const q of ['w', 'd', 'bsx', 'bsz', 'F']) Pt[q] = p[q];
  chips.forEach(c => { const on = +c.dataset.p === +n; c.setAttribute('aria-checked', on); c.tabIndex = on ? 0 : -1; });
  $('#stArea').innerHTML = `${f(n * 25.2929)}<small>m²</small> <small>${f(n * 272.25)} ft²</small>`; $('#stDim').innerHTML = `${p.w} × ${p.d}<small>m</small>`; $('#stF').textContent = p.F; $('#stB').textContent = p.beds;
  $('#stO').innerHTML = `${Math.round((1 - 11.5 * p.bsx * 9 * p.bsz / (p.w * p.d)) * 100)}<small>%</small>`; $('#stU').innerHTML = `<span class="txt">${p.u}</span>`; wake();
}
$('#chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPlot(b.dataset.p); });
$('#chips').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = chips.findIndex(c => c.tabIndex === 0), n = chips[(i + d + 4) % 4]; setPlot(n.dataset.p); n.focus(); });

/* ---------- sun ---------- */
const range = $('#sunRange'), out = $('#sunTime'), read = $('#sunRead'), auto = $('#sunAuto'), CARD = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'N'];
const clock = h => { const H = Math.floor(h + 1e-4), m = Math.floor((h - H) * 60 + .01); return `${(H + 11) % 12 + 1}:${String(m).padStart(2, '0')} ${H >= 12 ? 'PM' : 'AM'}`; };
range.addEventListener('input', () => { sunUser = range.value / 100; auto.hidden = false; wake(); }); auto.addEventListener('click', () => { sunUser = null; auto.hidden = true; wake(); });
let shownHour = -1; function sunUI(h) { if (Math.abs(h - shownHour) < .004) return; shownHour = h; out.textContent = clock(h); range.setAttribute('aria-valuetext', clock(h)); if (sunUser === null) range.value = Math.round(h * 100); if (L) { const s = L.solar(h); read.innerHTML = s.alt > 0 ? `${Math.round(s.alt)}° high<br>from ${Math.round(s.az)}° ${CARD[Math.round(s.az / 45)]}` : 'Sun has set<br>Lights on'; } }

/* ---------- floating labels ---------- */
const TAGS = [['top', 2.8, 1, 1.8, 'Barsati and terrace', 'Charpai nights, screened water tank.'], [3, 4.1, 1.6, 3.6, 'Parents’ suite', 'The quiet top of the house.'], [2, 4.9, 1.6, 4, 'Bedrooms', 'Cross-ventilated behind timber fins.'], [1, 5.6, 1.6, 4.3, 'Family lounge', 'Jali light, open to the terrace.'], [0, 6.1, 1.6, 4.5, 'Baithak and dining', 'Opens to the front lawn and pool.'], ['house', 7.1, .4, 6.6, 'Raised plinth', '0.75 m above the road.']];
const layer = $('#labels'), tags = TAGS.map(t => { const e = document.createElement('div'); e.className = 'tag'; e.innerHTML = `<b>${t[4]}</b><span>${t[5]}</span>`; layer.append(e); return e; }), dims = [0, 1].map(() => { const e = document.createElement('div'); e.className = 'tag dim'; e.innerHTML = '<b></b>'; layer.append(e); return e; });
let tagsOn = false; function labels() {
  const a = ease(span(S.ex, .55, .95)), d = visible ? ease(span(S.look, .6, 1)) : 0; if (a < .01 && d < .01) { if (tagsOn) { tagsOn = false; [...tags, ...dims].forEach(e => { e.style.opacity = 0; }); } return; } tagsOn = true;
  TAGS.forEach((t, i) => { const [x, y, ok] = L.point(t[0], t[1], t[2], t[3]), hide = typeof t[0] === 'number' && Pl.F < t[0] + .9; tags[i].style.opacity = ok && !hide && visible ? a : 0; tags[i].style.transform = `translate(${Math.min(x, vw - (vw < 760 ? 150 : 300)).toFixed(1)}px,${(y - 14).toFixed(1)}px)`; });
  const w = L.point('world', 0, .2, Pl.d / 2 + 1.4), q = L.point('world', Pl.w / 2 + .9, .2, 2); dims[0].firstChild.textContent = Pl.w.toFixed(1) + ' m'; dims[1].firstChild.textContent = Pl.d.toFixed(1) + ' m'; [w, q].forEach((p, i) => { dims[i].style.opacity = tall() && p[1] > vh * .47 ? 0 : d; dims[i].style.transform = `translate(${(p[0] - (i ? 0 : 28)).toFixed(1)}px,${(p[1] - 12).toFixed(1)}px)`; });
}

/* ---------- loop: runs only while something changes ---------- */
let L = null, running = false, last = 0, changed = 0, mx = 0, my = 0, cx = 0, cy = 0, seen = false, slow = 16, frames = 0;
const steps = $$('#steps li'), top = $('#top'), navA = $$('#nav a'), ind = $('#nav .ind'); let lastY = scrollY, stepOn = 0, onA = null;
function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000), raw = now - last; last = now; const y = scrollY; ui(y); let busy = false;
  const was = visible; visible = spots.some(s => s.live && s.b > y + 2 && s.t < y + vh - 2) && !sheet.open;
  if (L && visible) {
    if (!dragging && dragAz) { dragAz *= Math.exp(-dt * 1.6); if (Math.abs(dragAz) < .02) dragAz = 0; } if (fine && !reduce) { cx += (mx - cx) * (1 - Math.exp(-dt * 4)); cy += (my - cy) * (1 - Math.exp(-dt * 4)); }
    target(y); const snap = !was || !seen || reduce, a = snap ? 1 : 1 - Math.exp(-dt * 7), b = reduce ? 1 : 1 - Math.exp(-dt * 5); let d = 0;
    for (const n of KEYS) { const e = T[n] - S[n]; S[n] = Math.abs(e) < .0004 * (1 + Math.abs(T[n])) || snap ? T[n] : S[n] + e * a; d += Math.abs(T[n] - S[n]); } for (const n in Pt) { const e = Pt[n] - (Pl[n] ?? Pt[n]); Pl[n] = Math.abs(e) < .002 ? Pt[n] : Pl[n] + e * b; d += Math.abs(Pt[n] - Pl[n]); }
    const px = Math.abs(cx) < .002 ? 0 : cx, s = { ...S, ...Pl, F: Math.min(S.F, Pl.F), az: S.az + px * 1.6 * (1 - S.look), h: S.h * (1 - .0) - cy * .25 * (1 - S.look) }; if (S.look > .01) { const z = lerp(1, clamp(Math.sqrt(Pl.w * Pl.d / 506), .74, 1.42), S.look); s.r *= z; s.h *= z; }
    seen = true; const moved = L.apply(s); if (moved) { changed = now; labels(); } sunUI(S.hour); const settled = now - changed > 130;
    if (moved || L.engine.n < 0 || settled) busy = L.frame() || busy; if (moved || d > 0 || !settled || dragAz) busy = true; if (fine && !reduce && Math.abs(mx - cx) + Math.abs(my - cy) > .004) busy = true;
    // keep motion smooth on any device: trade internal resolution while moving, never at rest
    if (moved && raw < 250) { slow = slow * .8 + raw * .2; if (++frames > 6) { const q = L.engine.scale; if (slow > 21 && q > .5) { L.engine.scale = Math.max(.5, q * .88); frames = 0; } else if (slow < 12 && q < 1) { L.engine.scale = Math.min(1, q * 1.08); frames = 0; } else if (slow > 34 && L.engine.dpr > .9) { L.engine.setDpr(Math.max(.85, L.engine.dpr * .85)); frames = -10; busy = true; } } }
    if (!moved && L.engine.n === 5 && raw > 70) L.engine.samples = 14;
  } else if (was && !visible) tags.concat(dims).forEach(e => { e.style.opacity = 0; });
  if (busy) requestAnimationFrame(tick); else running = false;
}
function ui(y) {
  const s = spots.find(q => q.b > y + 36) || spots[0], cur = spots.filter(q => q.t <= y + vh * .45).pop(); top.classList.toggle('paper', !!s && s.paper); top.classList.toggle('solid', y > vh * .7);
  if (!menuOpen) { if (y > lastY + 5 && y > vh * .8) top.classList.add('away'); else if (y < lastY - 5 || y < 80) top.classList.remove('away'); } lastY = y;
  const a = navA.find(n => cur && n.hash === '#' + cur.id) || null; if (a !== onA) { navA.forEach(n => n.classList.toggle('on', n === a)); onA = a; if (!hovering) mark(a); }
  if (segs.length) { const q = span(y, segs[7][2] + vh, segs[10][3]), i = q < .24 ? 0 : q < .5 ? 1 : q < .74 ? 2 : 3; if (i !== stepOn) { stepOn = i; steps.forEach((e, j) => e.classList.toggle('on', j === i)); } }
}
addEventListener('scroll', wake, { passive: true });

/* ---------- pointer ---------- */
let dragging = false, x0 = 0;
if (fine) { addEventListener('pointermove', e => { mx = e.clientX / vw * 2 - 1; my = e.clientY / vh * 2 - 1; if (dragging) { dragAz = clamp(dragAz - (e.clientX - x0) * .12, -38, 38); x0 = e.clientX; } if (visible) wake(); }, { passive: true });
  $('#main').addEventListener('pointerdown', e => { if (e.button || !e.target.closest('.live') || e.target.closest('a,button,input,select,textarea,label,form,.panel,h1,p,dl')) return; dragging = true; x0 = e.clientX; root.style.cursor = 'grabbing'; e.preventDefault(); }); addEventListener('pointerup', () => { dragging = false; root.style.cursor = ''; wake(); }); }
const nav = $('#nav'); let hovering = false; function mark(a) { if (!a) { ind.style.opacity = 0; return; } ind.style.opacity = 1; ind.style.width = a.offsetWidth + 'px'; ind.style.transform = `translateX(${a.offsetLeft}px)`; }
navA.forEach(a => a.addEventListener('pointerenter', () => { hovering = true; mark(a); })); nav.addEventListener('pointerleave', () => { hovering = false; mark(onA); });
function roll(b) { const t = b.textContent.trim(); b.textContent = ''; const s = document.createElement('span'); s.className = 'sr'; s.textContent = t; const r = document.createElement('span'); r.className = 'roll'; r.setAttribute('aria-hidden', 'true'); [...t].forEach((c, i) => { const e = document.createElement('i'); e.textContent = e.dataset.c = c === ' ' ? '\u00a0' : c; e.style.setProperty('--i', i); r.append(e); }); b.append(s, r); } $$('.btn').forEach(roll);

/* ---------- menu ---------- */
const burger = $('#burger'), menu = $('#menu'); let menuOpen = false; function setMenu(v) { menuOpen = v; menu.classList.toggle('open', v); menu.inert = !v; burger.setAttribute('aria-expanded', v); burger.setAttribute('aria-label', v ? 'Close menu' : 'Open menu'); document.body.style.overflow = v ? 'hidden' : ''; top.classList.toggle('paper', false); if (!v) ui(scrollY); }
burger.addEventListener('click', () => setMenu(!menuOpen)); $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false))); addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) { setMenu(false); burger.focus(); } });

/* ---------- project sheet ---------- */
const sheet = $('#sheet'); let at = 0; function fill(i) { at = (i + PROJECTS.length) % PROJECTS.length; const p = PROJECTS[at], im = $('#sImg'); im.width = p.w; im.height = p.h; im.src = `assets/work/${p.k}-${p.w}.webp`; im.alt = p.alt; $('#sTitle').textContent = p.n; $('#sOv').textContent = p.ov; $('#sMeta').innerHTML = [['Type', p.t], ['Place', p.a], ['Scale', p.s], ['Scope', p.by], ['Status', 'Concept, illustrative']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); sheet.scrollTop = 0; }
$('#grid').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { fill(+b.dataset.i); sheet.showModal(); document.body.style.overflow = 'hidden'; } }); $('#sPrev').addEventListener('click', () => fill(at - 1)); $('#sNext').addEventListener('click', () => fill(at + 1)); $('#sClose').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); }); sheet.addEventListener('close', () => { document.body.style.overflow = ''; wake(); }); sheet.addEventListener('keydown', e => { if (e.key === 'ArrowRight') fill(at + 1); if (e.key === 'ArrowLeft') fill(at - 1); });
$('#sCta').addEventListener('click', () => { const p = PROJECTS[at]; $('#fNeed').value = p.need; $('#fMsg').value = `I liked ${p.n} and would like to talk about something similar.`; sheet.close(); });
$$('[data-need]').forEach(a => a.addEventListener('click', () => { $('#fNeed').value = a.dataset.need; }));
const cmp = $('#cmp'); $('input', cmp).addEventListener('input', e => cmp.style.setProperty('--x', e.target.value + '%'));

/* ---------- form ---------- */
const toast = $('#toast'); let tt; const say = t => { toast.textContent = t; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2400); };
const form = $('#form'), N = $('#fName'), H = $('#fPhone'), send = $('#fSubmit'), err = (i, m) => { $('#' + i.getAttribute('aria-describedby')).textContent = m; i.setAttribute('aria-invalid', !!m); return !m; }, vN = () => err(N, N.value.trim().length < 2 ? 'Please enter your name.' : ''), vH = () => err(H, /^\+?\d{10,15}$/.test(H.value.replace(/[\s().-]/g, '')) ? '' : 'Enter a phone number, for example 0300 1234567.');
for (const [i, v] of [[N, vN], [H, vH]]) { i.addEventListener('blur', () => i.value && v()); i.addEventListener('input', () => i.getAttribute('aria-invalid') === 'true' && v()); }
form.addEventListener('submit', e => { e.preventDefault(); const a = vN(), b = vH(); if (!a || !b) { (a ? H : N).focus(); return; } send.setAttribute('aria-busy', 'true'); setTimeout(() => { send.removeAttribute('aria-busy'); $('#doneName').textContent = N.value.trim().split(/\s+/)[0]; const ar = $('#fArea').value.trim(); $('#doneTxt').textContent = `We would call ${H.value.trim()} about your plot${ar ? ' in ' + ar : ''} within 24 hours on a working day${$('#fAbroad').checked ? ', and set up a video call to suit your time zone' : ''}.`; form.hidden = true; $('#done').hidden = false; }, 500); });
$('#again').addEventListener('click', () => { form.reset(); err(N, ''); err(H, ''); $('#done').hidden = true; form.hidden = false; N.focus(); });
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => { const el = $(b.dataset.copy), t = el.textContent.trim(); try { await navigator.clipboard.writeText(t); say('Copied ' + t); } catch { getSelection().selectAllChildren(el); say('Selected. Press Ctrl+C to copy.'); } }));

/* ---------- start ---------- */
setPlot(20); layout(); ui(scrollY); sunUI(base.hour); Object.assign(S, K.hero.d);
let rt; const resized = () => { layout(); if (L) { L.size(vw, $('#gl').clientHeight); L.engine.touch(true); } seen = false; wake(); }; let pw = innerWidth; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth === pw && !fine) { layout(); wake(); return; } pw = innerWidth; resized(); }, 120); }); document.fonts?.ready.then(layout); addEventListener('load', layout); new ResizeObserver(() => { layout(); }).observe($('#main'));
async function boot() {
  if (navigator.connection?.saveData) return; const phone = Math.min(innerWidth, innerHeight) < 760, weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3;
  try {
    const { createLive } = await import('./scene/live.js'), cv = $('#gl'); L = createLive(cv, { phone: phone || weak, dpr: Math.min(devicePixelRatio || 1, phone ? 1.6 : weak ? 1.1 : 1.5), samples: phone || weak ? 24 : 40 }); L.engine.scale = phone || weak ? .7 : .85; L.size(vw, cv.clientHeight);
    target(scrollY); Object.assign(S, T); Object.assign(Pl, Pt); L.apply({ ...S, ...Pl }); await L.engine.r.compileAsync?.(L.engine.scene, L.engine.cam); shownHour = -1; seen = true; wake(); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('gl-on')));
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.remove('gl-on'); L = null; });
  } catch (e) { console.warn('3D view unavailable, showing the still image.', e); L = null; }
}
const later = window.requestIdleCallback || (f => setTimeout(f, 200)); document.readyState === 'complete' ? later(boot) : addEventListener('load', () => later(boot));
