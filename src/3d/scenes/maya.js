/* The Great Plaza of Tikal about AD 750. */
import {actor, statue, hills, TAU} from '../kit.js';

const SKIN = ['#a0603a', '#8f5230', '#b06e45'], CLOTH = ['#ece5d0', '#a8382c', '#2f7a6a', '#d9a23c', '#ece5d0'];
const STUCCO = '#d8a37c', RED = '#b3473a';

/* a steep stepped temple facing +z before turning; h = height of the pyramid platform */
function temple(B, x, z, w, h, tiers, ry) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (lx, ly, lz) => [x + lx * c + lz * s, ly, z - lx * s + lz * c];
  let cw = w; const th = h / tiers, shrink = w * .55 / tiers;
  for (let i = 0; i < tiers; i++) {
    B.taper('ashlar', i % 2 ? STUCCO : '#cf9670', cw, th, cw * .82, cw - shrink * .45, cw * .82 - shrink * .45, ...at(0, i * th, 0), ry);
    B.box('ashlar', '#e9ddc4', cw - shrink * .4, th * .14, cw * .82 - shrink * .4, ...at(0, (i + 1) * th - th * .14, 0), ry);
    cw -= shrink;
  }
  /* the stair */
  const n = Math.round(h / .42), front = w * .41, topD = (cw + shrink) * .41;
  for (let i = 0; i < n; i++) { const lz = front + w * .1 - (front + w * .1 - topD) * (i / n); B.box('ashlar', '#e3d3b4', w * .24, h / n * 1.15, (front + w * .1 - topD) / n * 1.6, ...at(0, h * i / n, lz), ry); }
  /* shrine, door and roof comb */
  const sw = cw + shrink * .3;
  B.box('ashlar', STUCCO, sw, th * 1.15, sw * .66, ...at(0, h, -sw * .05), ry);
  B.box('plain', '#2a140c', sw * .2, th * .72, .12, ...at(0, h, sw * .29), ry);
  B.box('paint', RED, sw * 1.06, th * .22, sw * .72, ...at(0, h + th * 1.15, -sw * .05), ry);
  B.box('ashlar', '#e9ddc4', sw * 1.1, th * .12, sw * .76, ...at(0, h + th * 1.37, -sw * .05), ry);
  B.taper('paint', RED, sw * .82, th * 1.7, sw * .36, sw * .62, sw * .22, ...at(0, h + th * 1.49, -sw * .14), ry);
  for (const k of [-.22, 0, .22]) B.box('paint', '#2f7a6a', sw * .1, th * .7, .14, ...at(k * sw, h + th * 1.9, sw * .03), ry);
}
function hut(B, x, z, w, d, ry) {
  const r = B.r, c = Math.cos(ry), s = Math.sin(ry), at = (lx, ly, lz) => [x + lx * c + lz * s, ly, z - lx * s + lz * c];
  B.box('ashlar', '#cfc0a0', w + 1.2, .5, d + 1.2, ...at(0, 0, 0), ry);
  B.box('plaster', r.pick(['#e8dcc2', '#d9b48a', '#c9785a']), w, 2, d, ...at(0, .5, 0), ry);
  B.box('plain', '#2a170c', .9, 1.6, .06, ...at(0, .5, d / 2 + .02), ry);
  B.hip('thatch', '#c9a86a', w, d, 2.2, x, 2.45, z, ry, .6, .5);
}

