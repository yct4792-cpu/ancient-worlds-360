/* A Roman street about AD 100, after Pompeii and Ostia. */
import {actor, statue, hills, water} from '../kit.js';
import {doric, temple} from './greece.js';

const SKIN = ['#c08a62', '#a8714c', '#cc9a72', '#8a5a3c'], CLOTH = ['#efe9da', '#a9432f', '#7a6248', '#b9883a', '#5c6f86', '#d8c9a4'];

/* a multi-storey block with shops below; side -1 is the left of the street */
function insula(B, side, z, w, floors) {
  const r = B.r, fx = side * 5, d = 7, cx = side * (5 + d / 2), h = 3.4 + (floors - 1) * 2.7;
  const wall = r.pick(['#d9a066', '#e6c79a', '#c96f4a', '#eadbc0', '#cf8a55']);
  B.box('plaster', wall, d, h, w, cx, .28, z);
  B.box('brick', '#b4694a', d + .1, 1, w + .1, cx, .28, z);
  /* shop openings with wooden shutters and a painted sign */
  const n = Math.max(1, Math.round(w / 3.4)), bw = w / n;
  for (let i = 0; i < n; i++) {
    const sz = z - w / 2 + bw * (i + .5);
    B.box('plain', '#261710', .06, 2.5, bw * .66, fx - side * .01, .28, sz);
    B.box('wood', '#7d5a36', .18, .22, bw * .8, fx - side * .06, 2.78, sz);
    for (let k = 0; k < 3; k++) B.box('wood', '#8a6238', .06, 2.45, .16, fx - side * .05, .3, sz - bw * .3 + k * .17);
    B.box('paint', r.pick(['#8f2f22', '#2f5a4a', '#e8dcc0']), .05, .34, bw * .55, fx - side * .03, 3.08, sz);
    if (r() < .6) B.jar('#b5653a', fx - side * .45, .28, sz + bw * .2, r.range(.8, 1.2));
    if (r() < .4) B.basket(fx - side * .5, .28, sz - bw * .1, r.pick(['#8a3a2a', '#7d8f3a', '#c9a23f']), 1.1);
  }
  for (let f = 1; f < floors; f++) {
    const y = .28 + 3.4 + (f - 1) * 2.7;
    B.box('soft', '#d8ccb0', .14, .14, w, fx - side * .07, y, z);
    for (let k = -w / 2 + 1; k < w / 2 - .6; k += 1.7) {
      B.box('plain', '#33241a', .05, 1.2, .75, fx - side * .01, y + .8, z + k);
      B.box('wood', r.pick(['#8a5a34', '#4f6f6a', '#9a4a34']), .07, 1.2, .3, fx - side * .05, y + .8, z + k + (r() < .5 ? -.24 : .24));
      B.box('soft', '#e8dcc0', .16, .1, .95, fx - side * .06, y + .7, z + k);
    }
    if (f === 1 && r() < .65) {
      B.box('wood', '#7d5a36', 1.1, .14, w - .4, fx - side * .55, y, z);
      for (let k = -w / 2 + .35; k <= w / 2 - .35; k += .5) B.box('wood', '#8a6238', .06, .8, .06, fx - side * 1.06, y + .14, z + k);
      B.box('wood', '#8a6238', .09, .09, w - .4, fx - side * 1.06, y + .94, z);
      for (let k = -w / 2 + .6; k < w / 2; k += 2.2) B.beam('wood', '#7d5a36', [fx, y - .7, z + k], [fx - side * .9, y, z + k], .07);
      if (r() < .7) B.awning(r.pick(['#a9432f', '#d8c9a4', '#5c6f86']), [fx - side * 1.08, y + .9, z - .6], [fx - side * 1.08, y + .9, z + .6], [fx - side * 1.1, y + .2, z + .6], [fx - side * 1.1, y + .2, z - .6], .03);
    }
  }
  B.gable('tile', '#c2603c', w, d, 1.3, cx, h + .28, z, Math.PI / 2, .45);
  B.gableEnds('plaster', wall, w, d, 1.3, cx, h + .28, z, Math.PI / 2);
}

