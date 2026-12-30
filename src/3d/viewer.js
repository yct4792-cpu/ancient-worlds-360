/* The walkable street viewer: walk, drag to look, hold to move, tap a marker, or rise to a bird's-eye view. */
import * as THREE from 'three';
import {Builder, sky, mat, V, TAU} from './kit.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export class Viewer {
  constructor() {
    this.renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false});
    const r = this.renderer;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    r.domElement.className = 'gl';
    this.camera = new THREE.PerspectiveCamera(66, 1, .1, 2000);
    this.camera.rotation.order = 'YXZ';
    this.keys = new Set(); this.move = {f: 0, s: 0, turn: 0};
    this.mode = 'walk'; this.tour = false; this.t = 0;
    this.bindInput();
    window.__viewer = this; // used by tools/shots.mjs
    this.ro = new ResizeObserver(() => this.resize());
  }

  load(def) {
    this.unload();
    const scene = this.scene = new THREE.Scene();
    const k = def.sky;
    this.skyMesh = sky(k.top, k.horizon, k.sun, k.sunColor); scene.add(this.skyMesh);
    scene.fog = new THREE.FogExp2(k.fog || k.horizon, k.fogDensity || .0022);
    scene.add(new THREE.HemisphereLight(k.hemiSky || '#dbeaff', k.hemiGround || '#9a7a52', k.hemi ?? 1.55));
    const sun = new THREE.DirectionalLight(k.sunColor || '#fff0d0', k.sunPower ?? 2.3);
    const sd = V(...k.sun).normalize(); sun.position.copy(sd).multiplyScalar(160);
    sun.castShadow = true;
    const big = Math.min(screen.width, screen.height) >= 700;
    sun.shadow.mapSize.set(big ? 4096 : 2048, big ? 4096 : 2048);
    const c = sun.shadow.camera, R = def.shadow || 70; c.left = -R; c.right = R; c.top = R; c.bottom = -R; c.near = 20; c.far = 320;
    sun.shadow.bias = -.0004; sun.shadow.normalBias = .12;
    const [tx, tz] = def.shadowAt || [0, -10]; sun.position.x += tx; sun.position.z += tz; sun.target.position.set(tx, 0, tz);
    scene.add(sun, sun.target);
    const group = this.group = new THREE.Group(); scene.add(group);
    const B = new Builder(), updates = [], S = {group, B, scene, updates};
    group.userData.civ = def.id; group.userData.ready = () => { this.renderer.shadowMap.needsUpdate = true; };
    def.build(S);
    B.finish(group);
    group.traverse(o => { if (o.isMesh && !o.material.transparent && o.parent !== group) o.castShadow = false; if (o.userData.update) updates.push(tt => o.userData.update(tt)); });
    this.def = def; this.updates = updates;
    this.walk = def.walk; this.spots = def.spots; this.blocks = def.blocks || [];
    this.reset();
    this.renderer.shadowMap.needsUpdate = true;
    this.buildMarkers();
  }
  reset() {
    const s = this.def.start;
    this.pos = {x: s.x, z: s.z}; this.yaw = s.yaw || 0; this.pitch = s.pitch ?? .02; this.fly = null; this.tourAt = 0; this.tourDir = 1;
    const b = this.def.bird;
    this.orbit = {yaw: b.yaw ?? .6, pitch: b.pitch ?? .62, dist: b.dist, target: V(...b.target)};
  }
  unload() {
    if (!this.scene) return;
    this.scene.traverse(o => { if (o.isMesh) { if (o.matrixAutoUpdate === false || o.material.isShaderMaterial) o.geometry.dispose(); if (o.userData.update || o.material.isShaderMaterial) o.material.dispose(); } if (o.isDirectionalLight && o.shadow.map) o.shadow.map.dispose(); });
    this.scene = null; this.markers?.remove(); this.markers = null;
  }

  mount(wrap, {markers = true, onSpot} = {}) {
    this.wrap = wrap; wrap.prepend(this.renderer.domElement); this.showMarkers = markers; this.onSpot = onSpot;
    this.ro.disconnect(); this.ro.observe(wrap); this.resize();
    if (this.markers) this.markers.remove(); if (this.scene) this.buildMarkers();
    this.start();
  }
  unmount() { this.stop(); this.ro.disconnect(); this.renderer.domElement.remove(); this.markers?.remove(); this.markers = null; this.wrap = null; }
  resize() {
    if (!this.wrap) return;
    const w = this.wrap.clientWidth, h = this.wrap.clientHeight; if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    /* keep a wide enough view on tall phone screens */
    this.camera.fov = clamp(2 * Math.atan(Math.tan(32 * Math.PI / 180) / Math.min(1, w / h * 1.05)) * 180 / Math.PI, 56, 84);
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }
  buildMarkers() {
    this.markers?.remove(); this.markers = null;
    if (!this.wrap || !this.showMarkers) return;
    const d = this.markers = document.createElement('div'); d.className = 'markers';
    this.spots.forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'marker'; b.textContent = i + 1; b.setAttribute('aria-label', s.title[0] + ' ' + s.title[1]); b.onclick = () => { this.goSpot(i); this.onSpot?.(i); }; d.appendChild(b); });
    this.wrap.appendChild(d);
  }
  goSpot(i) {
    const s = this.spots[i]; if (!s) return;
    this.tour = false; this.sel = i;
    const [px, py, pz] = s.pos, [vx, vz] = s.view;
    if (this.mode === 'bird') { this.orbit.to = {target: V(px, py * .5, pz), dist: s.birdDist || 30}; return; }
    const dx = px - vx, dz = pz - vz, yaw = Math.atan2(-dx, -dz), pitch = clamp(Math.atan2(py - 1.62 - .6 - (this.def.floor ? this.def.floor(vx, vz) : 0), Math.hypot(dx, dz)), -.35, .5);
    this.fly = {t: 0, x: this.pos.x, z: this.pos.z, yaw: this.yaw, pitch: this.pitch, tx: vx, tz: vz, tyaw: this.yaw + (((yaw - this.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI), tpitch: pitch};
  }
  setMode(m) { this.mode = m; this.tour = false; this.fly = null; }

  inside(x, z) { return this.walk.some(([x0, x1, z0, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1) && !this.blocks.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1); }
  step(dt) {
    const k = this.keys;
    let f = this.move.f + (k.has('ArrowUp') || k.has('w') ? 1 : 0) - (k.has('ArrowDown') || k.has('s') ? 1 : 0);
    let side = (k.has('d') ? 1 : 0) - (k.has('a') ? 1 : 0);
    const turn = this.move.turn + (k.has('ArrowLeft') ? 1 : 0) - (k.has('ArrowRight') ? 1 : 0);
    this.yaw += turn * dt * 1.5;
    if (f || side) {
      this.tour = false; this.fly = null;
      const sp = 3.4 * dt, fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), rx = -fz, rz = fx;
      const nx = this.pos.x + (fx * f + rx * side) * sp, nz = this.pos.z + (fz * f + rz * side) * sp;
      if (this.inside(nx, this.pos.z)) this.pos.x = nx;
      if (this.inside(this.pos.x, nz)) this.pos.z = nz;
    }
    if (this.tour) {
      /* stroll along the scene's path, turning gently to face the way ahead */
      const path = this.def.path;
      let i = this.tourAt + this.tourDir;
      if (i < 0 || i >= path.length) { this.tourDir *= -1; i = this.tourAt + this.tourDir; }
      const [tx, tz] = path[i], dx = tx - this.pos.x, dz = tz - this.pos.z, d = Math.hypot(dx, dz);
      if (d < .25) this.tourAt = i;
      else {
        const want = Math.atan2(-dx, -dz), diff = ((want - this.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI;
        this.yaw += diff * Math.min(1, dt * 1.6);
        const sp = 1.5 * dt * (Math.abs(diff) > 1.4 ? .15 : 1);
        this.pos.x += dx / d * sp; this.pos.z += dz / d * sp;
        this.pitch += (.04 - this.pitch) * dt;
      }
    }
    if (this.fly) {
      const a = this.fly; a.t = Math.min(1, a.t + dt / 1.5);
      const e = a.t < .5 ? 2 * a.t * a.t : 1 - Math.pow(-2 * a.t + 2, 2) / 2;
      this.pos.x = a.x + (a.tx - a.x) * e; this.pos.z = a.z + (a.tz - a.z) * e;
      this.yaw = a.yaw + (a.tyaw - a.yaw) * e; this.pitch = a.pitch + (a.tpitch - a.pitch) * e;
      if (a.t >= 1) this.fly = null;
    }
  }
  place() {
    const cam = this.camera;
    if (this.mode === 'bird') {
      const o = this.orbit;
      if (o.to) { o.target.lerp(o.to.target, .08); o.dist += (o.to.dist - o.dist) * .08; if (o.target.distanceTo(o.to.target) < .2) o.to = null; }
      cam.position.set(o.target.x + Math.sin(o.yaw) * Math.cos(o.pitch) * o.dist, o.target.y + Math.sin(o.pitch) * o.dist, o.target.z + Math.cos(o.yaw) * Math.cos(o.pitch) * o.dist);
      cam.lookAt(o.target);
    } else {
      const bob = this.tour ? Math.sin(this.t * 6) * .018 : 0;
      const fy = this.def.floor ? this.def.floor(this.pos.x, this.pos.z) : 0;
      cam.position.set(this.pos.x, fy + (this.def.eye || 1.62) + bob, this.pos.z);
      cam.rotation.set(this.pitch, this.yaw, 0);
    }
    this.skyMesh.position.copy(cam.position);
  }
  frame(dt) {
    this.t += dt;
    this.step(dt);
    for (const u of this.updates) u(this.t, dt, this.camera);
    const G = this.group.userData;
    if (G.shadowDirty && (this.n = (this.n || 0) + 1) % 2 === 0) { this.renderer.shadowMap.needsUpdate = true; G.shadowDirty = false; }
    this.skyMesh.material.uniforms.time.value = this.t;
    if (this.scene.fog) this.scene.fog.density = (this.def.sky.fogDensity || .0022) * (this.mode === 'bird' ? .35 : 1);
    this.place();
    this.renderer.render(this.scene, this.camera);
    if (this.markers) {
      const w = this.wrap.clientWidth, h = this.wrap.clientHeight, cam = this.camera, p = V();
      this.spots.forEach((s, i) => {
        const el = this.markers.children[i];
        p.set(...s.pos); const d = p.distanceTo(cam.position); p.project(cam);
        const vis = p.z < 1 && Math.abs(p.x) < .96 && Math.abs(p.y) < .94 && d < (this.mode === 'bird' ? 500 : 38);
        el.style.display = vis ? '' : 'none';
        if (vis) el.style.transform = `translate(${(p.x + 1) / 2 * w}px, ${(1 - p.y) / 2 * h}px) translate(-50%,-50%)`;
        el.classList.toggle('on', i === this.sel);
      });
    }
  }
  start() {
    if (this.raf) return;
    let last = performance.now();
    const loop = now => {
      this.raf = requestAnimationFrame(loop);
      const dt = clamp((now - last) / 1000, 0, .05); last = now;
      if (document.hidden || !this.scene || !this.wrap) return;
      const box = this.wrap.getBoundingClientRect(); if (box.bottom < 0 || box.top > innerHeight) return;
      this.frame(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; this.keys.clear(); this.move = {f: 0, s: 0, turn: 0}; }

  bindInput() {
    const el = this.renderer.domElement, pts = new Map();
    let pinch = 0;
    el.addEventListener('pointerdown', e => { try { el.setPointerCapture(e.pointerId); } catch (_) {} pts.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; });
    const up = e => { pts.delete(e.pointerId); pinch = 0; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('pointermove', e => {
      const prev = pts.get(e.pointerId); if (!prev) return;
      const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      this.onDrag?.();
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch) this.zoom(pinch / d);
        pinch = d; return;
      }
      if (this.mode === 'bird') { this.orbit.yaw -= dx * .006; this.orbit.pitch = clamp(this.orbit.pitch + dy * .005, .18, 1.45); this.orbit.to = null; }
      else { this.yaw += dx * .0048; this.pitch = clamp(this.pitch + dy * .0036, -.7, .9); this.fly = null; }
    });
    el.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(e.deltaY * .001)); }, {passive: false});
    addEventListener('keydown', e => { if (!this.wrap || e.target.closest?.('input,select,textarea')) return; if (/^Arrow|^[wasd]$/.test(e.key) && this.keyboard) { this.keys.add(e.key); e.preventDefault(); } });
    addEventListener('keyup', e => this.keys.delete(e.key));
    addEventListener('blur', () => { this.keys.clear(); this.move = {f: 0, s: 0, turn: 0}; });
  }
  zoom(f) {
    if (this.mode === 'bird') { const b = this.def.bird; this.orbit.dist = clamp(this.orbit.dist * f, b.dist * .25, b.dist * 2.2); this.orbit.to = null; }
    else { this.camera.fov = clamp(this.camera.fov * f, 35, 88); this.camera.updateProjectionMatrix(); }
  }
  /* a still picture of a scene, for cards and the app icon */
  snapshot(def, w, h, {x, z, yaw, pitch = .03, y, fov = 62, type = 'image/jpeg', q = .82, loaded} = {}) {
    if (!loaded) this.load(def);
    this.renderer.setPixelRatio(1); this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.fov = fov; this.camera.updateProjectionMatrix();
    this.pos = {x: x ?? def.shot.x, z: z ?? def.shot.z}; this.yaw = yaw ?? def.shot.yaw; this.pitch = x === undefined ? def.shot.pitch ?? pitch : pitch;
    this.place(); if (y) this.camera.position.y = y;
    for (let i = 0; i < 40; i++) { this.t += .1; for (const u of this.updates) u(this.t, .1, this.camera); }
    /* in a still picture nobody stands right against the lens */
    for (const o of this.group.children) if (o.userData.person && Math.hypot(o.position.x - this.pos.x, o.position.z - this.pos.z) < 3.6) o.visible = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL(type, q);
  }
}
