/* The Agora of Athens about 430 BC, with the Acropolis and the new Parthenon beyond. */
import {actor, statue, hills, TAU} from '../kit.js';

const SKIN = ['#c08a62', '#b07850', '#cc9a72'], CLOTH = ['#efe9da', '#e4d6b8', '#a9432f', '#3f6f8a', '#b9883a', '#6f7a4a', '#efe9da'];
const MARBLE = '#ece4d2';

export function doric(B, x, y, z, h, rad, color = MARBLE) {
  B.cyl('soft', color, rad * .76, rad, h - rad * .9, x, y, z, 14);
  B.cyl('soft', color, rad * 1.2, rad * .76, rad * .45, x, y + h - rad * .9, z, 14);
  B.box('soft', color, rad * 2.5, rad * .45, rad * 2.5, x, y + h - rad * .45, z);
}
/* a peripteral temple: cols x rows around an inner room, long axis along x */
export function temple(B, x, y, z, nx, nz, sp, h, rad, color = MARBLE, roof = '#c2603c') {
  const w = (nx - 1) * sp, d = (nz - 1) * sp;
  for (let s = 0; s < 3; s++) B.box('ashlar', color, w + 4.6 * rad + (2 - s) * rad * 1.6, rad * .55, d + 4.6 * rad + (2 - s) * rad * 1.6, x, y + s * rad * .55, z);
  const base = y + rad * 1.65;
  for (let i = 0; i < nx; i++) for (const s of [-1, 1]) doric(B, x - w / 2 + i * sp, base, z + s * d / 2, h, rad, color);
  for (let j = 1; j < nz - 1; j++) for (const s of [-1, 1]) doric(B, x + s * w / 2, base, z - d / 2 + j * sp, h, rad, color);
  B.box('ashlar', color, w * .72, h, d * .52, x, base, z);
  const t = base + h;
  B.box('soft', color, w + rad * 2.6, rad * 1.3, d + rad * 2.6, x, t, z);
  for (let i = 0; i <= (nx - 1) * 2; i++) for (const s of [-1, 1]) B.box('paint', '#35607f', rad * .8, rad * 1.1, .08, x - w / 2 + i * sp / 2, t + rad * 1.3, z + s * (d / 2 + rad * 1.3));
  for (let j = 0; j <= (nz - 1) * 2; j++) for (const s of [-1, 1]) B.box('paint', '#35607f', .08, rad * 1.1, rad * .8, x + s * (w / 2 + rad * 1.3), t + rad * 1.3, z - d / 2 + j * sp / 2);
  B.box('paint', '#a5452f', w + rad * 2.55, rad * 1.1, d + rad * 2.55, x, t + rad * 1.3, z);
  B.box('soft', color, w + rad * 3.6, rad * .5, d + rad * 3.6, x, t + rad * 2.4, z);
  const rh = d * .2;
  B.gable('tile', roof, w + rad * 2, d + rad * 2, rh, x, t + rad * 2.9, z, 0, rad * .9, rad * .5);
  B.gableEnds('paint', '#d9cdb4', w + rad * 2, d + rad * 2.4, rh, x, t + rad * 2.9, z);
}

function house(B, x, z, w, d, h, face) {
  const r = B.r, fx = x + face * d / 2;
  B.box('plaster', r.pick(['#efe6d2', '#e6cfa6', '#f2ead9', '#dcb894']), d, h, w, x, 0, z);
  B.box('ashlar', '#b7a98c', d + .08, .6, w + .08, x, 0, z);
  B.gable('tile', r.pick(['#c2603c', '#b4532f', '#cb7048']), w, d, 1.1, x, h, z, Math.PI / 2);
  B.gableEnds('plaster', '#e8dcc2', w, d, 1.1, x, h, z, Math.PI / 2);
  const dz = z + r.range(-w / 5, w / 5);
  B.box('plain', '#2a1b10', .06, 2, 1, fx + face * .01, 0, dz); B.box('wood', r.pick(['#8a5a34', '#5a6f72']), .05, 1.95, .45, fx + face * .04, 0, dz - .27);
  for (const wz of [-w / 3, w / 3]) if (Math.abs(z + wz - dz) > .9) B.box('plain', '#33241a', .05, .5, .45, fx + face * .01, h - 1.1, z + wz);
  if (r() < .6) B.jar('#b5653a', fx + face * .35, 0, dz + 1, 1.1);
}