function build(S) {
  const {group, B, updates} = S, r = B.r;
  B.box('grass', '#7f9a52', 320, 1, 320, 0, -1.04, -20);
  B.box('ashlar', '#e3d9c2', 44, .05, 58, 0, -.02, -8);
  B.box('plaster', '#efe8d6', 7, .06, 40, 0, -.02, 40);
  temple(B, 0, -52, 30, 27, 9, 0);
  temple(B, -36, -10, 24, 20, 4, Math.PI / 2);
  /* north acropolis: clustered smaller shrines on a platform */
  B.taper('ashlar', '#d6c3a0', 18, 3.4, 52, 15, 50, 31, 0, -10);
  B.stairs('ashlar', '#e3d3b4', 14, .34, .5, 10, 17.3, 0, -10, -Math.PI / 2);
  for (const [z, k] of [[-30, 1], [-18, .8], [-6, 1.15], [8, .85]]) temple(B, 34, z, 9 * k, 6.5 * k, 3, -Math.PI / 2);
  /* stelae with round altars in a row */
  for (const x of [-12, -8.5, -5, 5, 8.5, 12]) {
    B.box('ashlar', '#c6b896', 1.2, 3, .45, x, 0, -30); B.cyl('ashlar', '#c6b896', .6, .6, .45, x, 2.75, -30, 14, 0, Math.PI / 2);
    B.box('paint', '#a8483a', .7, 1.7, .08, x, .8, -29.76);
    statue(group, {spec: {dress: 'kilt', hat: 'feather', collar: true}, at: [x, .82, -29.7], scale: .92, color: '#cf9d72', flat: .14});
    B.cyl('ashlar', '#b5a784', .75, .8, .4, x, 0, -28.2, 18);
  }
  /* ball court */
  for (const s of [-1, 1]) { B.taper('ashlar', '#d6c3a0', 3.4, 2.2, 13, 1.6, 12.4, -17 + s * 3.6, 0, 17); B.box('paint', RED, 1.6, .5, 12.4, -17 + s * 3.9, 2.2, 17); B.cyl('plain', '#8a7a5a', .42, .42, .2, -17 + s * 1.9, 1.9, 17, 14, 0, 0, Math.PI / 2); }
  B.ball('plain', '#1c1612', .26, -17, .02, 16, 1, 1, 1, 2);
  /* market under palm roofs */
  B.stall(9, 14, -Math.PI / 2, '#c9a86a', [{c: '#d9b23c'}, {c: '#7a3a22'}, {c: '#5a8a3a'}], {w: 2.6});
  B.stall(9.4, 8, -Math.PI / 2, '#d9b45a', [{jar: '#b5653a'}, {bolt: ['#ece5d0', '#a8382c']}, {c: '#2f9a7a'}], {w: 2.6});
  B.mat_('#c9a35c', 2, 2.4, 9, 0, 2); B.pile('#e0b63c', 8.5, 0, 1.5, 18, .11, .45); B.pile('#8a3a1c', 9.6, 0, 2.6, 16, .1, .4);
  for (const [x, z, ry] of [[-13, 33, 1.9], [13, 30, -1.7], [-12, 46, 1.5], [14, 46, -1.3], [21, 27, -2.2], [-24, 30, 2.1]]) hut(B, x, z, 4.4, 3.4, ry);
  for (let i = 0; i < 70; i++) { const x = r.range(-34, -20), z = r.range(38, 60); B.cone('soft', '#7fa63a', .2, r.range(1.3, 2), x, 0, z, 4); }
  /* rainforest all round */
  for (let i = 0; i < 620; i++) {
    const a = r() * TAU, d = r.range(52, 135), x = Math.cos(a) * d, z = -12 + Math.sin(a) * d;
    if (Math.abs(x) < 22 && z < -25 && z > -76) continue;
    const h = r.range(5, 13);
    B.cyl('wood', '#6d5238', .16, .28, h * .6, x, 0, z, 5); B.ball('soft', r.pick(['#3f6f30', '#4f8036', '#2f5e2c', '#618a3a']), h * .34, x, h * .7, z, 1.1, .75, 1.1, 0);
  }
  for (const [x, z] of [[-18, 38], [18, 38], [-22, 6], [20, 20], [-9, 54], [10, 56]]) B.palm(x, z, r.range(5, 7), .8);
  hills(group, {r: 380, n: 30, h: [16, 34], color: '#5f7a4a', green: '#466a38', seed: 17});

  const who = (spec, o) => updates.push(actor(group, {skin: r.pick(SKIN), hair: '#120c08', bottom: r.pick(CLOTH), ...spec}, o));
  const man = {dress: 'kilt', sash: '#a8382c'}, wom = {dress: 'long', top: '#ece5d0', longHair: true};
  const lord = {dress: 'kilt', hat: 'feather', sash: '#d9a23c', bottom: '#a8382c', carry: 'staff', size: 1.05};
  who(lord, {path: [[0, -26], [0, -8]], speed: .45});
  who(man, {path: [[-1.6, -24], [-1.6, -7]], speed: .45, phase: .05}); who(man, {path: [[1.6, -24], [1.6, -7]], speed: .45, phase: .05});
  who({...wom, carry: 'jar'}, {path: [[-4, 36], [-2, 18], [-7, 2]], phase: .3});
  who({...man, carry: 'bales'}, {path: [[3, 40], [2.6, 12], [6, 4]], phase: .6});
  who({...wom, carry: 'basket', goods: '#e0b63c'}, {path: [[6.6, 16], [6.4, -2], [-6, -12]], speed: .6, phase: .2});
  who({...man, child: true}, {path: [[-3, 14], [3, 8], [-1, 2], [4, 18]], speed: 2.3});
  who({...man, hat: 'feather'}, {path: [[-18, 12], [-16.4, 22]], speed: 2}); who(man, {path: [[-16, 21], [-18, 13]], speed: 2.1, phase: .4});
  who(wom, {at: [11, 14], face: -Math.PI / 2, work: 'talk'}); who(man, {at: [7.4, 14.4], face: Math.PI / 2, work: 'talk'});
  who(man, {at: [11.4, 8], face: -Math.PI / 2, work: 'talk', phase: .5}); who(wom, {at: [10, 2], pose: 'sit', face: -Math.PI / 2, work: 'talk'});
  who(wom, {at: [-9.6, 34.4], pose: 'kneel', face: 1.9}); B.box('ashlar', '#8a8274', .6, .18, .9, -8.9, 0, 34.2, 1.9);
  who({...man, hat: 'feather'}, {at: [-5, -26], face: Math.PI, work: 'wave'});
  B.beast('dog', 5, 20, -2); B.beast('dog', -10, 38, .5);
}