function build(S) {
  const {group, B, updates} = S, r = B.r;
  B.box('dirt', '#c2a780', 220, 1, 220, 0, -1.02, -40);
  /* sunken carriageway of big basalt blocks, raised pavements, stepping stones */
  B.box('cobble', '#6e6c70', 5.6, .04, 74, 0, 0, -3);
  for (const s of [-1, 1]) { B.box('ashlar', '#b9b0a0', 2.2, .28, 74, s * 3.9, 0, -3); B.box('ashlar', '#8f887c', .3, .34, 74, s * 2.82, 0, -3); }
  for (const z of [17, -6]) for (const x of [-1.5, 0, 1.5]) B.box('ashlar', '#9a948a', .95, .32, .6, x, 0, z);
  for (const s of [-1, 1]) {
    let z = 34;
    const list = s < 0 ? [[7, 3], [6, 4], [8, 2], [7, 4], [6.5, 3], [7, 3]] : [[6, 4], [7, 3], [6.5, 3], [8, 4], [7, 2], [6, 4]];
    for (const [w, f] of list) { insula(B, s, z - w / 2, w, f); z -= w + .1; }
  }
  /* thermopolium: a counter with sunken jars, facing the pavement */
  const tx = -4.55;
  B.box('plaster', '#e6d7bd', .8, 1, 3.4, tx, .28, 7); B.box('paint', '#a5452f', .82, .35, 3.42, tx, .55, 7); B.box('ashlar', '#d8d2c4', 1, .12, 3.6, tx, 1.28, 7);
  for (const k of [-1.1, 0, 1.1]) { B.cyl('soft', '#b5653a', .26, .26, .05, tx, 1.4, 7 + k, 14); B.cyl('plain', '#2a170c', .19, .19, .02, tx, 1.46, 7 + k, 14); }
  B.awning('#a9432f', [-5, 3, 5.2], [-5, 3, 8.8], [-3.4, 2.6, 8.8], [-3.4, 2.6, 5.2], .12);
  /* fountain at the kerb */
  B.box('ashlar', '#a9a294', 1.5, .85, 1.8, 3.4, 0, -10); B.box('plain', '#4f93a3', 1.2, .03, 1.5, 3.4, .86, -10); B.box('ashlar', '#bdb6a8', .5, 1.5, .5, 3.9, 0, -10); B.ball('soft', '#bdb6a8', .24, 3.82, 1.38, -10);
  B.beam('plain', '#bfe3ee', [3.65, 1.3, -10], [3.25, .88, -10], .035);
  /* the forum end: temple on a high podium, columns, arch of the aqueduct */
  B.box('ashlar', '#cdc3b0', 40, .3, 22, 0, -.02, -52);
  B.box('ashlar', '#d8d0bf', 15, 2.6, 10, 0, 0, -60); B.stairs('ashlar', '#cdc3b0', 9, .325, .42, 8, 0, 0, -51.6);
  temple(B, 0, 1.75, -60.5, 6, 4, 2.3, 6.4, .46, '#f0eadc', '#c2603c');
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { doric(B, s * 14, .28, -43 - k * 3.4, 4.6, .34, '#e6dfcf'); }
  for (const s of [-1, 1]) B.box('soft', '#e6dfcf', .8, .55, 18.4, s * 14, 4.88, -51.5);
  B.box('ashlar', '#d8d0bf', 2, 1.6, 3.4, -6.5, 0, -47);
  statue(group, {spec: {dress: 'toga', top: '#888888', bottom: '#888888', head: '02'}, at: [-6.5, 1.6, -47], face: .35, scale: 1.45, color: '#8f7a4a', metal: .55, rough: .45, raise: true});
  /* aqueduct marching across the back */
  for (let i = -13; i <= 13; i++) {
    const x = i * 6.4;
    B.box('brick', '#c98c66', 1.7, 9, 2.4, x, 0, -96);
    for (let k = 0; k < 9; k++) { const a = (k + .5) / 9 * Math.PI, cx = x + 3.2, R = 2.55; B.box('brick', '#bb7c58', .95, .7, 2.4, cx - Math.cos(a) * R, 9 + Math.sin(a) * R - .35, -96, 0, 0, Math.PI / 2 - a); }
    B.box('brick', '#c98c66', 6.4, 1.3, 2.4, x + 3.2, 11.7, -96);
    B.box('brick', '#d29a74', 6.4, 1.3, 2, x + 3.2, 13, -96); B.box('ashlar', '#cdc3b0', 6.45, .3, 2.6, x + 3.2, 14.3, -96);
  }
  for (const [x, z, h] of [[-19, -46, 9], [-22, -55, 10], [19, -48, 9], [23, -60, 11], [-12, -72, 8], [13, -74, 9], [-30, -30, 8], [31, -20, 9], [-27, -68, 8]]) B.cypress(x, z, h);
  for (let i = 0; i < 60; i++) { const x = r.range(-110, 110), z = r.range(-160, -108); B.tree(x, z, r.range(3, 6), r.pick(['#6f8448', '#86935a'])); }
  hills(group, {r: 430, n: 28, h: [22, 50], color: '#a3a37e', green: '#6f8655', seed: 21});
  B.cart(1, -20, Math.PI / 2, {solid: false, ox: true, load: '#b5653a'});

  const who = (spec, o) => updates.push(actor(group, {skin: r.pick(SKIN), hair: r.pick(['#2a1a10', '#140d08', '#5a3a20']), top: r.pick(CLOTH), bottom: r.pick(CLOTH), shoe: '#6a3f24', ...spec}, o));
  const toga = {dress: 'toga', top: '#efe9da', bottom: '#efe9da', drape: '#e4dcc8'}, lad = {dress: 'tunic'}, wom = {dress: 'long', hat: 'bun'};
  who(toga, {path: [[3.8, 24], [3.8, -36]], speed: .65, y: .28, phase: .2});
  who({...wom, carry: 'basket'}, {path: [[-3.7, -34], [-3.7, 2]], y: .28, phase: .6});
  who({...lad, carry: 'sack'}, {path: [[-1.2, -36], [-1.4, 28]], phase: .15});
  who({...lad, carry: 'jar'}, {path: [[1.6, 30], [1.8, -14]], phase: .7});
  who({...lad, carry: 'bales'}, {path: [[-3.6, 30], [-3.6, 11]], y: .28, speed: .6});
  who({...lad, child: true}, {path: [[1.4, 18], [-1, 8], [1.8, -2], [-1.6, 12]], speed: 2.3});
  who(wom, {at: [-5.0, 7.4], face: Math.PI / 2, work: 'talk', y: .28}); who(lad, {at: [-3.5, 6.6], face: -Math.PI / 2, work: 'talk', y: .28, phase: .4}); who(lad, {at: [-3.4, 8.2], face: -2, y: .28, phase: .8});
  who({...wom, carry: 'jar'}, {at: [2.4, -9.4], face: Math.PI / 2}); who(wom, {at: [3.4, -8.4], face: Math.PI, work: 'talk', y: .28});
  who({...lad, top: '#8d3a2c', bottom: '#8d3a2c', hat: 'cap', hatColor: '#a9a9a9', hair: null, carry: 'staff'}, {at: [4.2, -38], face: -.4});
  who(toga, {at: [-2, -46], face: .3, work: 'talk'}); who(toga, {at: [-.6, -46.4], face: -.6, phase: .5, work: 'talk'});
  who(lad, {at: [3.9, 20], face: -Math.PI / 2, work: 'hammer', y: .28}); B.box('wood', '#8a6238', .5, .65, .9, 3.2, .28, 20);
  B.beast('dog', 3.6, 10, 1.9, .28); B.beast('donkey', -1.6, -40, .2);
}

