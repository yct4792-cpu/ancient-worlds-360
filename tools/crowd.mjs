/* Pictures of every street and close-ups of each person in it.  node tools/crowd.mjs OUTDIR [street,...] */
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(process.env.NODE_MODULES + '/');
const chromium = (await import(require.resolve('@sparticuz/chromium'))).default;
const puppeteer = (await import(require.resolve('puppeteer-core'))).default;
const out = process.argv[2], ids = (process.argv[3] || 'egypt,meso,greece,rome,china,indus,maya,inca').split(',');
fs.mkdirSync(out, {recursive: true});
const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args: [...chromium.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'], headless: true, protocolTimeout: 900000});
const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warn') && !/TUNNEL|wikipedia/.test(m.text())) errs.push('console ' + m.text()); });
await p.setViewport({width: 390, height: 780, deviceScaleFactor: 1, hasTouch: true, isMobile: true});
await p.goto('file://' + process.cwd() + '/dist/ancient-worlds-360.html');
await new Promise(r => setTimeout(r, 1500));
for (const id of ids) {
  const t0 = Date.now();
  await p.evaluate(h => { location.hash = h; }, 'walk-' + id);
  await p.waitForFunction(id => window.__viewer?.def?.id === id && window.__viewer.group.userData.pending, {timeout: 60000}, id);
  const r = await p.evaluate(async () => {
    const v = window.__viewer; v.stop();
    await Promise.all(v.group.userData.pending);
    const people = v.group.children.map(o => o.userData.person).filter(Boolean);
    /* let them live for a few seconds */
    for (let i = 0; i < 150; i++) for (const u of v.updates) u(i / 30, 1 / 30, v.camera);
    const R = v.renderer, C = v.camera, V = C.position.constructor;
    const pic = (w, h, set) => { R.setPixelRatio(1); R.setSize(w, h, false); C.aspect = w / h; set(); C.updateProjectionMatrix(); v.skyMesh.position.copy(C.position); R.shadowMap.needsUpdate = true; R.info.autoReset = true; R.render(v.scene, C); return R.domElement; };
    const sheet = document.createElement('canvas'); const n = people.length, cols = 6; sheet.width = cols * 320; sheet.height = Math.ceil(n / cols) * 460;
    const g = sheet.getContext('2d');
    for (let i = 0; i < n; i++) {
      const P = people[i];
      for (let k = 0; k < 2; k++) for (const u of v.updates) u(5 + i, 1 / 30, {position: new V(P.root.position.x + Math.sin(P.heading) * 2.5, 1.6, P.root.position.z + Math.cos(P.heading) * 2.5), distanceTo: null});
    }
    for (let i = 0; i < n; i++) {
      const P = people[i], at = P.root.position, a = P.heading + .45;
      P.detail(2); P.root.visible = true;
      for (const q of people) if (q !== P) q.root.visible = Math.hypot(q.root.position.x - at.x, q.root.position.z - at.z) > .9;
      const cam = pic(320, 460, () => { C.fov = 38; C.position.set(at.x + Math.sin(a) * 3.2, at.y + 1.45, at.z + Math.cos(a) * 3.2); C.lookAt(at.x, at.y + .98, at.z); });
      g.drawImage(cam, (i % cols) * 320, Math.floor(i / cols) * 460);
      g.fillStyle = '#000'; g.font = '14px sans-serif';
      g.fillText(`${i} ${P.who.child || (P.who.female ? 'f' : 'm') + P.who.head} ${P.spec.dress || ''} ${P.spec.carry || ''} ${P.name}`, (i % cols) * 320 + 6, Math.floor(i / cols) * 460 + 16);
    }
    for (const q of people) q.root.visible = true;
    for (let i = 0; i < 3; i++) for (const u of v.updates) u(40 + i, 1 / 30, C);
    v.reset(); v.resize();
    R.setPixelRatio(1); R.setSize(390, 640, false); C.aspect = 390 / 640; C.fov = 70; C.updateProjectionMatrix();
    for (let i = 0; i < 4; i++) v.frame(1 / 30);
    const street = R.domElement.toDataURL('image/jpeg', .9);
    R.info.reset(); R.render(v.scene, C);
    return {sheet: sheet.toDataURL('image/jpeg', .86), street, n, calls: R.info.render.calls, tris: R.info.render.triangles};
  });
  fs.writeFileSync(`${out}/${id}-people.jpg`, Buffer.from(r.sheet.split(',')[1], 'base64'));
  fs.writeFileSync(`${out}/${id}-street.jpg`, Buffer.from(r.street.split(',')[1], 'base64'));
  console.log(id, 'people', r.n, 'calls', r.calls, 'triangles', r.tris, 'ms', Date.now() - t0);
}
console.log(errs.length ? [...new Set(errs)].slice(0, 10).join('\n') : 'no errors');
await b.close();
