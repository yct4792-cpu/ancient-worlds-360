/* Ur, about 1800 BC: the narrow lanes excavated by Leonard Woolley, with the older ziggurat beyond. */
import {actor, water, hills} from '../kit.js';

const SKIN = ['#a86e45', '#96603c', '#b98058'], WOOL = ['#e6dcc2', '#c8a26a', '#a8603c', '#d6c49a', '#8d5a3a'];
const lane = z => z > 14 ? 0 : z > 0 ? 1.1 : z > -14 ? -.7 : 0;

function house(B, side, z, w, h) {
  const r = B.r, hw = 1.9, fx = lane(z) + side * hw, d = r.range(4.5, 6), cx = fx + side * d / 2;
  const top = r.pick(['#cbb08a', '#d8c29c', '#bd9a72', '#e0d0b0']);
  B.box('plaster', top, d, h, w, cx, 0, z);
  B.box('brick', '#a8704a', d + .08, 1.25, w + .08, cx, 0, z);
  for (const [bw, bd, ox, oz] of [[.3, w, -d / 2 + .15, 0], [.3, w, d / 2 - .15, 0], [d, .3, 0, -w / 2 + .15], [d, .3, 0, w / 2 - .15]]) B.box('mudbrick', '#b98f66', bw, .35, bd, cx + ox, h, z + oz);
  if (r() < .75) {
    const dz = z + r.range(-w / 4, w / 4);
    B.box('plain', '#24180e', .06, 1.85, .85, fx - side * .01, 0, dz);
    B.box('wood', '#7d5a36', .16, .18, 1.15, fx - side * .05, 1.85, dz);
    B.box('brick', '#946040', .35, .14, 1.1, fx - side * .18, 0, dz);
    if (r() < .5) B.jar('#b5653a', fx - side * .35, 0, dz + .9, .9);
  }
  if (r() < .35) B.box('plain', '#2c1c10', .05, .35, .35, fx - side * .01, h - .8, z + r.range(-w / 4, w / 4));
  if (r() < .5) B.mat_('#c9a35c', d * .5, w * .6, cx, h + .02, z);
  if (r() < .45) { B.jar('#a9582f', cx, h, z, .9); B.basket(cx + .5, h, z + .4, '#8a5a2a', 1); }
}

function ziggurat(B, x, z) {
  const skin = '#b8784a', dk = '#a3663d';
  B.taper('brick', skin, 62, 11, 44, 58, 40, x, 0, z);
  for (let i = -28; i <= 28; i += 4.6) { B.taper('brick', dk, 1.8, 10.4, 1.4, 1.8, .2, x + i, 0, z + 21.9 - .2); }
  B.taper('brick', '#c08250', 36, 6, 24, 34, 22, x, 11, z - 2);
  B.taper('brick', '#c98d58', 20, 4.4, 13, 19, 12, x, 17, z - 3);
  B.box('brick', '#3f7ea3', 9, 4.4, 7, x, 21.4, z - 3); B.box('paint', '#d5a437', 9.4, .4, 7.4, x, 25.8, z - 3); B.box('plain', '#2a1a10', 1.6, 2.6, .1, x, 21.4, z + .56);
  /* three great stairways meet at a gatehouse */
  B.stairs('brick', '#cf9a68', 6, .34, .62, 33, x, 0, z + 42.4);
  for (const s of [-1, 1]) for (let i = 0; i < 30; i++) B.box('brick', '#c89060', .86, .37 * (i + 1), 3.6, x + s * (28.5 - i * .85), 0, z + 23.8);
  B.box('brick', skin, 9, 4, 5, x, 11, z + 19.5); B.box('plain', '#2a1a10', 2.2, 3, .1, x, 11.2, z + 22.05);
}

