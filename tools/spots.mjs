import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(process.env.NODE_MODULES + '/');
const chromium = (await import(require.resolve('@sparticuz/chromium'))).default;
const puppeteer = (await import(require.resolve('puppeteer-core'))).default;
const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args: [...chromium.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], headless: true, protocolTimeout: 600000});
const p = await b.newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await p.setContent('<body></body>'); await p.addScriptTag({content: fs.readFileSync('build/thumbs.js', 'utf8')});
for (const id of process.argv.slice(2)) {
  const n = await p.evaluate(i => window.spotCount(i), id);
  for (let k = 0; k < n; k++) { const u = await p.evaluate((i, k) => window.spot(i, k, 260, 300), id, k); fs.writeFileSync(`build/sp-${id}-${k}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
}
await b.close();
