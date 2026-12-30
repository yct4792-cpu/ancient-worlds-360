/* A look at every statue and carving.  node tools/statues.mjs OUTDIR */
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(process.env.NODE_MODULES + '/');
const chromium = (await import(require.resolve('@sparticuz/chromium'))).default;
const puppeteer = (await import(require.resolve('puppeteer-core'))).default;
const out = process.argv[2];
const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args: [...chromium.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'], headless: true, protocolTimeout: 900000});
const p = await b.newPage();
await p.setViewport({width: 390, height: 780, deviceScaleFactor: 1, hasTouch: true, isMobile: true});
await p.goto('file://' + process.cwd() + '/dist/ancient-worlds-360.html');
await new Promise(r => setTimeout(r, 1500));
const V = [['egypt', [9, 2.6, 0], null], ['greece', [-1.6, 1.7, 14], [-3.1, 1.4, 14]], ['greece', [-1.5, 3, -18], [-4.4, 3, -21]], ['greece', [-13, 24, -110], [-13, 23, -124]], ['rome', [-4, 3, -41], [-6.5, 3, -47]], ['maya', [2, 2, -24], null]];
let k = 0;
for (const [id, at, look] of V) {
  await p.evaluate(h => { location.hash = h; }, 'walk-' + id);
  await p.waitForFunction(id => window.__viewer?.def?.id === id && window.__viewer.group.userData.pending, {timeout: 60000}, id);
  const url = await p.evaluate(async (id, at, look) => {
    const v = window.__viewer; v.stop(); await Promise.all(v.group.userData.pending);
    const R = v.renderer, C = v.camera, T = v.camera.position.constructor;
    let target = look && new T(...look), pos = new T(...at);
    if (!target) {   /* find the nearest statue */
      let best; v.group.traverse(o => { if (o.name === 'person' && !o.userData.person) { const w = o.getWorldPosition(new T()); if (!best || w.distanceTo(pos) < best.distanceTo(pos)) best = w; } });
      target = best.clone().add(new T(0, 1.1, 0)); pos = id === 'egypt' ? best.clone().add(new T(-4.5, 1.7, 1.2)) : best.clone().add(new T(.8, 1.2, 3.4));
    }
    R.setPixelRatio(1); R.setSize(500, 640, false); C.aspect = 500 / 640; C.fov = 45; C.position.copy(pos); C.lookAt(target); C.updateProjectionMatrix(); v.skyMesh.position.copy(pos); R.shadowMap.needsUpdate = true; R.render(v.scene, C);
    return R.domElement.toDataURL('image/jpeg', .9);
  }, id, at, look);
  fs.writeFileSync(`${out}/statue${k++}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
}
await b.close();