function build(S) {
  const {group, B, updates} = S, r = B.r;
  B.box('dirt', '#c7a077', 220, 1, 112, 0, -1, -12);
  B.box('dirt', '#c7a077', 220, 1, 90, 0, -1, -120);
  for (const side of [-1, 1]) {
    let z = 34;
    while (z > -22.2) { const w = Math.max(1.6, Math.min(r.range(3.8, 5.6), z + 22.4)); const mid = z - w / 2; house(B, side, mid, w, r() < .55 ? r.range(4.6, 5.6) : r.range(2.9, 3.6)); z -= w; }
  }
  /* reed awning and a rope of washing over the lane */
  B.awning('#c2a06a', [lane(8) - 1.9, 3, 9.5], [lane(8) - 1.9, 3, 6], [lane(8) + 1.9, 2.8, 6], [lane(8) + 1.9, 2.8, 9.5], .2, 'thatch');
  B.beam('wood', '#7d5a36', [-2.6, 3.6, -7], [1.3, 3.5, -7], .025);
  B.awning('#a8603c', [-1.9, 3.55, -7], [-1.2, 3.55, -7], [-1.2, 2.6, -7], [-1.9, 2.6, -7], .05); B.awning('#e6dcc2', [-.7, 3.55, -7], [.4, 3.55, -7], [.4, 2.8, -7], [-.7, 2.8, -7], .05);
  /* the small neighbourhood chapel */
  B.box('paint', '#e8dcc0', 1.6, 2.2, .4, 4.2, 0, -23.4); B.box('plain', '#2a1a10', .8, 1.5, .1, 4.2, 0, -23.15); B.box('paint', '#3f7ea3', 1.8, .25, .5, 4.2, 2.2, -23.4);
  /* the square: tavern, scribe, traders */
  B.box('brick', '#c99a70', 24, .04, 16, -1, 0, -32);
  B.stall(-6, -28, Math.PI / 2, '#a8603c', [{jar: '#b5653a'}, {jar: '#8f4f31'}, {jar: '#c9874f'}]);
  B.stall(6.2, -31, -Math.PI / 2, '#3f6f8f', [{c: '#8a5a2a'}, {bread: '#d8a85c'}, {c: '#7d8f3a'}]);
  B.stall(-6.5, -36, Math.PI / 2, '#d9b45a', [{bolt: ['#e6dcc2', '#a8603c']}, {bolt: ['#3f6f8f', '#d6c49a']}]);
  B.jar('#b5653a', -2.6, 0, -29.5, 1.9);
  for (const a of [0, 2.1, 4.2]) B.beam('thatch', '#b9984e', [-2.6, 1.3, -29.5], [-2.6 + Math.cos(a) * .9, 1.15, -29.5 + Math.sin(a) * .9], .018);
  B.mat_('#c9a35c', 2.2, 2.4, 3.4, 0, -36); B.pile('#8a4a20', 2.9, 0, -36.4, 20, .1, .45); B.pile('#c9a23f', 4.1, 0, -35.5, 16, .1, .38);
  for (const [a, b] of [[8.5, -27], [9, -28], [-8.6, -31], [8.4, -36]]) B.basket(a, 0, b, '#c9a23f', 1.5);
  /* canal */
  B.box('brick', '#a8704a', 80, .35, .8, 0, -.1, -40.4); B.box('brick', '#a8704a', 80, .35, .8, 0, -.1, -51.6);
  group.add(water(120, 10.6, 0, .02, -46, '#4a8a82'));
  B.boat(-8, -.45, -44.5, .03, 6, '#b9924e'); B.boat(13, -.45, -47.5, -.05, 5, '#a9843f', '#e9dcb8');
  /* round coracle */
  B.lathe('thatch', '#6d5030', [[0, 0], [.8, .05], [1.15, .35], [1.2, .55], [1.05, .55]], 2.5, -.05, -46, 16);
  /* plank bridge */
  B.box('wood', '#9a7147', 3, .18, 12.4, -.2, .2, -46);
  for (const s of [-1, 1]) for (let zz = -41; zz >= -51; zz -= 2.5) B.cyl('wood', '#7d5a36', .07, .07, 1.2, -.2 + s * 1.45, 0, zz, 6);
  for (let i = 0; i < 22; i++) { const x = r.range(-45, 45); if (Math.abs(x) > 3) B.reeds(x, r.pick([-41.5, -50.6]), 14, .8); }
  /* sacred precinct wall and the ziggurat */
  for (const s of [-1, 1]) { B.box('mudbrick', '#b4895f', 40, 4.5, 2.4, s * 24, 0, -58); for (let x = 6; x <= 42; x += 3.4) B.box('mudbrick', '#a77d55', 1.4, 4.9, .8, s * x, 0, -56.7); }
  B.box('brick', '#a8704a', 2.6, 6.2, 3.4, -5.2, 0, -58); B.box('brick', '#a8704a', 2.6, 6.2, 3.4, 5.2, 0, -58); B.box('brick', '#946040', 13, 1.1, 3.4, 0, 6.2, -58);
  ziggurat(B, 0, -112);
  for (const [x, z, h] of [[-9, -25, 7], [10, -39, 6.5], [-11, -39, 7.4], [11, -24.5, 6], [-18, -53, 7], [17, -54, 8], [-30, -44, 6], [28, -36, 7], [-14, 10, 6.6], [13, 4, 7], [-13, -15, 7.2], [14, -12, 6], [33, -70, 8], [-36, -68, 7], [-45, -100, 8], [46, -98, 7]]) B.palm(x, z, h, r.range(.3, 1));
  for (let i = 0; i < 10; i++) B.crop(r.range(18, 60) * r.pick([-1, 1]), r.range(-52, -20), 7, 5, '#b9a23f', .8);
  hills(group, {r: 480, n: 26, h: [8, 18], color: '#c2a07a', seed: 4});

  const who = (spec, o) => updates.push(actor(group, {skin: r.pick(SKIN), hair: '#140d08', top: r.pick(WOOL), bottom: r.pick(WOOL), ...spec}, o));
  const man = {dress: 'robe', beard: '#140d08'}, man2 = {dress: 'kilt', top: undefined}, wom = {dress: 'long', hat: 'veil'};
  who({...wom, carry: 'jar'}, {path: [[0, 27], [0, 15], [1.1, 9], [1.1, 1], [-.7, -5], [-.7, -13], [.3, -26]], phase: .1});
  who({...man2, carry: 'sack'}, {path: [[-.5, -30], [-.4, -12], [1.6, 4], [.5, 18]], phase: .35});
  who({...man2, carry: 'bales'}, {path: [[0, -24], [-.2, -38], [-.2, -53]], phase: .6, speed: .7});
  who({...man, carry: 'staff'}, {path: [[2.8, -27], [-2, -33], [3, -38]], speed: .6, phase: .2});
  who({dress: 'tunic', child: true}, {path: [[-1, 24], [1, 16], [1.6, 6], [0, 13]], speed: 2.1});
  who(man, {at: [-4.8, -28.2], face: Math.PI / 2, work: 'talk'}); who(man2, {at: [-1.7, -29.7], pose: 'sit', face: -1.7}); who(man, {at: [-2.9, -30.7], pose: 'sit', face: .2, phase: .5});
  who(wom, {at: [7.4, -31], face: -Math.PI / 2, work: 'talk', phase: .4}); who(man, {at: [4.8, -30.6], face: Math.PI / 2, work: 'talk'});
  who(wom, {at: [4.7, -36.4], pose: 'sit', face: -Math.PI / 2, work: 'talk'}); who(wom, {at: [-7.8, -36], face: Math.PI / 2, phase: .8});
  /* the scribe with a clay tablet */
  who({dress: 'robe', hair: null}, {at: [3.3, -25.2], pose: 'sit', face: -.6, work: 'write'}); B.box('soft', '#b98a62', .24, .06, .32, 3, .52, -24.8, -.6);
  B.pile('#b98a62', 4, 0, -25.4, 10, .09, .25, .5);
  who(man2, {at: [-6, -41.6], face: Math.PI, work: 'wave'});
  B.beast('donkey', -1.6, -22, 1.6); B.beast('sheep', 2, -40, 2.5); B.beast('sheep', 2.8, -39, 3.4); B.beast('goat', -3.6, -39.2, .4); B.beast('dog', -1.1, 21, -1.2); B.beast('sheep', -8, -25, .3);
}