function stoa(B, x, z, len, face) {
  const d = 6.4, back = x - face * d / 2, front = x + face * d / 2;
  B.box('ashlar', '#cfc3a6', d + 1.2, .3, len + 1, x, 0, z);
  B.box('ashlar', '#d8ccb0', .5, 4.6, len, back, .3, z);
  B.box('paint', '#b4563a', .08, 1.5, len - .4, back + face * .29, .9, z); B.box('paint', '#e9dcc0', .09, .12, len - .4, back + face * .29, 2.4, z);
  for (let k = -len / 2 + .5; k <= len / 2 - .4; k += 2.45) doric(B, front - face * .35, .3, z + k, 4, .3);
  B.box('soft', MARBLE, .65, .5, len + .2, front - face * .35, 4.3, z); B.box('paint', '#a5452f', .67, .14, len + .22, front - face * .35, 4.55, z);
  B.gable('tile', '#c2603c', len, d, 1.35, x, 4.8, z, Math.PI / 2, .45);
  B.gableEnds('paint', '#d9cdb4', len, d, 1.35, x, 4.8, z, Math.PI / 2);
  for (const k of [-len / 3, 0, len / 3]) B.box('wood', '#8a6238', .5, .45, 2, back + face * .6, .3, z + k);
}

function herm(B, x, z) { B.box('soft', MARBLE, .34, 1.45, .3, x, 0, z); B.box('soft', MARBLE, .62, .14, .2, x, 1.18, z); }

