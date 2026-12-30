/* Close-up pictures of the lifelike person, rendered by the page's own engine.  node tools/shots.mjs OUTDIR [list] */
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(process.env.NODE_MODULES + '/');
const chromium = (await import(require.resolve('@sparticuz/chromium'))).default;
const puppeteer = (await import(require.resolve('puppeteer-core'))).default;
const out = process.argv[2], want = (process.argv[3] || 'all').split(',');
fs.mkdirSync(out, {recursive: true});
const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args: [...chromium.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'], headless: true, protocolTimeout: 900000});
const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warn') errs.push('console ' + m.text()); });
await p.setViewport({width: 390, height: 780, deviceScaleFactor: 1, hasTouch: true, isMobile: true});
await p.goto('file://' + process.cwd() + '/dist/ancient-worlds-360.html');
await new Promise(r => setTimeout(r, 1500));
await p.evaluate(() => { location.hash = 'walk-egypt'; });
await p.waitForFunction(() => window.__viewer?.group?.children.some(o => o.userData.person), {timeout: 120000});
await p.evaluate(() => {
  const v = window.__viewer; v.stop();
  const h = v.group.children.find(o => o.userData.person?.spec.greet).userData.person;
  window.T = {
    v, h, t: 0,
    /* run him forward in time with the viewer standing at a spot relative to him or in the street */
    sim(sec, cam) { for (let i = 0; i < sec * 30; i++) { this.t += 1 / 30; h.update(1 / 30, cam ? {position: this.at(cam)} : null); } },
    /* a point given in metres ahead / to his left / up from the ground, or absolute [x,y,z] */
    at(c) {
      const V = h.root.position.constructor;
      if (Array.isArray(c)) return new V(...c);
      const s = Math.sin(h.heading), k = Math.cos(h.heading);
      return new V(h.root.position.x + s * c.f + k * (c.l || 0), c.y, h.root.position.z + k * c.f - s * (c.l || 0));
    },
    bone(n) { const V = h.root.position.constructor; h.root.updateMatrixWorld(true); return h.bones[n].getWorldPosition(new V()); },
    shoot(cam, target, fov, w, hh) {
      const R = v.renderer, C = v.camera;
      R.setPixelRatio(1); R.setSize(w, hh, false); C.aspect = w / hh; C.fov = fov; C.updateProjectionMatrix();
      C.position.copy(this.at(cam)); C.lookAt(target.isVector3 ? target : this.at(target)); v.skyMesh.position.copy(C.position);
      R.shadowMap.needsUpdate = true; R.render(v.scene, C);
      return R.domElement.toDataURL('image/jpeg', .9);
    },
    info() { return {state: h.name, x: +h.root.position.x.toFixed(2), z: +h.root.position.z.toFixed(2), heading: +h.heading.toFixed(2)}; },
  };
});
const shoot = async (name, js) => {
  if (!want.includes('all') && !want.includes(name)) return;
  const r = await p.evaluate(js);
  fs.writeFileSync(`${out}/${name}.jpg`, Buffer.from(r.url.split(',')[1], 'base64'));
  console.log(name, JSON.stringify(r.info));
};
const W = expr => `(() => { const T = window.T; ${expr} })()`;
/* standing, greeted, facing the camera */
await shoot('full', W(`T.h.root.position.set(-.85,0,19.5); T.h.heading=0; T.h.root.rotation.y=0; T.h.play('idle',{blend:0}); T.h.greeted=true; T.h.wait=0;
  T.sim(3, {f:2.6, y:1.6}); return {url: T.shoot({f:3.1, l:.35, y:1.35}, {f:0, y:.88}, 36, 760, 1300), info: T.info()};`));
await shoot('face', W(`const head=T.bone('Bip01_Head'); const y=head.y+.07; T.sim(.4, {f:1.0, y:1.65});
  const hd=T.bone('Bip01_Head'); return {url: T.shoot({f:.85, l:.16, y:hd.y+.09}, T.at({f:.06, y:hd.y+.055}), 26, 1000, 1100), info: T.info()};`));
await shoot('torso', W(`return {url: T.shoot({f:1.5, l:-.45, y:1.45}, {f:0, y:1.12}, 36, 900, 1100), info: T.info()};`));
await shoot('hands', W(`const hl=T.bone('Bip01_L_Hand'); return {url: T.shoot({f:.75, l:.55, y:hl.y+.18}, hl.clone().add({x:0,y:-.05,z:0}), 28, 900, 900), info: T.info()};`));
await shoot('feet', W(`return {url: T.shoot({f:1.2, l:.7, y:.55}, {f:0, y:.22}, 34, 900, 700), info: T.info()};`));
await shoot('back', W(`return {url: T.shoot({f:-2.6, l:.9, y:1.4}, {f:0, y:.9}, 36, 700, 1200), info: T.info()};`));
/* walking, seen from the side at four moments of the step */
await shoot('walk', W(`const h=T.h; h.root.position.set(-.85,0,19); h.heading=0; h.root.rotation.y=0; h.from=null; h.clip=null; h.play('walk',{blend:0}); h.role.path=[[-.85,0],[-.85,60]]; h.goal=1;
  const c=document.createElement('canvas'); c.width=1600; c.height=760; const g=c.getContext('2d');
  const imgs=[]; for (let i=0;i<4;i++){ T.sim(.3, null); imgs.push(T.shoot({f:.4, l:3.0, y:1.1}, {f:0, y:.9}, 36, 400, 760)); }
  window.__imgs=imgs; return {url: imgs[0], info: T.info()};`));
if (want.includes('all') || want.includes('walk')) {
  const url = await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 1600; c.height = 760; const g = c.getContext('2d');
    for (let i = 0; i < 4; i++) { const im = new Image(); im.src = window.__imgs[i]; await im.decode(); g.drawImage(im, i * 400, 0); } return c.toDataURL('image/jpeg', .9); });
  fs.writeFileSync(`${out}/walk.jpg`, Buffer.from(url.split(',')[1], 'base64'));
}

