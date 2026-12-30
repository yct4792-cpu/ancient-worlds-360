/* Phone-size walkthrough of the built page: screenshots, errors, overflow, walking, pop-ups. */
import {createRequire} from 'module';
const require = createRequire(process.env.NODE_MODULES + '/');
const chromium = (await import(require.resolve('@sparticuz/chromium'))).default;
const puppeteer = (await import(require.resolve('puppeteer-core'))).default;
const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args: [...chromium.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'], headless: true, protocolTimeout: 600000});
const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warn') errs.push('console ' + m.text()); });
await p.setViewport({width: 390, height: 780, deviceScaleFactor: 1, hasTouch: true, isMobile: true});
const url = 'file://' + process.cwd() + '/dist/ancient-worlds-360.html';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const go = async h => { await p.evaluate(h => { location.hash = h; }, h); await sleep(1800); };
const shot = n => p.screenshot({path: `build/t-${n}.png`});
const overflow = () => p.evaluate(() => { const v = document.querySelector('#view'); return v.scrollWidth - v.clientWidth; });
await p.goto(url); await sleep(3500); await shot('home'); console.log('home overflow', await overflow());
await go('walk-egypt'); await sleep(1500); await shot('walk');
const pos0 = await p.evaluate(() => document.querySelector('.marker') ? document.querySelectorAll('.marker').length : 0); console.log('markers', pos0);
const up = await p.$('#wPad [data-move="1"]'); const bb = await up.boundingBox();
await p.mouse.move(bb.x + 20, bb.y + 20); await p.mouse.down(); await sleep(2500); await p.mouse.up(); await sleep(400); await shot('walked');
await p.click('#wInfo [data-spot="3"]'); await sleep(3000); await shot('spot');
await p.click('#wTour'); await sleep(2500); await shot('tour');
await p.click('#wBird'); await sleep(1500); await shot('bird');
await p.click('#wNext'); await sleep(2500); await shot('next');
for (const id of ['greece', 'rome', 'china', 'indus', 'maya', 'inca']) { await go('walk-' + id); const n = await p.evaluate(() => [document.querySelectorAll('.marker').length, document.querySelectorAll('[data-spot]').length]); console.log(id, n.join('/')); if (id === 'china') await shot('china'); }
await p.click('#wClose'); await sleep(1500); await shot('closed');
for (const [h, n] of [['civs', 'civs'], ['civ-egypt', 'civ'], ['time', 'time'], ['compare', 'compare'], ['compare-numbers', 'num'], ['streets', 'streets']]) { await go(h); await shot(n); console.log(h, 'overflow', await overflow()); }
for (const id of ['egypt', 'meso', 'greece', 'rome', 'china', 'indus', 'maya', 'inca']) { await go('civ-' + id); const o = await overflow(); if (o) console.log(id, 'overflow', o); }
await go('civ-rome'); await p.click('[data-wiki]'); await sleep(800); await shot('wiki'); await p.click('#pClose');
await p.click('[data-lang="en"]'); await sleep(500); await shot('en'); await p.click('#btnTheme'); await sleep(300); await shot('dark'); await p.click('#btnTheme'); await p.click('[data-lang="bi"]');
console.log(errs.length ? errs.slice(0, 20).join('\n') : 'no errors');
await b.close();
