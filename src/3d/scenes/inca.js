/* An Inca town about AD 1500: a Cusco street of fitted stone with Machu Picchu's terraces beyond. */
import {actor, hills, water, TAU} from '../kit.js';

const SKIN = ['#a0663e', '#8c5432', '#ad7248'], CLOTH = ['#a8382c', '#2f4f6a', '#d9a23c', '#6a3a5a', '#3f6a48', '#e6dcc2', '#8a5a34'];
const STONE = ['#b9b0a2', '#c4bbab', '#aca396'];

/* a trapezoid doorway or niche on a wall facing +x*-side */
function trapezoid(B, x, y, z, w, h, side, frame = true) {
  const t = w * .78, X = x - side * .03, pt = (dz, dy) => [X, y + dy, z + dz];
  const a = pt(-w / 2, 0), b = pt(w / 2, 0), c = pt(t / 2, h), d = pt(-t / 2, h);
  if (side > 0) B.quad('plain', '#211710', a, b, c, d); else B.quad('plain', '#211710', b, a, d, c);
  if (frame) { B.box('ashlar', '#d0c7b6', .26, .28, t + .6, x - side * .08, y + h, z); for (const s of [-1, 1]) B.beam('soft', '#cbc2b0', [x - side * .06, y, z + s * (w / 2 + .1)], [x - side * .06, y + h, z + s * (t / 2 + .1)], .12, 4); }
}
function kancha(B, side, z, w, h) {
  const r = B.r, fx = side * 2.6, d = 5.6, cx = side * (2.6 + d / 2), y = 0;
  /* battered walls: a little narrower at the top */
  B.taper('poly', r.pick(STONE), d, h, w, d - .45, w - .12, cx, y, z);
  const door = z + r.range(-w / 6, w / 6);
  if (r() < .75) trapezoid(B, fx + side * .02, y, door, 1.05, 2.15, side);
  for (let k = -w / 2 + 1; k < w / 2 - .7; k += 1.5) if (Math.abs(z + k - door) > 1.3) trapezoid(B, fx + side * .14, y + 1.35, z + k, .48, .6, side, false);
  const rise = r.range(2.1, 2.7);
  B.gable('thatch', r.pick(['#c2a05e', '#b59252', '#cbaa68']), w, d, rise, cx, y + h, z, Math.PI / 2, .35, .3);
  B.gableEnds('poly', '#a59c8e', w, d, rise, cx, y + h, z, Math.PI / 2);
}
function terraces(B, x, z, w, n, step, dir = 1) {
  for (let i = 0; i < n; i++) {
    const d = (n - i) * step, y = i * 1.5;
    B.box('poly', STONE[i % 3], w - i * 2, 1.5, .8, x, y, z + d * .5);
    B.box('dirt', '#8a6a44', w - i * 2, 1.45, d * .5 + .1, x, y, z + d * .25 - .4);
    B.box('grass', i % 2 ? '#84a046' : '#9aad4e', w - i * 2 - .3, .1, step, x, y + 1.45, z + d * .5 - step / 2 - .4);
  }
}