/* the whole behaviour, as a viewer at the start of the street would meet him; also measures sliding feet */
if (want.includes('all') || want.includes('flow')) {
  const res = await p.evaluate(async () => {
    const T = window.T, h = T.h, V = h.root.position.constructor;
    h.root.position.set(-.85, 0, 19.5); h.heading = 0; h.root.rotation.y = 0; h.from = null; h.clip = null; h.play('walk', {blend: 0});
    h.role.path = [[-.85, 12], [-.85, 27]]; h.goal = 1; h.greeted = false; h.cool = 0; h.after = null; h.atEnd = false; h.wait = 0;
    let cam = {position: new V(.3, 1.62, 30)};
    const log = [], slide = {}, frames = [], prev = {}; let t = 100, last = '';
    const grab = () => T.shoot([cam.position.x, 1.62, cam.position.z], [h.root.position.x, 1.05, h.root.position.z], 46, 390, 640);
    for (let i = 0; i < 30 * 46; i++) {
      const sec = i / 30; t += 1 / 30;
      if (sec > 26) cam = {position: new V(2.4, 1.62, 4)};                  // the viewer walks away
      else if (sec > 15) cam = {position: new V(1.9, 1.62, h.root.position.z - .9)}; // the viewer steps round to his side
      else if (sec > 2) cam = {position: new V(-.5, 1.62, 25.8)};
      h.update(1 / 30, cam);
      if (h.name !== last) { log.push(sec.toFixed(1) + ' ' + h.name); last = h.name; }
      h.root.updateMatrixWorld(true);
      /* sliding: in every frame at least one foot should be standing still on the ground */
      let still = 9, jump = 0;
      for (const n of ['Bip01_L_Toe0', 'Bip01_R_Toe0', 'Bip01_L_Foot', 'Bip01_R_Foot', 'Bip01_Pelvis']) {
        const q = h.bones[n].getWorldPosition(new V());
        if (prev[n]) { const d = Math.hypot(q.x - prev[n].x, q.z - prev[n].z); if (n !== 'Bip01_Pelvis') still = Math.min(still, d); else jump = d; }
        prev[n] = q;
      }
      if (still < 9) { const s = slide[h.name] ||= {still: [], hips: 0}; s.still.push(still); s.hips = Math.max(s.hips, jump); }
      if ([70, 190, 250, 330, 372, 455, 490, 840, 900, 960].includes(i)) frames.push({url: grab(), label: sec.toFixed(1) + 's ' + h.name});
    }
    const c = document.createElement('canvas'); c.width = 1950; c.height = 1280; const g = c.getContext('2d');
    for (let k = 0; k < frames.length; k++) { const im = new Image(); im.src = frames[k].url; await im.decode(); g.drawImage(im, (k % 5) * 390, Math.floor(k / 5) * 640); g.fillStyle = '#000'; g.font = '18px sans-serif'; g.fillText(frames[k].label, (k % 5) * 390 + 8, Math.floor(k / 5) * 640 + 22); }
    for (const s of Object.values(slide)) { const v = s.still.sort((a, b) => a - b); s.median_mm = +(v[v.length >> 1] * 1000).toFixed(1); s.p95_mm = +(v[v.length * .95 | 0] * 1000).toFixed(1); s.hips = +(s.hips * 1000).toFixed(0); s.still = v.length; }
    return {url: c.toDataURL('image/jpeg', .88), log, slide};
  });
  fs.writeFileSync(`${out}/flow.jpg`, Buffer.from(res.url.split(',')[1], 'base64'));
  console.log(res.log.join(' | ')); console.log(JSON.stringify(res.slide));
}
console.log(errs.length ? errs.slice(0, 10).join('\n') : 'no errors');
await b.close();