export default {
  id: 'maya',
  place: ['蒂卡尔大广场', 'The Great Plaza of Tikal'], when: ['约公元 750 年（古典期晚期）', 'about AD 750 (Late Classic)'],
  note: ['神庙、卫城、石碑与球场是现存遗迹的类型；建筑当年涂灰泥和颜色。这里的布局和比例做了调整，现场并非完全如此；市场位置尤其是推测，人物和衣饰参照壁画与彩陶。', 'Temples, acropolis, stelae and ball court are all types that survive, and buildings were plastered and painted. Layout and proportions are adjusted and do not match the site exactly; the market’s position in particular is a guess. Dress follows murals and painted pots.'],
  sky: {top: '#4a90d0', horizon: '#dce9df', sun: [.4, .68, .5], fog: '#cddccd', fogDensity: .0026, hemiGround: '#7a8a52', hemi: 1.55},
  start: {x: 0, z: 40, yaw: 0, pitch: .12}, shot: {x: 3, z: 9, yaw: .1, pitch: .3},
  walk: [[-12.5, 12.5, -27, 24], [-3.4, 3.4, 24, 52], [-10, 8, 24, 36], [-19, -12, 10.5, 23.5]],
  blocks: [[7.8, 10.6, 12.4, 15.6], [8.2, 11.4, 6.4, 9.6], [8, 10, .8, 3.2]],
  path: [[0, 44], [0, 26], [5.6, 17], [6, 4], [2, -10], [-8, -18], [-6, -25], [0, -25], [-8, -2], [-11, 16]],
  bird: {target: [0, 6, -14], dist: 120, yaw: .55, pitch: .52}, shadow: 75, shadowAt: [0, -12],
  spots: [
    {pos: [0, 22, -46], view: [0, -18], ev: 0, birdDist: 70, title: ['一号神庙', 'Temple I'], text: ['高约 47 米，九层台基，顶上是神庙和高高的“屋脊冠”。约公元 732 年前后为国王哈萨乌·查恩·卡维尔所建，他的墓就在塔下。', 'About 47 m tall on nine terraces, topped by a shrine and a high roof comb. Built around AD 732 for King Jasaw Chan K’awiil, whose tomb lies beneath it.']},
    {pos: [-33, 16, -10], view: [-8, -8], ev: 0, birdDist: 60, title: ['二号神庙', 'Temple II'], text: ['和一号神庙隔广场相对，约 38 米高。台阶很陡，只有少数人能登顶，广场上的人仰头观看仪式。', 'Facing Temple I across the plaza, about 38 m tall. Few people climbed the steep stairs; the crowd watched rituals from below.']},
    {pos: [-5, 3.4, -30], view: [-4, -23], ev: 0, title: ['石碑记年', 'Stelae'], text: ['石碑刻着国王形象、象形文字和长纪历日期，让今天的学者能准确重建许多王朝事件。', 'Stelae carry a ruler’s image, glyphs and Long Count dates, which let scholars date many royal events precisely.']},
    {pos: [-17, 1.6, 15], view: [-17, 23.3], ev: 1, title: ['球赛', 'The ball game'], text: ['用髋部顶一个实心橡胶球。它既是运动也带宗教意义；具体规则并不清楚，也不是每场都和献祭有关。', 'Players kept a solid rubber ball going mainly with their hips. It was sport and ritual; the exact rules are unknown, and not every game involved sacrifice.']},
    {pos: [9, 1.3, 2], view: [6, 3], ev: 1, title: ['玉米与可可', 'Maize and cacao'], text: ['玉米是主食，神话里人就是用玉米造的。可可豆做成起泡饮料，后来也当钱用。', 'Maize was the staple, and in Maya myth people were made from it. Cacao beans made a frothy drink and also served as money.']},
    {pos: [-9, .5, 34.2], view: [-6.4, 36], ev: 0, title: ['石磨盘', 'The grinding stone'], text: ['玉米先用石灰水煮过，再在石磨盘上磨成面团做玉米饼和粽子。这种做法让营养更容易吸收。', 'Maize was boiled with lime, then ground on a stone into dough for tortillas and tamales. The lime makes its nutrients easier to absorb.']},
    {pos: [13, 3.4, 30], view: [3.2, 34], ev: 0, title: ['茅草屋', 'Thatched houses'], text: ['普通人住在低台基上的木构茅草屋，几户亲戚围着小院。这类房子今天只剩台基。', 'Most people lived in pole-and-thatch houses on low platforms, grouped round a yard. Today only the platforms remain.']},
  ],
  build,
};