function build(S) {
  const {group, B, updates} = S, r = B.r;
  B.box('grass', '#8a9c5a', 130, 1, 130, 0, -1.04, -6);
  B.box('cobble', '#a59c8e', 5.2, .04, 56, 0, 0, 6);
  B.box('cobble', '#b0a797', 26, .05, 20, 0, -.01, -32);
  /* the water channel down the middle */
  B.box('plain', '#3f6f78', .34, .03, 56, 0, .03, 6); for (const s of [-1, 1]) B.box('ashlar', '#8f877a', .18, .1, 56, s * .27, 0, 6);
  for (const s of [-1, 1]) {
    let z = 34;
    for (const w of s < 0 ? [8, 7, 9, 7.5, 9] : [7.5, 9, 7, 9, 8]) { kancha(B, s, z - w / 2, w - .5, r.range(3, 3.7)); z -= w + .2; }
  }
  /* plaza: a hall of the finest masonry and a carved stone */
  B.taper('poly', '#c9bfac', 6, 4.4, 14, 5.4, 13.6, -15.5, 0, -32);
  for (const z of [-36.5, -32, -27.5]) trapezoid(B, -12.54, 0, z, 1.2, 2.6, -1);
  B.gable('thatch', '#c2a05e', 14, 6, 3, -15.5, 4.4, -32, Math.PI / 2, .5, .35); B.gableEnds('poly', '#b5ac9e', 14, 6, 3, -15.5, 4.4, -32, Math.PI / 2);
  B.box('poly', '#9a9286', 3.4, .5, 3.4, 6.5, 0, -36); B.taper('soft', '#8f877a', 1.6, 1.5, 1.2, .5, .5, 6.5, .5, -36); B.box('soft', '#8f877a', .5, .7, .5, 6.8, .5, -35.6);
  B.stall(8.5, -27, -Math.PI / 2, '#a8382c', [{bolt: ['#a8382c', '#2f4f6a', '#d9a23c']}, {bolt: ['#3f6a48', '#e6dcc2']}]);
  B.mat_('#c9a35c', 2.4, 2.2, -6, 0, -37); B.pile('#d9b23c', -6.6, 0, -37.4, 20, .11, .45); B.pile('#7a3a52', -5.3, 0, -36.6, 18, .11, .42); B.pile('#d8cba8', -6.2, 0, -36.2, 12, .1, .3);
  /* loom */
  for (const s of [-1, 1]) B.beam('wood', '#7d5a36', [6 + s * .7, 0, -41], [6 + s * .7, 1.6, -41.2], .06); B.beam('wood', '#7d5a36', [5.2, 1.55, -41.2], [6.8, 1.55, -41.2], .05); B.awning('#a8382c', [5.4, 1.52, -41.2], [6.6, 1.52, -41.2], [6.6, .35, -40.3], [5.4, .35, -40.3], .02); B.box('paint', '#d9a23c', 1.2, .02, .12, 6, .98, -40.8, 0, -.65);
  /* terraces climbing behind the plaza, steps up the middle */
  terraces(B, -13, -52, 22, 7, 2.6); terraces(B, 13, -52, 22, 7, 2.6);
  B.stairs('ashlar', '#c4bbab', 3, .25, .34, 40, 0, 0, -43);
  B.box('poly', '#bdb3a2', 12, 3.4, 5, 0, 9.6, -62); B.gable('thatch', '#c2a05e', 12, 5, 2.6, 0, 13, -62, 0, .4, .3); B.gableEnds('poly', '#aaa092', 12, 5, 2.6, 0, 13, -62);
  for (const x of [-3, 0, 3]) B.box('plain', '#211710', .9, 1.9, .06, x, 9.6, -59.47);
  /* the peak behind, and the Andes all round */
  const peaks = [[4, -150, 30, 78, '#56704a'], [-60, -120, 34, 52, '#5f7a50'], [72, -135, 38, 58, '#4f6a48'], [-95, -30, 30, 40, '#6a8055'], [100, -20, 34, 44, '#607a4e'], [-70, 70, 30, 34, '#6f8658'], [80, 70, 30, 38, '#65805a']];
  for (const [x, z, R, H, c] of peaks) { B.lathe('grass', c, [[R, 0], [R * .72, H * .2], [R * .48, H * .48], [R * .3, H * .74], [R * .13, H * .93], [0, H]], x, -1, z, 11); B.lathe('soft', '#8f8a7c', [[R * .2, H * .82], [R * .11, H * .94], [0, H * 1.01]], x, -1, z, 9); }
  hills(group, {r: 400, n: 30, h: [60, 140], color: '#6d8070', snow: '#eef3f6', seed: 5});
  for (let i = 0; i < 40; i++) { const x = r.range(14, 55) * r.pick([-1, 1]), z = r.range(-20, 50); B.tree(x, z, r.range(2.5, 4.5), r.pick(['#5f7a3f', '#72854a'])); }

  const who = (spec, o) => updates.push(actor(group, {skin: r.pick(SKIN), hair: '#120c08', bottom: r.pick(CLOTH), top: r.pick(CLOTH), shoe: '#8a6a42', ...spec}, o));
  const man = {dress: 'tunic', hat: 'chullo'}, wom = {dress: 'long', longHair: true, sash: '#d9a23c'};
  who({dress: 'kilt', top: '#e6dcc2', bottom: '#2f4f6a', carry: 'staff', sash: '#a8382c'}, {path: [[1.5, 32], [1.4, -24], [.8, -41]], speed: 2.9});
  who({...man, carry: 'sack'}, {path: [[-1.5, -30], [-1.4, 26]], phase: .3});
  who({...wom, carry: 'jar'}, {path: [[1.2, -22], [1.6, 14]], speed: .6, phase: .6});
  who({...man, carry: 'bales'}, {path: [[-1, 24], [-1.2, -20], [-6, -30]], phase: .1});
  who({...man, child: true}, {path: [[-2, 16], [1.6, 10], [-1.4, 3], [2, 20]], speed: 2.2});
  who({dress: 'poncho', poncho: '#a8382c', hair: '#120c08'}, {at: [8.3, -30], face: -2.2, work: 'talk'});
  who({...wom}, {at: [10, -27], face: -Math.PI / 2, work: 'talk'}); who({dress: 'poncho', poncho: '#2f4f6a', hat: 'chullo'}, {at: [6.5, -27.4], face: Math.PI / 2, phase: .4});
  who(wom, {at: [-6, -38.2], pose: 'sit', face: .2, work: 'talk'});
  who(wom, {at: [6, -39.6], pose: 'kneel', face: Math.PI});
  /* the keeper of the knotted cords */
  who({dress: 'poncho', poncho: '#e6dcc2', hat: 'chullo', hatColor: '#2f4f6a'}, {at: [-10.4, -27.4], pose: 'sit', face: 1.2, work: 'write'});
  B.beam('cloth', '#e6d7b0', [-10, .62, -27.55], [-9.5, .62, -26.9], .02); for (let k = 0; k < 9; k++) { const t = k / 9, x = -10 + t * .5, z = -27.55 + t * .65; B.beam('cloth', k % 3 ? '#d9c28e' : '#a8382c', [x, .62, z], [x + .05, .05, z - .04], .012, 3); for (let j = 0; j < 1 + k % 3; j++) B.ball('plain', '#8a6a42', .028, x + .02, .45 - j * .1, z - .02, 1, 1, 1, 0); }
  who({dress: 'kilt', top: '#8a5a34', bottom: '#8a5a34', carry: 'staff', hat: 'chullo'}, {path: [[-7, -44], [-2.4, -42]], speed: .6});
  B.beast('llama', -2, 30, -1.5); B.beast('llama', 3.6, -33, 2.6); B.beast('llama', 2.4, -34.6, 2.2); B.beast('llama', -9, -42, .4); B.beast('dog', 1.8, 6, 1.4);
}