export default {
  id: 'meso',
  place: ['乌尔城的居民巷子', 'A lane in the city of Ur'], when: ['约公元前 1800 年（古巴比伦时期）', 'about 1800 BC (Old Babylonian period)'],
  note: ['巷子的宽度、弯折和砖墙依据伍利在乌尔的发掘；远处的塔庙建于约公元前 2100 年，今天只有底层保存较好，上面两层和神庙是学者的复原推测。颜色、摊位和运河位置是合理想象。', 'The narrow bent lanes and brick walls follow Woolley’s excavations at Ur. The ziggurat beyond was built about 2100 BC; only its lowest stage survives well, so the upper stages and shrine are scholarly reconstruction. Colours, stalls and the exact line of the canal are informed guesswork.'],
  sky: {top: '#4a86c8', horizon: '#efdcb6', sun: [-.4, .65, .55], fog: '#e8d2ac', fogDensity: .0024, hemiGround: '#b08a5c', hemi: 1.6},
  start: {x: 0, z: 27, yaw: 0}, shot: {x: 0, z: -22.5, yaw: 0, pitch: .1},
  walk: [[-1.5, 1.5, 13.5, 33], [-.4, 2.6, 0, 14.5], [-2.2, .8, -14, 1], [-1.3, 1.3, -24, -13], [-8, 8, -39.6, -23.5], [-1.4, 1, -55, -39]],
  blocks: [[-7, -5, -29.4, -26.6], [5.2, 7.2, -32.4, -29.6], [-7.6, -5.6, -37.4, -34.6], [-3.3, -1.9, -30.3, -28.8], [2.2, 4.6, -37.4, -34.8]],
  path: [[0, 27], [0, 16], [1.1, 9], [1.1, 1], [-.7, -5], [-.7, -13], [0, -20], [0, -27], [1, -33], [-.2, -40], [-.2, -53]],
  bird: {target: [0, 6, -52], dist: 130, yaw: .65, pitch: .52}, shadow: 75, shadowAt: [0, -30],
  spots: [
    {pos: [-1.9, 2.4, 20], view: [.6, 23.5], ev: 0, title: ['朝内开的房子', 'Houses that face inward'], text: ['临街几乎没有窗户。房间围着中间的小院子采光通风，对外只留一扇窄门，又凉快又安全。下部常用烧砖防潮，上部用便宜的泥砖。', 'Streets saw almost no windows. Rooms opened onto an inner courtyard, with one narrow door outside: cool and secure. Baked brick at the foot kept out damp; cheaper mud brick went above.']},
    {pos: [-2.6, 1.6, -29.5], view: [.6, -27.5], ev: 0, title: ['用吸管喝啤酒', 'Beer through a straw'], text: ['啤酒用大麦酿造，里面有渣，人们围着一个大罐用长吸管喝。印章图案和实物吸管头都有发现。', 'Barley beer was thick with husks, so people drank it from a shared jar through long straws. Seal pictures and metal straw tips survive.']},
    {pos: [3, .9, -24.8], view: [.8, -27], ev: 0, title: ['泥板上的楔形文字', 'Cuneiform on clay'], text: ['书吏用芦苇笔在湿泥板上压出楔形符号，记账、写合同、写信。考古学家已经找到数十万块泥板，是我们了解这里的最大来源。', 'Scribes pressed wedge shapes into damp clay with a reed: accounts, contracts, letters. Hundreds of thousands of tablets have been found, our best window on this world.']},
    {pos: [4.2, 2.3, -23.4], view: [1.8, -26], ev: 0, title: ['街角小神龛', 'A corner chapel'], text: ['伍利在住宅区里发现过嵌在房屋之间的小祠堂。每个人也有自己的“个人神”，像守护者一样替他向大神说情。', 'Woolley found small chapels tucked among the houses. People also had a “personal god” who spoke for them to the great gods.']},
    {pos: [2.5, .6, -46], view: [0, -41], ev: 0, title: ['运河与圆筐船', 'Canals and coracles'], text: ['两河下游几乎不下雨，农业全靠运河灌溉。芦苇编成、涂沥青的圆筐船在伊拉克一直用到 20 世纪。', 'Southern Iraq gets little rain, so farming depended on canals. Round reed boats sealed with bitumen were still used in Iraq in the 20th century.']},
    {pos: [0, 24, -112], view: [0, -52], ev: 1, birdDist: 110, title: ['乌尔大塔庙', 'The ziggurat of Ur'], text: ['约公元前 2100 年乌尔纳姆王开始建造，献给月神南纳。底座约 64 × 45 米，三条大阶梯汇合。它不是陵墓，而是把神庙高高托起的实心平台。总高和顶部样子是复原推测。', 'Begun about 2100 BC by King Ur-Nammu for the moon god Nanna. The base is about 64 × 45 m, with three great stairways. It was not a tomb but a solid platform lifting a shrine. Its full height and summit are reconstructed.']},
  ],
  build,
};
