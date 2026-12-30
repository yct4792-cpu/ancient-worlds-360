/* What each street costs to draw at its opening view and part-way down it.  node tools/perf.mjs */
import {createRequire} from 'module';
const require = createRequire(process.env.NODE_MODULES + '/');
const chromium = (await import(require.resolve('@sparticuz/chromium'))).default;
const puppeteer = (await import(require.resolve('puppeteer-core'))).default;
const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args: [...chromium.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'], headless: true, protocolTimeout: 900000});
const p = await b.newPage();
await p.setViewport({width: 390, height: 780, deviceScaleFactor: 1, hasTouch: true, isMobile: true});
await p.goto('file://' + process.cwd() + '/dist/ancient-worlds-360.html');
await new Promise(r => setTimeout(r, 1500));
for (const id of ['egypt', 'meso', 'greece', 'rome', 'china', 'indus', 'maya', 'inca']) {
  await p.evaluate(h => { location.hash = h; }, 'walk-' + id);
  await p.waitForFunction(id => window.__viewer?.def?.id === id && window.__viewer.group.userData.pending, {timeout: 60000}, id);
  const r = await p.evaluate(async () => {
    const v = window.__viewer; v.stop(); await Promise.all(v.group.userData.pending);
    const R = v.renderer;
    const measure = shadows => { for (let i = 0; i < 4; i++) v.frame(1 / 30); R.shadowMap.needsUpdate = shadows; R.info.reset(); R.render(v.scene, v.camera); return [R.info.render.calls, R.info.render.triangles]; };
    const open = measure(false), withShadow = measure(true);
    const people = v.group.children.filter(o => o.userData.person);
    people.forEach(o => { o.userData.keep = o.parent; }); people.forEach(o => v.group.remove(o));
    R.info.reset(); R.render(v.scene, v.camera); const bare = [R.info.render.calls, R.info.render.triangles];
    people.forEach(o => v.group.add(o));
    /* how long the movement of everyone takes each frame, without drawing */
    const t0 = performance.now(); for (let i = 0; i < 60; i++) for (const u of v.updates) u(100 + i / 30, 1 / 30, v.camera); const ms = (performance.now() - t0) / 60;
    return {open, withShadow, bare, ms: +ms.toFixed(1), people: people.length};
  });
  console.log(id, 'people', r.people, 'calls/tris', r.open.join('/'), 'shadow frame', r.withShadow.join('/'), 'scenery alone', r.bare.join('/'), 'moving ms', r.ms);
}
await b.close();