export default {
  id: 'inca',
  place: ['印加城镇的石街', 'A stone street in an Inca town'], when: ['约公元 1500 年', 'about AD 1500'],
  note: ['这是综合场景：街道和石墙参照库斯科与奥扬泰坦博，梯田和山景参照马丘比丘。梯形门窗、拼接石墙和陡草顶有实物或早期记载；摊位布置是想象（印加经济并不以市场买卖为主）。', 'A composite: street and masonry follow Cusco and Ollantaytambo, terraces and mountains follow Machu Picchu. Trapezoid openings, fitted stone and steep thatch are attested. The goods laid out are imagined; the Inca economy did not run mainly on markets.'],
  sky: {top: '#2a72c8', horizon: '#cfe2f0', sun: [.42, .66, .52], fog: '#c6d8e6', fogDensity: .0024, hemiGround: '#7f8a5c', hemi: 1.55},
  start: {x: 1.2, z: 29, yaw: 0, pitch: .1}, shot: {x: 1.2, z: 2, yaw: .05, pitch: .16},
  walk: [[-2.2, 2.2, -23, 32], [-11.4, 11.4, -42, -22]],
  blocks: [[7.4, 9.6, -28.6, -25.4], [4.6, 8.4, -38, -34], [-7.6, -4.6, -38, -36], [5, 7.2, -41.6, -40]],
  path: [[1.2, 29], [1.3, 6], [1.2, -20], [6, -25], [5, -31], [0, -34], [-7, -30], [-4, -40], [0, -42]],
  bird: {target: [0, 5, -28], dist: 105, yaw: .6, pitch: .52}, shadow: 75, shadowAt: [0, -18],
  spots: [
    {pos: [-2.6, 2, 18], view: [1, 21], ev: 0, title: ['不用灰浆的石墙', 'Stone without mortar'], text: ['石块互相打磨到严丝合缝，墙体略向内倾，在地震中能晃动后归位。靠石锤、沙子和反复试装完成。', 'Blocks were shaped to fit tightly and walls lean slightly inward, so they can shift in an earthquake and settle back. Hammerstones, sand and repeated trial fitting did the work.']},
    {pos: [2.6, 1.6, 8], view: [-1, 11], ev: 0, title: ['梯形门窗', 'Trapezoid openings'], text: ['下宽上窄的门、窗和壁龛是印加建筑的标志，受力更稳。', 'Doors, windows and niches that narrow upward are the Inca signature, and they carry weight well.']},
    {pos: [0, .2, 0], view: [1.4, 3.6], ev: 0, title: ['街心水渠', 'Water down the street'], text: ['印加人很擅长引水：石砌水渠把山泉送到喷泉、浴池和梯田。', 'The Inca were fine water engineers: stone channels fed fountains, baths and fields.']},
    {pos: [-10, .9, -27.3], view: [-7, -26], ev: 2, title: ['结绳记事（quipu）', 'The quipu'], text: ['用绳结的位置和种类记录数字，用于账目和人口。绳结是否也能记录语言和故事，学界仍在争论。', 'Knot types and positions recorded numbers for accounts and censuses. Whether quipus also recorded language and stories is still debated.']},
    {pos: [3.6, 1.6, -33], view: [1, -30], ev: 0, title: ['羊驼', 'Llamas'], text: ['驮货、供毛和肉。安第斯没有马和牛，也不用带轮的车，长途靠人背和羊驼队走山路。', 'Llamas carried loads and gave wool and meat. The Andes had no horses or cattle and used no wheeled carts: goods moved on backs, human and llama.']},
    {pos: [13, 9, -48], view: [2, -36], ev: 0, birdDist: 55, title: ['梯田', 'Terraces'], text: ['石墙挡土、碎石排水，把陡坡变成良田。墙体白天吸热夜里放热，帮作物防霜。', 'Stone walls hold soil, rubble beneath drains it, and steep slopes become fields. Walls soak up heat by day and release it at night against frost.']},
    {pos: [1.4, 1.7, -41], view: [0, -35], ev: 1, title: ['信使接力（chasqui）', 'Relay runners'], text: ['沿驿道分段接力送消息和小件货物。按早期记载，一天能传 200 公里以上，具体数字难以核实。', 'Runners relayed messages and small goods along the royal roads. Early accounts give over 200 km a day, a figure hard to check.']},
  ],
  build,
};
