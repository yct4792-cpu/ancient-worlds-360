import {Viewer} from '../src/3d/viewer.js';
import {SCENES} from '../src/3d/scenes/index.js';
const v = new Viewer();
window.ids = Object.keys(SCENES);
/* everyone must have arrived before the picture is taken */
const ready = async id => { v.load(SCENES[id]); await Promise.all(v.group.userData.pending || []); };
window.shot = async (id, w, h, o) => { await ready(id); return v.snapshot(SCENES[id], w, h, {...o, loaded: true}); };
window.spot = async (id, i, w, h) => {
  await ready(id);
  const d = SCENES[id], s = d.spots[i], [px, py, pz] = s.pos, [vx, vz] = s.view, dx = px - vx, dz = pz - vz;
  const fy = d.floor ? d.floor(vx, vz) : 0;
  return v.snapshot(d, w, h, {x: vx, z: vz, yaw: Math.atan2(-dx, -dz), pitch: Math.max(-.35, Math.min(.5, Math.atan2(py - 2.22 - fy, Math.hypot(dx, dz)))), fov: 80, loaded: true});
};
window.spotCount = id => SCENES[id].spots.length;
