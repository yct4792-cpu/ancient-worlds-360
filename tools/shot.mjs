/* node shot.mjs <bundle.js> <outdir> <spec.json>  — renders pictures of scenes in headless Chromium */
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(process.env.NODE_MODULES + '/');
const chromium = (await import(require.resolve('@sparticuz/chromium'))).default;
const puppeteer = (await import(require.resolve('puppeteer-core'))).default;
const [bundle, out, spec] = process.argv.slice(2);
const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args: [...chromium.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'], headless: true, protocolTimeout: 600000});
const p = await b.newPage();
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('console', m.text()));
/* a real file beside dist/people, so the people's data files can be loaded */
fs.mkdirSync('dist', {recursive: true});
fs.writeFileSync('dist/_shot.html', '<meta charset="utf-8"><body><script>' + fs.readFileSync(bundle, 'utf8').replace(/<\/script/g, '<\\/script') + '</script>');
await p.goto('file://' + process.cwd() + '/dist/_shot.html');
for (const s of JSON.parse(spec)) {
  const t = Date.now();
  const url = await p.evaluate((i, w, h, o) => window.shot(i, w, h, o), s.id, s.w || 900, s.h || 640, s.o || {});
  fs.writeFileSync(`${out}/${s.name || s.id}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
  console.log('shot', s.name || s.id, Date.now() - t, 'ms');
}
fs.rmSync('dist/_shot.html');
await b.close();
