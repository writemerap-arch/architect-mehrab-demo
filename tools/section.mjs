// The climate section: drawn to scale from the same dimensions as the 3D house. 1 m = 25 units.
export function section() {
  const M = 25, gy = 452, X = m => +(330 + m * M).toFixed(1), Y = m => +(gy - m * M).toFixed(1), o = [];
  const rect = (x, y, w, h, c) => o.push(`<rect class="${c}" x="${X(x)}" y="${Y(y + h)}" width="${(w * M).toFixed(1)}" height="${(h * M).toFixed(1)}"/>`), line = (a, b, c, d, k) => o.push(`<line class="${k}" x1="${X(a)}" y1="${Y(b)}" x2="${X(c)}" y2="${Y(d)}"/>`);
  o.push(`<path class="earth" d="M0 ${gy}H${X(-9.2)}V${gy + 14}H${X(-2.4)}V${gy}H790V520H0Z"/>`); rect(-9.2, -.5, 6.8, .42, 'water');
  rect(-.6, 0, 13.4, .75, 'cut'); const F = [[0, 11.2], [1.35, 11.2], [-.9, 11.2], [.6, 9.4]], H = 3.4;
  F.forEach(([a, b], i) => { const y = .75 + i * H; rect(a - .9, y + H - .34, b - a + 1.4, .34, 'cut'); rect(b - .3, y, .24, H - .34, 'cut'); line(a + .55, y, a + .55, y + H - .34, 'glass'); for (let k = 0; k < 9; k++) rect(a - .38, y + .08 + k * .335, .16, .2, i === 2 ? 'fin' : 'jali'); });
  rect(8.3, .75, .16, 12.9, 'thin'); line(2.2, 14.35, 2.2, 16.9, 'thin2'); line(7, 14.35, 7, 16.9, 'thin2'); rect(1.7, 16.9, 5.8, .14, 'cut'); rect(7.6, 14.35, 1.5, 1.3, 'thin'); // shaft, pergola, tank
  const man = (x, y, h = 1.7) => { const s = h * M; o.push(`<g class="man" transform="translate(${X(x)} ${Y(y)})"><circle cx="0" cy="${(-s * .92).toFixed(1)}" r="${(s * .07).toFixed(1)}"/><path d="M${-s * .11} ${-s * .82}h${s * .22}l${s * .03} ${s * .52}h${-s * .06}v${s * .3}h${-s * .16}v${-s * .3}h${-s * .06}z"/></g>`); };
  man(3.2, .75); man(4.1, .75, 1.6); man(5, .75, 1.15); man(5.9, .75, 1.62); man(4.2, 4.15); man(3, 7.55, 1.6); man(5.2, 14.35); man(-11, 0); rect(2.7, .75, 3.7, .7, 'thin');
  const tree = (x, r) => { o.push(`<path class="tree" d="M${X(x)} ${gy}V${Y(r * 1.6)}"/><circle class="tree" cx="${X(x)}" cy="${Y(r * 2)}" r="${r * M}"/>`); }; tree(-12.4, 1.9); tree(15.6, 2.1);
  const D = Math.PI / 180, ray = (x, y, alt, len, k) => line(x - Math.cos(alt * D) * len, y + Math.sin(alt * D) * len, x, y, k); // sun comes from the front (left)
  for (const [i, x] of [[0, -.88], [1, .47], [2, -1.78], [3, -.28]]) ray(x, .75 + (i + 1) * H, 81, 2.3, 'summer'); ray(-1.0, 18.6, 81, .01, 'summer'); for (const [i, a] of F.map((f, i) => [i, f[0]])) { const y = .75 + i * H, x1 = a + 3.4, y0 = y + .03; ray(x1, y0, 34, 5.6, 'winter'); }
  o.push(`<path class="air" d="M${X(-3)} ${Y(5.7)}H${X(8.9)}V${Y(16.6)}"/><path class="air" d="M${X(-3)} ${Y(2.4)}H${X(8.9)}V${Y(5)}"/><path class="airh" d="M${X(8.9) - 6} ${Y(16.2)}l6 -10 6 10"/>`);
  o.push(`<path class="rain" d="M${X(9.55)} ${Y(14.3)}V${Y(-.55)}H${X(13.6)}V${Y(-1.1)}"/>`); rect(13, -2.5, 1.2, 1.5, 'well'); line(-3.6, .75, -1.2, .75, 'lvl'); line(-3.6, 0, -2.6, 0, 'lvl');
  const n = (x, y, t) => o.push(`<g class="key" transform="translate(${X(x)} ${Y(y)})"><circle r="13"/><text y="5">${t}</text></g>`); n(-3.7, 14.6, 1); n(14.9, -1.7, 2); n(4.55, 2.05, 3);
  o.push(`<text class="dim" x="${X(-3.6)}" y="${Y(.75) - 7}">+0.75</text>`, `<text class="dim" x="${X(-5.6)}" y="${Y(16.4)}">81° June</text>`, `<text class="dim" x="${X(-9.2)}" y="${Y(11.2)}">34° December</text>`);
  return `<svg viewBox="-20 -8 800 528" role="img" aria-label="Section through the house: slab edges block the high June sun, low winter sun reaches the rooms, breeze enters through the jali and rises up the stair, and roof water runs to a recharge well.">${o.join('')}</svg>`;
}
