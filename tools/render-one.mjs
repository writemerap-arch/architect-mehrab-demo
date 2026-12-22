// node tools/render-one.mjs out.png '{"id":"masjid","w":1280,"h":960,"samples":64}'
import { createRequire } from 'node:module'; import { writeFileSync, existsSync, mkdirSync } from 'node:fs'; import { build } from 'esbuild'; import { resolve } from 'node:path';
const { chromium } = createRequire(process.env.PW || process.execPath.replace(/bin\/node$/, 'lib/node_modules/'))('playwright');
const [out, cfg] = process.argv.slice(2); mkdirSync('.cache', { recursive: true }); const f = resolve(`.cache/stills-${process.pid}.js`); await build({ entryPoints: ['src/scene/stills.js'], bundle: true, outfile: f, logLevel: 'error' });
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.setDefaultTimeout(0); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log(m.text().slice(0, 600)); });
await p.setContent('<body></body>'); await p.addScriptTag({ path: f }); const r = await p.evaluate(c => renderStill(c), JSON.parse(cfg)); writeFileSync(out, Buffer.from(r.png, 'base64')); console.log(out, r.ms + 'ms'); await b.close();
