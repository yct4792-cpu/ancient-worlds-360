/* Shared building kit: painted textures, a geometry builder that merges everything by material, animals, plants. */
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const TAU = Math.PI * 2;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function rng(seed = 7) {
  let a = seed >>> 0;
  const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.range = (lo, hi) => lo + r() * (hi - lo);
  r.pick = a2 => a2[Math.floor(r() * a2.length)];
  return r;
}

/* ---------- textures: light neutral patterns; the vertex colour gives the hue ---------- */
const texCache = {};
function canvasTex(name, size, draw) {
  if (texCache[name]) return texCache[name];
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); draw(g, size, rng(name.length * 977 + size));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (texCache[name] = t);
}
const grey = v => `rgb(${v},${v},${v})`;
function speckle(g, s, r, n, lo, hi, sz = 2) { for (let i = 0; i < n; i++) { g.fillStyle = grey(r.range(lo, hi) | 0); g.globalAlpha = .5; g.fillRect(r() * s, r() * s, r.range(1, sz), r.range(1, sz)); } g.globalAlpha = 1; }
function blotch(g, s, r, n, lo, hi, rad) { for (let i = 0; i < n; i++) { const x = r() * s, y = r() * s, R = r.range(rad * .3, rad), v = r.range(lo, hi) | 0; for (const [ox, oy] of [[0, 0], [s, 0], [-s, 0], [0, s], [0, -s]]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, R); gr.addColorStop(0, `rgba(${v},${v},${v},.35)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(x + ox - R, y + oy - R, R * 2, R * 2); } } }
function courses(g, s, r, rows, cols, {gap = 3, mortar = 150, lo = 200, hi = 250, jit = 0, round = 3} = {}) {
  g.fillStyle = grey(mortar); g.fillRect(0, 0, s, s);
  const h = s / rows, w = s / cols;
  for (let j = 0; j < rows; j++) {
    const off = (j % 2) * w / 2 + r.range(-jit, jit) * w;
    for (let i = -1; i <= cols; i++) {
      g.fillStyle = grey(r.range(lo, hi) | 0);
      const x = i * w + off + gap / 2, y = j * h + gap / 2;
      g.beginPath(); g.roundRect(x, y, w - gap, h - gap, round); g.fill();
      if (x + w > s) { g.beginPath(); g.roundRect(x - s, y, w - gap, h - gap, round); g.fill(); }
    }
  }
}
const PAT = {
  plain: [1, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); }, 64],
  soft: [3, (g, s, r) => { g.fillStyle = grey(240); g.fillRect(0, 0, s, s); blotch(g, s, r, 40, 190, 255, 60); speckle(g, s, r, 900, 180, 255); }],
  plaster: [3.2, (g, s, r) => { g.fillStyle = grey(240); g.fillRect(0, 0, s, s); blotch(g, s, r, 36, 185, 255, 80); speckle(g, s, r, 700, 170, 255); g.strokeStyle = 'rgba(90,80,70,.18)'; for (let i = 0; i < 5; i++) { let x = r() * s, y = r() * s; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += r.range(-14, 14); y += r.range(4, 18); g.lineTo(x, y); } g.stroke(); } }],
  mudbrick: [1.6, (g, s, r) => { courses(g, s, r, 12, 5, {gap: 3, mortar: 190, lo: 208, hi: 250, jit: .05}); blotch(g, s, r, 30, 170, 255, 50); speckle(g, s, r, 1500, 140, 255); }],
  brick: [1.4, (g, s, r) => { courses(g, s, r, 14, 6, {gap: 2.5, mortar: 140, lo: 195, hi: 252, round: 1}); speckle(g, s, r, 900, 140, 255); }],
  ashlar: [3, (g, s, r) => { courses(g, s, r, 6, 3, {gap: 2.5, mortar: 130, lo: 208, hi: 250, jit: .18, round: 4}); blotch(g, s, r, 20, 160, 255, 60); speckle(g, s, r, 1200, 150, 255); }],
  poly: [2.6, (g, s, r) => { /* Inca style polygonal blocks */
    g.fillStyle = grey(110); g.fillRect(0, 0, s, s); const n = 6, c = s / n;
    const pt = (i, j) => { const k = rng(((i + n) % n) * 31 + ((j + n) % n) * 7 + 5); return [i * c + (k() - .5) * c * .45, j * c + (k() - .5) * c * .4 + (i % 2) * c * .18]; };
    for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) { const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)]; const k = rng(((i + n) % n) * 13 + ((j + n) % n) * 101); const v = k.range(200, 248) | 0; const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2; g.fillStyle = grey(v); g.beginPath(); q.forEach(([x, y], m) => { const X = x + (cx - x) * .035, Y = y + (cy - y) * .035; m ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fill(); g.lineWidth = 3; g.strokeStyle = grey(v - 25); g.lineJoin = 'round'; g.stroke(); }
    speckle(g, s, r, 1600, 140, 255); }],
  cobble: [3, (g, s, r) => { g.fillStyle = grey(120); g.fillRect(0, 0, s, s); const n = 7, c = s / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) * c + r.range(-6, 6) + (j % 2) * c / 2, y = (j + .5) * c + r.range(-5, 5), v = r.range(190, 245) | 0, rx = c * r.range(.42, .54), ry = c * r.range(.4, .5), a = r() * 3; for (const ox of [0, -s, s]) { g.fillStyle = grey(v); g.beginPath(); g.ellipse(x + ox, y, rx, ry, a, 0, TAU); g.fill(); } } speckle(g, s, r, 1200, 140, 255); }],
  dirt: [6, (g, s, r) => { g.fillStyle = grey(232); g.fillRect(0, 0, s, s); blotch(g, s, r, 90, 170, 255, 45); speckle(g, s, r, 3500, 150, 255, 3); for (let i = 0; i < 120; i++) { g.fillStyle = grey(r.range(160, 210) | 0); g.beginPath(); g.ellipse(r() * s, r() * s, r.range(1, 3.5), r.range(1, 2.5), r() * 3, 0, TAU); g.fill(); } }, 512],
  grass: [8, (g, s, r) => { g.fillStyle = grey(225); g.fillRect(0, 0, s, s); blotch(g, s, r, 100, 150, 255, 40); for (let i = 0; i < 4000; i++) { const x = r() * s, y = r() * s; g.strokeStyle = grey(r.range(150, 255) | 0); g.beginPath(); g.moveTo(x, y); g.lineTo(x + r.range(-2, 2), y - r.range(2, 7)); g.stroke(); } }, 512],
  thatch: [1.8, (g, s, r) => { g.fillStyle = grey(175); g.fillRect(0, 0, s, s); for (let i = 0; i < 2400; i++) { const x = r() * s, y = r() * s; g.strokeStyle = grey(r.range(150, 255) | 0); g.lineWidth = r.range(1, 2.4); g.beginPath(); g.moveTo(x, y); g.lineTo(x + r.range(-4, 4), y + r.range(14, 34)); g.stroke(); } for (let j = 0; j < 4; j++) { g.fillStyle = 'rgba(60,45,25,.25)'; g.fillRect(0, j * s / 4, s, 5); } }],
  tile: [2, (g, s, r) => { const n = 8, w = s / n; for (let i = 0; i < n; i++) { const gr = g.createLinearGradient(i * w, 0, (i + 1) * w, 0); gr.addColorStop(0, grey(130)); gr.addColorStop(.45, grey(250)); gr.addColorStop(1, grey(140)); g.fillStyle = gr; g.fillRect(i * w, 0, w, s); } for (let j = 0; j < 8; j++) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, j * s / 8, s, 3); } speckle(g, s, r, 900, 120, 255); }],
  wood: [1.5, (g, s, r) => { g.fillStyle = grey(225); g.fillRect(0, 0, s, s); for (let i = 0; i < 90; i++) { g.strokeStyle = grey(r.range(140, 255) | 0); g.lineWidth = r.range(1, 3); const x = r() * s; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, s * .33, x - 8, s * .66, x, s); g.stroke(); } }],
  cloth: [1, (g, s, r) => { g.fillStyle = grey(240); g.fillRect(0, 0, s, s); for (let i = 0; i < s; i += 4) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(i, 0, 2, s); g.fillRect(0, i, s, 2); } speckle(g, s, r, 300, 180, 255); }, 128],
  paint: [1.2, (g, s, r) => { g.fillStyle = grey(245); g.fillRect(0, 0, s, s); blotch(g, s, r, 20, 180, 255, 40); speckle(g, s, r, 500, 190, 255); }, 128],
};
const matCache = {};
export function mat(name) {
  if (matCache[name]) return matCache[name];
  const [, draw, size = 256] = PAT[name];
  return (matCache[name] = new THREE.MeshLambertMaterial({map: canvasTex(name, size, draw), vertexColors: true, side: name === 'cloth' || name === 'thatch' ? THREE.DoubleSide : THREE.FrontSide}));
}
const flatCache = {};
export const flat = c => flatCache[c] || (flatCache[c] = new THREE.MeshLambertMaterial({color: c}));

/* ---------- builder: collect shapes, merge by material ---------- */
const col = new THREE.Color(), tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
export class Builder {
  constructor() { this.parts = {}; this.r = rng(42); }
  add(geo, m, color, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, jitter = .04) {
    if (geo.index) geo = geo.toNonIndexed();
    tmpQ.setFromEuler(tmpE.set(rx, ry, rz, 'YXZ'));
    geo.applyMatrix4(tmpM.compose(V(x, y, z), tmpQ, V(1, 1, 1)));
    const p = geo.attributes.position, n = p.count, tile = PAT[m][0];
    const uv = new Float32Array(n * 2), cl = new Float32Array(n * 3);
    const a = V(), b = V(), c = V(), e1 = V(), e2 = V();
    col.set(color); const k = 1 + (this.r() - .5) * jitter * 2;
    for (let i = 0; i < n; i += 3) {
      a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
      e1.subVectors(b, a); e2.subVectors(c, a); e1.cross(e2);
      const ax = Math.abs(e1.x), ay = Math.abs(e1.y), az = Math.abs(e1.z);
      for (let j = 0; j < 3; j++) {
        const q = [a, b, c][j], o = (i + j) * 2;
        if (ay >= ax && ay >= az) { uv[o] = q.x / tile; uv[o + 1] = q.z / tile; }
        else if (ax >= az) { uv[o] = q.z / tile; uv[o + 1] = q.y / tile; }
        else { uv[o] = q.x / tile; uv[o + 1] = q.y / tile; }
        const shade = ay < .5 * (ax + az) && q.y < .7 ? .84 + Math.max(0, q.y) * .23 : 1; /* dust and shadow at the foot of walls */
        cl[(i + j) * 3] = col.r * k * shade; cl[(i + j) * 3 + 1] = col.g * k * shade; cl[(i + j) * 3 + 2] = col.b * k * shade;
      }
    }
    for (const key of Object.keys(geo.attributes)) if (key !== 'position' && key !== 'normal') geo.deleteAttribute(key);
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setAttribute('color', new THREE.BufferAttribute(cl, 3));
    (this.parts[m] || (this.parts[m] = [])).push(geo);
    return geo;
  }
  /* y is always the bottom of the shape */
  box(m, color, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) { return this.add(new THREE.BoxGeometry(w, h, d), m, color, x, y + h / 2, z, ry, rx, rz); }
  /* a box whose top is narrower (battered walls, pylons, stairs, platforms) */
  taper(m, color, w, h, d, tw, td, x, y, z, ry = 0) {
    const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * tw / w); p.setZ(i, p.getZ(i) * td / d); }
    g.computeVertexNormals();
    return this.add(g, m, color, x, y + h / 2, z, ry);
  }
  cyl(m, color, rt, rb, h, x, y, z, seg = 10, ry = 0, rx = 0, rz = 0) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), m, color, x, y + h / 2, z, ry, rx, rz); }
  cone(m, color, r, h, x, y, z, seg = 10) { return this.add(new THREE.ConeGeometry(r, h, seg), m, color, x, y + h / 2, z); }
  ball(m, color, r, x, y, z, sx = 1, sy = 1, sz = 1, det = 1) { const g = new THREE.IcosahedronGeometry(r, det); g.scale(sx, sy, sz); return this.add(g, m, color, x, y, z); }
  dome(m, color, r, x, y, z, sy = 1) { const g = new THREE.SphereGeometry(r, 14, 7, 0, TAU, 0, Math.PI / 2); g.scale(1, sy, 1); return this.add(g, m, color, x, y, z); }
  lathe(m, color, pts, x, y, z, seg = 12) { return this.add(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), m, color, x, y, z, 0, 0, 0, .1); }
  /* a round beam between two points */
  beam(m, color, p, q, r = .06, seg = 6) {
    const d = V(...q).sub(V(...p)), len = d.length();
    const g = new THREE.CylinderGeometry(r, r, len, seg);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
    return this.add(g, m, color, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2);
  }
  tri(m, color, pts) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.computeVertexNormals(); return this.add(g, m, color); }
  quad(m, color, a, b, c, d) { return this.tri(m, color, [a, b, c, a, c, d]); }
  /* a hanging cloth awning between four corners (a-b back edge, d-c front edge) */
  awning(color, a, b, c, d, sag = .18, m = 'cloth') {
    const N = 6, mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const at = (u, v) => { const p = mix(mix(a, b, u), mix(d, c, u), v); p[1] -= Math.sin(u * Math.PI) * Math.sin(v * Math.PI * .8 + .1) * sag; return p; };
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) this.quad(m, color, at(i / N, j / N), at((i + 1) / N, j / N), at((i + 1) / N, (j + 1) / N), at(i / N, (j + 1) / N));
  }
  /* gabled roof: ridge along x; w = length, d = depth, h = rise */
  gable(m, color, w, d, h, x, y, z, ry = 0, over = .4, thick = .14) {
    const half = d / 2 + over, len = w + over * 2, slope = Math.atan2(h, half), sl = Math.hypot(h, half);
    for (const s of [1, -1]) {
      const g = new THREE.BoxGeometry(len, thick, sl); g.rotateX(s * slope);
      g.translate(0, h / 2, s * half / 2);
      this.add(g, m, color, x, y, z, ry);
    }
  }
  /* triangular gable end walls for a gabled roof */
  gableEnds(m, color, w, d, h, x, y, z, ry = 0) {
    for (const s of [1, -1]) {
      const g = new THREE.BufferGeometry(), X = s * w / 2;
      const pts = s > 0 ? [X, 0, d / 2, X, 0, -d / 2, X, h, 0] : [X, 0, -d / 2, X, 0, d / 2, X, h, 0];
      g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.computeVertexNormals();
      this.add(g, m, color, x, y, z, ry);
    }
  }
  /* hipped roof with a short ridge (Han halls, Maya and Inca thatch) */
  hip(m, color, w, d, h, x, y, z, ry = 0, over = .6, ridge = .5) {
    const W = w / 2 + over, D = d / 2 + over, R = w / 2 * ridge;
    const A = [-W, 0, D], B = [W, 0, D], C = [W, 0, -D], E = [-W, 0, -D], P = [-R, h, 0], Q = [R, h, 0];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([A, B, Q, A, Q, P, C, E, P, C, P, Q, B, C, Q, E, A, P, A, E, C, A, C, B].flat(), 3));
    g.computeVertexNormals();
    return this.add(g, m, color, x, y, z, ry);
  }
  finish(group) {
    for (const [name, list] of Object.entries(this.parts)) {
      const g = mergeGeometries(list, false); list.forEach(x => x.dispose());
      const mesh = new THREE.Mesh(g, mat(name)); mesh.castShadow = name !== 'dirt' && name !== 'grass' && name !== 'cobble'; mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false; group.add(mesh);
    }
    this.parts = {};
  }

  /* ---------- everyday objects ---------- */
  jar(color, x, y, z, s = 1) { this.lathe('soft', color, [[0, 0], [.13, .02], [.25, .22], [.27, .38], [.2, .55], [.11, .62], [.12, .72], [.16, .76]].map(([a, b]) => [a * s, b * s]), x, y, z); }
  pot(color, x, y, z, s = 1) { this.lathe('soft', color, [[0, 0], [.18, .01], [.26, .14], [.22, .27], [.17, .3], [.2, .35]].map(([a, b]) => [a * s, b * s]), x, y, z, 10); }
  basket(x, y, z, fill, s = 1) {
    this.lathe('thatch', '#c79a55', [[0, 0], [.2, .01], [.3, .26], [.32, .3]].map(([a, b]) => [a * s, b * s]), x, y, z, 10);
    if (fill) for (let i = 0; i < 9; i++) { const a = i * 2.4, rr = (i % 3) * .08 * s; this.ball('plain', fill, .09 * s, x + Math.cos(a) * rr, y + (.27 + (i < 3 ? .06 : 0)) * s, z + Math.sin(a) * rr); }
  }
  pile(color, x, y, z, n = 14, r = .1, spread = .4, sy = .8) { for (let i = 0; i < n; i++) { const a = i * 2.39996, d = Math.sqrt(i / n) * spread; this.ball('plain', color, r, x + Math.cos(a) * d, y + r * sy * .8 + Math.max(0, spread * .45 - d * .5) * (i % 2), z + Math.sin(a) * d, 1, sy, 1); } }
  mat_(color, w, d, x, y, z, ry = 0) { this.box('thatch', color, w, .03, d, x, y, z, ry); }
  stall(x, z, ry, cloth, goods, {w = 2.2, h = 2.2, y = 0} = {}) {
    const c = Math.cos(ry), s = Math.sin(ry), P2 = (lx, ly, lz) => [x + lx * c + lz * s, y + ly, z - lx * s + lz * c];
    for (const [lx, lz, hh] of [[-w / 2, -.7, h + .35], [w / 2, -.7, h + .35], [w / 2, .9, h], [-w / 2, .9, h]]) this.beam('wood', '#8a6238', P2(lx, 0, lz), P2(lx, hh, lz), .05);
    this.awning(cloth, P2(-w / 2 - .15, h + .36, -.8), P2(w / 2 + .15, h + .36, -.8), P2(w / 2 + .15, h, 1), P2(-w / 2 - .15, h, 1), .16);
    this.box('wood', '#b08456', w, .08, .9, ...P2(0, .75, .1), ry);
    for (const lx of [-w / 2 + .15, w / 2 - .15]) this.box('wood', '#8a6238', .08, .75, .7, ...P2(lx, 0, .1), ry);
    goods.forEach((g, i) => { const lx = -w / 2 + (i + .5) * w / goods.length; const p = P2(lx, .83, .1); if (g.jar) this.jar(g.jar, ...p, .5); else if (g.bread) for (let k = 0; k < 6; k++) this.ball('soft', g.bread, .13, p[0] + (k % 3 - 1) * .1, p[1] + .05 + (k > 2 ? .09 : 0), p[2] + (k % 2) * .12, 1, .55, 1); else if (g.bolt) for (let k = 0; k < 4; k++) this.cyl('cloth', g.bolt[k % g.bolt.length], .09, .09, .6, p[0] + (k % 2) * .2 - .1, p[1] - .2 + (k > 1 ? .18 : 0), p[2], 10, ry, Math.PI / 2); else this.pile(g.c, ...p, 14, .07, .24); });
  }
  ladder(x, y, z, h, ry = 0, lean = .25) {
    const c = Math.cos(ry), s = Math.sin(ry), P2 = (lx, ly) => [x + lx * c + (-ly / h * lean * h) * s, y + ly, z - lx * s + (-ly / h * lean * h) * c];
    this.beam('wood', '#8a6238', P2(-.25, 0), P2(-.25, h), .04); this.beam('wood', '#8a6238', P2(.25, 0), P2(.25, h), .04);
    for (let ly = .3; ly < h; ly += .32) this.beam('wood', '#8a6238', P2(-.25, ly), P2(.25, ly), .03);
  }
  stairs(m, color, w, rise, run, n, x, y, z, ry = 0) { const c = Math.cos(ry), s = Math.sin(ry); for (let i = 0; i < n; i++) { const lz = -(i * run + run / 2); this.box(m, color, w, rise * (i + 1), run, x + lz * s, y, z + lz * c, ry); } }

  /* ---------- plants ---------- */
  palm(x, z, h = 6, lean = .6, y = 0) {
    const r = this.r, a = r() * TAU, pts = [];
    for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push([x + Math.cos(a) * lean * t * t, y + h * t, z + Math.sin(a) * lean * t * t]); }
    for (let i = 0; i < 6; i++) this.beam('thatch', '#9b7748', pts[i], pts[i + 1], .2 - i * .015, 7);
    const top = pts[6];
    for (let i = 0; i < 11; i++) {
      const an = i / 11 * TAU + r() * .3, len = r.range(2.2, 3), lift = r.range(.1, 1.2), green = r.pick(['#4f8f36', '#5e9c3a', '#447e31', '#6fa544']);
      let prev = top, pw = .12;
      for (let k = 1; k <= 5; k++) {
        const t = k / 5, p = [top[0] + Math.cos(an) * len * t, top[1] + Math.sin(t * Math.PI * .75) * lift - t * t * 1.1, top[2] + Math.sin(an) * len * t];
        const w = k === 5 ? .02 : .55 * Math.sin(t * Math.PI * .85 + .25), sx = -Math.sin(an), sz = Math.cos(an);
        this.quad('cloth', green, [prev[0] + sx * pw, prev[1] - .12, prev[2] + sz * pw], [prev[0], prev[1], prev[2]], [p[0], p[1], p[2]], [p[0] + sx * w, p[1] - .14, p[2] + sz * w]);
        this.quad('cloth', green, [prev[0], prev[1], prev[2]], [prev[0] - sx * pw, prev[1] - .12, prev[2] - sz * pw], [p[0] - sx * w, p[1] - .14, p[2] - sz * w], [p[0], p[1], p[2]]);
        prev = p; pw = w;
      }
    }
    for (let i = 0; i < 6; i++) this.ball('plain', '#b9822f', .12, top[0] + Math.cos(i) * .2, top[1] - .25 - (i % 2) * .12, top[2] + Math.sin(i) * .2);
  }
  tree(x, z, h = 4, color = '#5c8a3a', y = 0, spread = 1) {
    const r = this.r;
    this.beam('wood', '#7a5a38', [x, y, z], [x + r.range(-.3, .3), y + h * .5, z + r.range(-.3, .3)], h * .05, 7);
    for (let i = 0; i < 7; i++) this.ball('soft', color, h * r.range(.17, .27) * spread, x + r.range(-.3, .3) * h * spread, y + h * r.range(.55, .85), z + r.range(-.3, .3) * h * spread, 1, .8, 1);
  }
  cypress(x, z, h = 6, y = 0) { this.cyl('wood', '#6d5034', .12, .16, h * .2, x, y, z, 6); this.lathe('soft', '#3d6b3a', [[0, 0], [h * .09, h * .1], [h * .11, h * .35], [h * .06, h * .65], [0, h * .82]], x, y + h * .18, z, 8); }
  reeds(x, z, n = 18, spread = 1.2, y = 0) { const r = this.r; for (let i = 0; i < n; i++) { const a = r() * TAU, d = r() * spread, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, h = r.range(.8, 1.7); this.beam('cloth', '#7b9a43', [px, y, pz], [px + r.range(-.2, .2), y + h, pz + r.range(-.2, .2)], .018, 3); if (i % 2) this.ball('plain', '#a3b85a', .09, px, y + h, pz, 1, .5, 1, 0); } }
  crop(x, z, w, d, color = '#c9a23f', h = .55, y = 0) { const r = this.r; for (let i = 0; i < w * d * 1.6; i++) { const px = x + r.range(-w / 2, w / 2), pz = z + r.range(-d / 2, d / 2); this.cone('soft', color, .11, h * r.range(.7, 1.2), px, y, pz, 4); } }
  /* reed or plank boat; length along x */
  boat(x, y, z, ry, len = 5, color = '#c9a35c', sail) {
    const g = new THREE.SphereGeometry(1, 16, 8, 0, TAU, Math.PI / 2, Math.PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const X = p.getX(i); p.setXYZ(i, X * len / 2, p.getY(i) * .55 + Math.pow(Math.abs(X), 3.5) * .85, p.getZ(i) * len * .14 * (1 - .5 * X * X)); }
    g.computeVertexNormals(); this.add(g, 'thatch', color, x, y + .5, z, ry);
    this.box('wood', '#8a6238', len * .6, .06, len * .2, x, y + .42, z, ry);
    if (sail) { const c = Math.cos(ry), s = Math.sin(ry); this.beam('wood', '#7a5a38', [x, y + .4, z], [x, y + len * .75, z], .06); this.beam('wood', '#7a5a38', [x - c * len * .28, y + len * .7, z + s * len * .28], [x + c * len * .28, y + len * .7, z - s * len * .28], .04); this.awning(sail, [x - c * len * .27, y + len * .69, z + s * len * .27], [x + c * len * .27, y + len * .69, z - s * len * .27], [x + c * len * .22 + s * .2, y + len * .22, z - s * len * .22 + c * .2], [x - c * len * .22 + s * .2, y + len * .22, z + s * len * .22 + c * .2], -.3); }
  }
  /* four-legged animals; faces +x before turning */
  beast(kind, x, z, ry = 0, y = 0) {
    const K = {donkey: {c: '#8d8279', l: .62, b: [.62, .34, .27], n: .45, h: .2, ear: .26, load: true}, ox: {c: '#a9784d', l: .7, b: [.85, .48, .38], n: .2, h: .27, horn: true}, llama: {c: '#d9c6a3', l: .75, b: [.5, .32, .25], n: .9, h: .16, ear: .16}, goat: {c: '#c9bda8', l: .4, b: [.4, .24, .2], n: .25, h: .13, horn: true}, sheep: {c: '#e4dccb', l: .35, b: [.46, .32, .28], n: .15, h: .14}, dog: {c: '#b58a58', l: .32, b: [.3, .15, .13], n: .15, h: .11, ear: .1}, cat: {c: '#b98e5a', l: .14, b: [.16, .09, .08], n: .08, h: .08, ear: .06}}[kind];
    const c = Math.cos(ry), s = Math.sin(ry), P2 = (lx, ly, lz) => [x + lx * c + lz * s, y + ly, z - lx * s + lz * c];
    const [bl, bh, bw] = K.b, by = K.l + bh * .7;
    this.add(new THREE.IcosahedronGeometry(1, 2).scale(bl, bh, bw), 'soft', K.c, ...P2(0, by, 0), ry);
    for (const lx of [-bl * .65, bl * .65]) for (const lz of [-bw * .6, bw * .6]) this.beam('soft', K.c, P2(lx, by - bh * .3, lz), P2(lx + .02, 0, lz), Math.max(.025, bw * .17));
    const head = P2(bl * .85 + K.n * .45, by + K.n, 0);
    this.beam('soft', K.c, P2(bl * .7, by + bh * .2, 0), head, bw * .36);
    this.add(new THREE.IcosahedronGeometry(1, 1).scale(K.h * 1.4, K.h * .85, K.h * .75), 'soft', K.c, ...P2(bl * .85 + K.n * .45 + K.h * .8, by + K.n, 0), ry, 0, -.25);
    if (K.ear) for (const lz of [-1, 1]) this.beam('soft', K.c, P2(bl * .85 + K.n * .45, by + K.n + K.h * .5, lz * K.h * .5), P2(bl * .85 + K.n * .45 - .02, by + K.n + K.h * .5 + K.ear, lz * K.h * .8), .03);
    if (K.horn) for (const lz of [-1, 1]) this.beam('plain', '#e8dcc0', P2(bl * .9 + K.n * .45, by + K.n + K.h * .5, lz * K.h * .5), P2(bl * .85 + K.n * .45, by + K.n + K.h * 1.5, lz * K.h * 1.6), .025);
    this.beam('soft', K.c, P2(-bl * .9, by + bh * .2, 0), P2(-bl * 1.2, by - (kind === 'cat' ? -.25 : bh * .7), 0), .025);
    if (K.load) { this.box('cloth', '#b4533a', .5, .06, bw * 2.2, ...P2(0, by + bh * .92, 0), ry); for (const lz of [-bw - .12, bw + .12]) this.basket(...P2(0, by - .1, lz), '#d8b24a', .75); }
  }
  cart(x, z, ry, {solid = true, ox = true, load = '#c79a55', cover} = {}) {
    const c = Math.cos(ry), s = Math.sin(ry), P2 = (lx, ly, lz) => [x + lx * c + lz * s, ly, z - lx * s + lz * c];
    this.box('wood', '#9a7147', 1.8, .14, 1.1, ...P2(0, .72, 0), ry);
    for (const lz of [-.66, .66]) { if (solid) this.add(new THREE.CylinderGeometry(.55, .55, .12, 18).rotateX(Math.PI / 2), 'wood', '#7d5a36', ...P2(0, .55, lz), ry); else { this.add(new THREE.TorusGeometry(.55, .06, 6, 20), 'wood', '#7d5a36', ...P2(0, .55, lz), ry); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; this.beam('wood', '#7d5a36', P2(Math.cos(a) * .53, .55 + Math.sin(a) * .53, lz), P2(-Math.cos(a) * .53, .55 - Math.sin(a) * .53, lz), .03); } } }
    this.beam('wood', '#7d5a36', P2(.9, .8, 0), P2(2.3, .85, 0), .06);
    if (cover) { this.add(new THREE.CylinderGeometry(.55, .55, 1.7, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), 'thatch', cover, ...P2(0, .86, 0), ry); } else if (load) for (let i = 0; i < 5; i++) this.jar(load, ...P2(-.6 + i * .3, .86, (i % 2) * .4 - .2), .55);
    if (ox) this.beast('ox', x + c * 2.4, z - s * 2.4, ry);
  }
}

/* ---------- people (lifelike, see people.js) ---------- */
export {actor, statue} from './people.js';

/* ---------- sky, water, far hills ---------- */
export function sky(top, horizon, sunDir, sunColor = '#fff2cf') {
  const m = new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {top: {value: new THREE.Color(top)}, hor: {value: new THREE.Color(horizon)}, sd: {value: V(...sunDir).normalize()}, sc: {value: new THREE.Color(sunColor)}, time: {value: 0}},
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 top, hor, sd, sc; uniform float time;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      void main(){ vec3 v = normalize(d); vec3 c = mix(hor, top, pow(clamp(v.y,0.,1.), .55));
        vec2 q = v.xz/(v.y+.18)*1.7 + vec2(time*.006, 0.); float cl = n(q)*.55 + n(q*2.3)*.3 + n(q*5.1)*.15;
        c = mix(c, vec3(1.), smoothstep(.56,.85,cl)*smoothstep(.02,.2,v.y)*.75);
        float s = max(dot(v, sd), 0.); c += sc * (pow(s, 600.)*1.2 + pow(s, 8.)*.18);
        gl_FragColor = vec4(c, 1.); #include <colorspace_fragment>
      }`.replace('gl_FragColor = vec4(c, 1.); #include <colorspace_fragment>', 'gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n')});
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 12), m); mesh.renderOrder = -1; mesh.frustumCulled = false;
  return mesh;
}
export function water(w, d, x, y, z, color = '#3f8f9c') {
  const t = canvasTex('ripple', 256, (g, s, r) => { g.fillStyle = grey(215); g.fillRect(0, 0, s, s); for (let i = 0; i < 260; i++) { g.strokeStyle = r() < .5 ? 'rgba(255,255,255,.85)' : 'rgba(90,110,120,.4)'; g.lineWidth = r.range(1, 3); const X = r() * s, Y = r() * s, L = r.range(8, 34); g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + L / 2, Y - r.range(1, 5), X + L, Y); g.stroke(); } }).clone();
  t.needsUpdate = true; t.repeat.set(w / 9, d / 9);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({color, map: t, transparent: true, opacity: .92, shininess: 90, specular: '#bfe8ff'}));
  mesh.position.set(x, y, z); mesh.receiveShadow = true;
  mesh.userData.update = tt => { t.offset.set(tt * .012, Math.sin(tt * .25) * .02); };
  return mesh;
}
/* a ring of soft far hills or mountains */
export function hills(group, {r = 420, n = 26, h = [20, 60], color = '#c8ae84', seed = 3, gap, snow, green} = {}) {
  const rr = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + rr.range(-.1, .1); if (gap && gap(a)) continue;
    const H = rr.range(...h), R = H * rr.range(1.3, 2.2);
    const g = new THREE.ConeGeometry(R, H, 11, 5), p = g.attributes.position, cl = [];
    const base = new THREE.Color(color), top = new THREE.Color(snow || green || color);
    for (let k = 0; k < p.count; k++) { const y = p.getY(k) / H + .5; if (y < .99 && y > .01) { const j = 1 + (rng(Math.round(p.getX(k) * 7 + p.getZ(k) * 13 + i))() - .5) * .5; p.setX(k, p.getX(k) * j); p.setZ(k, p.getZ(k) * j); } const c = base.clone().lerp(top, snow ? Math.max(0, (y - .62) * 3) : y * .5); cl.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({vertexColors: true, flatShading: true}));
    m.position.set(Math.cos(a) * r, H / 2 - 2, Math.sin(a) * r); group.add(m);
  }
}