function build(S) {
  const {group, B, updates} = S, r = B.r;
  B.box('dirt', '#d6bc92', 190, 1, 190, 0, -1, -30);
  B.box('ashlar', '#c8bb9c', 4.6, .03, 74, .2, 0, -4);
  stoa(B, -12, -6, 34, 1);
  let z = 32;
  for (const w of [6, 5.5, 7, 5, 6.5]) { house(B, 11.6, z - w / 2, w, r.range(5, 6), r.range(3, 4.4), -1); z -= w + r.range(.1, .7); }
  for (const [x, zz] of [[-12, 17], [-12.4, 26]]) house(B, x, zz, 7, 5.5, 3.6, 1);
  temple(B, 27, 4.2, -24, 9, 5, 2.3, 5.6, .5);
  B.taper('dirt', '#c4a97c', 40, 4.2, 30, 28, 18, 29, 0, -24);
  B.stairs('ashlar', '#cfc3a6', 6, .3, .5, 14, 8.8, 0, -24, -Math.PI / 2);
  /* stalls under canvas and wicker */
  B.stall(-5.2, 6, Math.PI / 2, '#e4d6b8', [{jar: '#b5653a'}, {jar: '#2e2019'}, {jar: '#b5653a'}]);
  B.stall(-5.5, -2, Math.PI / 2, '#a9432f', [{c: '#6f7a2e'}, {c: '#4a3a5a'}, {bread: '#d8a85c'}]);
  B.stall(5.8, 1, -Math.PI / 2, '#3f6f8a', [{bolt: ['#efe9da', '#a9432f']}, {bolt: ['#3f6f8a', '#b9883a']}]);
  B.stall(6, -9, -Math.PI / 2, '#b9883a', [{jar: '#2e2019'}, {jar: '#c9874f'}, {c: '#d9b23c'}]);
  /* red-figure pottery drying on the ground */
  for (const [x, zz, s] of [[5.2, 9, 1.4], [6, 9.6, 1.1], [5.1, 10.4, .9], [6.3, 10.7, 1.2]]) { B.jar('#2e2019', x, 0, zz, s); B.cyl('paint', '#c9703c', .24 * s, .24 * s, .12 * s, x, .24 * s, zz, 14); }
  herm(B, -3.1, 14); herm(B, 3.3, 13); herm(B, -3, -15);
  for (const [x, z, face] of [[-3.1, 14, Math.PI / 2], [3.3, 13, -Math.PI / 2], [-3, -15, Math.PI / 2]]) statue(group, {spec: {beard: '#2a1a10', head: '13'}, at: [x, -.03, z], face, color: MARBLE, headOnly: true, rough: .55});
  /* altar of the twelve gods, statue on a plinth, fountain house */
  B.box('ashlar', MARBLE, 4.2, .35, 4.2, 0, 0, -20); B.box('soft', MARBLE, 2.2, 1.1, 1.4, 0, .35, -20); B.box('soft', MARBLE, 2.5, .2, 1.7, 0, 1.45, -20);
  B.box('ashlar', '#cfc3a6', 1.6, 2, 1.6, -4.4, 0, -21);
  statue(group, {spec: {dress: 'toga', top: '#888888', bottom: '#888888', beard: '#2a1a10', head: 'g1'}, at: [-4.4, 2, -21], face: .7, scale: 1.05, color: '#6f8f7a', metal: .45, rough: .5, raise: true});
  house(B, -12, -30, 6, 5.5, 3.2, 1);
  for (const [x, zz] of [[-3, -30], [-1, -30], [1, -30], [3, -30]]) doric(B, x, 0, zz, 2.8, .22);
  B.box('soft', MARBLE, 7, .35, .7, 0, 2.8, -30); B.box('ashlar', '#d8ccb0', 7, 3.1, .4, 0, 0, -32.4); B.gable('tile', '#c2603c', 7, 2.8, .7, 0, 3.15, -31.2);
  B.box('ashlar', '#b7a98c', 5.6, .7, 1.2, 0, 0, -31.6); B.box('plain', '#5a9aa8', 5.2, .04, .9, 0, .71, -31.6);
  for (const x of [-1.5, 1.5]) B.beam('plain', '#bfe3ee', [x, 1.5, -32.1], [x, .75, -31.7], .035);
  /* olive and plane trees */
  for (const [x, zz] of [[-6.5, 13], [8.8, -12.5], [-7, -13], [10, -37], [-8, -26], [3.5, 30], [-5, 29]]) B.tree(x, zz, r.range(3.4, 4.4), '#8a9a62');
  for (let i = 0; i < 90; i++) { const x = r.range(-75, 75), zz = r.range(-95, -40); B.tree(x, zz, r.range(2.5, 4.5), r.pick(['#8a9a62', '#72854a', '#5f7a3f'])); }
  for (const x of [-30, -24, 22, 36]) B.cypress(x, -34 + (x % 5), 8);
  /* the Acropolis: a steep limestone rock carrying the Parthenon and the Propylaia */
  B.taper('ashlar', '#c9b894', 112, 18, 62, 84, 40, 0, 0, -128);
  for (let i = 0; i < 46; i++) { const a = i / 46 * TAU; B.ball('soft', r.pick(['#bda987', '#cdbc98', '#a99672']), r.range(3, 7), Math.cos(a) * r.range(42, 50), r.range(1, 9), -128 + Math.sin(a) * r.range(24, 29), 1.1, .9, 1, 0); }
  B.box('ashlar', '#d8ccb0', 76, 1.6, 34, 0, 18, -128);
  temple(B, 8, 19.6, -131, 17, 8, 2.35, 9, .72);
  for (let k = 0; k < 6; k++) doric(B, -27 + k * 2.2, 19.6, -116, 6, .5);
  B.box('soft', MARBLE, 13, .8, 1.6, -21.5, 25.6, -116); B.gable('tile', '#c2603c', 13, 4, 1.4, -21.5, 26.4, -117.2);
  statue(group, {spec: {dress: 'long', top: '#888888', bottom: '#888888', hat: 'veil', head: '07', female: true}, at: [-13, 19.6, -124], face: 0, scale: 4, color: '#6f8f7a', metal: .45, rough: .5, raise: true});
  hills(group, {r: 430, n: 28, h: [20, 55], color: '#a9a487', green: '#7f8a5e', seed: 12});

  const who = (spec, o) => updates.push(actor(group, {skin: r.pick(SKIN), hair: r.pick(['#2a1a10', '#140d08', '#5a3a20']), top: r.pick(CLOTH), bottom: r.pick(CLOTH), ...spec}, o));
  const man = {dress: 'toga', beard: '#2a1a10', drape: '#a9432f'}, lad = {dress: 'tunic'}, wom = {dress: 'long', hat: 'bun'};
  who({...wom, carry: 'jar'}, {path: [[1.2, -28], [1.4, -10], [1, 16]], phase: .2});
  who({...lad, carry: 'sack'}, {path: [[-1.4, 24], [-1.2, -14]], phase: .5});
  who({...man, carry: 'staff'}, {path: [[-8.2, 8], [-8.2, -20]], speed: .5});
  who({...man, drape: '#3f6f8a'}, {path: [[-9.4, -18], [-9.4, 6]], speed: .5, phase: .4});
  who({...lad, child: true}, {path: [[2, 18], [-2, 10], [2, 6], [-1.5, 16]], speed: 2.2});
  who({...man, beard: '#9a9288', hair: null, top: '#b9a582', bottom: '#b9a582', drape: '#8a7655'}, {at: [1.9, -5], face: -2.3, work: 'talk'});
  who(lad, {at: [.9, -6.2], face: .7, phase: .3}); who(man, {at: [2.4, -6.6], face: -.3, phase: .7, work: 'talk'}); who(lad, {at: [.5, -4.6], face: 1.6, phase: .9});
  who(man, {at: [-6.7, 6], face: Math.PI / 2, work: 'talk'}); who(wom, {at: [-4, 6.3], face: -Math.PI / 2, work: 'talk', phase: .4});
  who(lad, {at: [-6.9, -2], face: Math.PI / 2, work: 'talk', phase: .6}); who(wom, {at: [7.2, 1], face: -Math.PI / 2, work: 'talk', phase: .1}); who(lad, {at: [7.4, -9], face: -Math.PI / 2, work: 'talk', phase: .8});
  who({...lad, top: undefined}, {at: [4.3, 10], pose: 'sit', face: Math.PI / 2, work: 'write'});
  who({...wom, carry: 'jar'}, {at: [-2.2, -30.8], face: Math.PI}); who(wom, {at: [1.8, -30.7], face: Math.PI - .4, work: 'talk'});
  who(man, {at: [-10.4, 1], pose: 'sit', face: Math.PI / 2, work: 'talk'}); who(man, {at: [-10.4, 3], pose: 'sit', face: Math.PI / 2 + .5, phase: .5});
  B.beast('dog', 3.4, 18, 2.6); B.beast('donkey', -3.2, 20, -1.3); B.beast('goat', 8, -20, 1);
}