export default {
  id: 'rome',
  place: ['罗马城镇的商业街', 'A Roman shopping street'], when: ['约公元 100 年（帝国盛期）', 'about AD 100 (the High Empire)'],
  note: ['铺石路面、踏脚石、柜台小吃店、多层公寓和高架水道都有实物遗存（庞贝、奥斯提亚、罗马）。这条街把几处特征放在一起，楼的高度、颜色、招牌和神庙位置是合理想象。', 'Paved road, stepping stones, snack counters, apartment blocks and aqueducts all survive (Pompeii, Ostia, Rome). This street brings them together; building heights, colours, signs and the temple’s position are informed guesswork.'],
  sky: {top: '#3c86d4', horizon: '#dfe9ee', sun: [-.35, .7, .55], fog: '#dbe3e4', fogDensity: .002, hemiGround: '#a88a68', hemi: 1.6},
  start: {x: .4, z: 28, yaw: 0}, shot: {x: .7, z: 14, yaw: .07, pitch: .12},
  floor: (x, z) => (z > -40 && Math.abs(x) > 2.75 && Math.abs(x) < 5) ? .28 : 0,
  walk: [[-4.6, 4.6, -41, 33], [-13, 13, -50.5, -40]],
  blocks: [[-5.2, -3.9, 5.1, 8.9], [2.6, 4.2, -11, -9], [-.2, 2.2, -23.6, -18.6], [-7.6, -5.4, -48.8, -45.2]],
  path: [[.4, 28], [-.6, 17], [-3.2, 12], [-3.2, 3], [0, -2], [.8, -14], [-1.6, -20], [0, -30], [0, -44], [0, -49]],
  bird: {target: [0, 2, -30], dist: 100, yaw: .6, pitch: .66}, shadow: 75, shadowAt: [0, -20],
  spots: [
    {pos: [-4.5, 1.6, 7], view: [-1.4, 10], ev: 0, title: ['快餐柜台', 'The snack counter'], text: ['庞贝的“热饮店”（thermopolium）把大陶罐嵌在石台里卖熟食和酒。很多住公寓的人家里不方便开火。', 'A thermopolium, as at Pompeii, sold hot food and wine from big jars set into the counter. Many flat dwellers had little means to cook at home.']},
    {pos: [0, .5, 17], view: [-.4, 21.5], ev: 0, title: ['踏脚石', 'Stepping stones'], text: ['街上会积污水和牲畜粪便，行人踩着石头过街，不用弄脏脚；石头之间的空隙刚好让车轮通过。', 'Streets carried waste water and dung. People crossed on raised stones, and the gaps let cart wheels through.']},
    {pos: [5, 6, -6], view: [-1, 0], ev: 0, title: ['公寓楼（insula）', 'Apartment blocks'], text: ['底层开店，楼上住人，越高越便宜也越危险。火灾和倒塌很常见，奥古斯都等皇帝因此限制楼高。', 'Shops below, homes above; higher floors were cheaper and riskier. Fire and collapse were common, and emperors from Augustus limited building height.']},
    {pos: [3.4, 1.4, -10], view: [0, -6.5], ev: 0, title: ['街头喷泉', 'The street fountain'], text: ['高架水道把山里的水引进城，街角喷泉日夜流淌，多余的水冲洗街道和下水道。', 'Aqueducts brought hill water into town. Corner fountains ran day and night, and the overflow flushed streets and drains.']},
    {pos: [1, 1.6, -20], view: [-1.8, -16], ev: 1, title: ['货车白天受限', 'Carts and curfews'], text: ['凯撒时代起，罗马城白天限制大多数货车通行，运货集中在夜里。这条规定针对首都，其他城镇不一定一样。', 'From Julius Caesar’s time most goods carts were barred from Rome by day, so deliveries rumbled at night. That rule was for the capital, not necessarily other towns.']},
    {pos: [0, 9, -60], view: [0, -43], ev: 0, birdDist: 55, title: ['神庙与广场', 'Temple and forum'], text: ['高台、正面台阶、前排深柱廊是罗马神庙的特点。广场是办事、打官司和公开演说的中心。', 'A high podium, front stairs and a deep porch mark a Roman temple. The forum was the place for business, law courts and speeches.']},
    {pos: [20, 12, -96], view: [10, -48], ev: 0, birdDist: 70, title: ['高架水道', 'The aqueduct'], text: ['靠很小而稳定的坡度让水自流几十公里。大部分水道其实埋在地下，只有跨过低地时才用拱桥。', 'A tiny, steady slope carried water by gravity for many kilometres. Most of the route ran underground; arches were only for crossing low ground.']},
  ],
  build,
};