export default {
  id: 'greece',
  place: ['雅典广场（阿哥拉）', 'The Agora of Athens'], when: ['约公元前 430 年（伯里克利时代）', 'about 430 BC (the age of Pericles)'],
  note: ['建筑类型和位置关系依据广场与卫城的发掘和现存遗迹，但为了在手机上走得完，距离和朝向被大幅压缩和调整。大理石当年涂有红、蓝等颜色；摊位和人物是想象。', 'Building types follow what survives and has been excavated in the Agora and on the Acropolis, but distances and directions are compressed and rearranged so you can walk it on a phone. The marble was partly painted red and blue. Stalls and people are imagined.'],
  sky: {top: '#2f7fd6', horizon: '#d8e8f2', sun: [.45, .68, .5], fog: '#d6e2ea', fogDensity: .0018, hemiGround: '#b79a6e', hemi: 1.55},
  start: {x: 0, z: 27, yaw: 0}, shot: {x: -1.2, z: 11, yaw: .06, pitch: .13},
  walk: [[-10.4, 9, -29, 32]],
  blocks: [[-6.2, -4.2, 4.6, 7.4], [-6.5, -4.5, -3.4, -.6], [4.8, 6.8, -.4, 2.4], [5, 7, -10.4, -7.6], [-2.3, 2.3, -22.3, -17.7], [-5.4, -3.4, -22, -20], [4.6, 7, 8.4, 11.4]],
  path: [[0, 27], [-1, 12], [-7.8, 6], [-8, -12], [-4, -17], [-3, -26], [2.6, -24], [3, -10], [.6, 0]],
  bird: {target: [0, 6, -40], dist: 125, yaw: .5, pitch: .55}, shadow: 80, shadowAt: [0, -30],
  spots: [
    {pos: [-9, 4.4, -6], view: [-3, 0], ev: 0, title: ['柱廊（Stoa）', 'The stoa'], text: ['长长的柱廊遮阳避雨，是聊天、办事、讲学的地方。“斯多葛”学派的名字就来自广场上的一座彩绘柱廊。', 'Long colonnades gave shade for talk, business and teaching. The Stoic philosophers take their name from a painted stoa in this square.']},
    {pos: [1.4, 2, -5.6], view: [-1.6, -2.4], ev: 1, title: ['在街上辩论', 'Arguing in the street'], text: ['苏格拉底常在广场上拦人提问。这位赤脚老人是向他致意的想象形象，并非确切复原。', 'Socrates was known for stopping people in the Agora with questions. The barefoot old man is an imagined nod to him, not a portrait.']},
    {pos: [5.6, .9, 10], view: [2.4, 10.5], ev: 0, title: ['黑底红像陶器', 'Red-figure pottery'], text: ['雅典陶器远销地中海各地。匠人在红色陶土上留出人物，背景涂成光亮的黑色，很多作品还有画家签名。', 'Athenian pottery sold all over the Mediterranean. Painters left figures in the red clay and filled the background glossy black, and some signed their work.']},
    {pos: [-3.1, 1.6, 14], view: [-1, 16.5], ev: 0, title: ['赫尔墨斯方碑', 'Herms'], text: ['方柱上一个胡须头像，立在路口和门前保平安。广场西北角的赫尔墨斯碑特别多。', 'A bearded head on a square pillar stood at crossroads and doors for luck. They clustered at one corner of the Agora.']},
    {pos: [0, 1.6, -31], view: [0, -26], ev: 0, title: ['公共喷泉屋', 'The fountain house'], text: ['引水管把泉水送到城里。打水多由妇女和奴隶承担，这里也是少有的妇女公开聊天场所。雅典的繁荣离不开奴隶劳动。', 'Pipes brought spring water into town. Women and enslaved people did most of the fetching. Athens’ prosperity rested partly on slave labour.']},
    {pos: [24, 9, -24], view: [3, -17], ev: 0, birdDist: 60, title: ['赫菲斯托斯神庙', 'Temple of Hephaestus'], text: ['俯瞰广场的多立克神庙，今天仍是希腊保存最完好的古典神庙之一。这里匠人多，供奉的正是工匠之神。', 'The Doric temple above the Agora is still one of the best preserved in Greece. Craftsmen worked nearby, and it honoured the god of crafts.']},
    {pos: [8, 30, -131], view: [7, -27], ev: 0, birdDist: 100, title: ['帕特农神庙', 'The Parthenon'], text: ['公元前 447–432 年建造，台基约 69.5 × 30.9 米，外圈 8 × 17 根柱子，柱高约 10.4 米。当年刚刚落成。', 'Built 447–432 BC: the platform is about 69.5 × 30.9 m, with 8 × 17 outer columns about 10.4 m tall. In 430 BC it was brand new.']},
  ],
  build,
};
