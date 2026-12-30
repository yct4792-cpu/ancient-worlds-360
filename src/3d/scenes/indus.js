/* Mohenjo-daro about 2500 BC: brick streets, covered drains, wells and the Great Bath. */
import {actor, hills, water} from '../kit.js';

const SKIN = ['#96603c', '#86522f', '#a86e45'], CLOTH = ['#e9e0c8', '#a8432f', '#c9954a', '#6f7f8a', '#e9e0c8'];
const BRICK = ['#b56a47', '#c07550', '#ad6040', '#bd7a55'];
/* floor height: the citadel mound at the north end is reached by a ramp */
const floor = (x, z) => z < -36 ? 2.4 : z < -24 ? (-24 - z) / 12 * 2.4 : 0;

function block(B, x, z, w, d, h) {
  const r = B.r;
  B.box('brick', r.pick(BRICK), w, h, d, x, 0, z);
  for (const [bw, bd, ox, oz] of [[.34, d, -w / 2 + .17, 0], [.34, d, w / 2 - .17, 0], [w, .34, 0, -d / 2 + .17], [w, .34, 0, d / 2 - .17]]) B.box('brick', '#a85c3e', bw, .45, bd, x + ox, h, z + oz);
  B.box('dirt', '#c09068', w - .5, .05, d - .5, x, h, z);
  if (r() < .5) B.box('brick', r.pick(BRICK), w * .4, 2, d * .45, x + Math.sign(x) * w * .25, h, z - d * .2);
  if (r() < .6) B.jar('#b5653a', x - Math.sign(x) * (w / 2 - .8), h, z + d * .25, 1);
  if (r() < .5) B.awning(r.pick(['#d8c49a', '#a8432f']), [x - 1, h + 1.7, z - 1], [x + 1, h + 1.7, z - 1], [x + 1, h + 1.6, z + 1], [x - 1, h + 1.6, z + 1], .15);
}

function build(S) {
  const {group, B, updates} = S, r = B.r;
  B.box('dirt', '#c79f76', 220, 1, 220, 0, -1.02, -30);
  B.box('dirt', '#b08a64', 7.4, .02, 62, 0, 0, 7);
  /* the blocks: blank walls on the main street, doors in the side lanes */
  for (const s of [-1, 1]) {
    let z = 34;
    for (const len of [13, 15, 14, 11]) {
      const zc = z - len / 2, h = r.range(3.5, 4.6);
      block(B, s * 7.6, zc, 6.6, len, h);
      block(B, s * 15.8, zc, 7.4, len, r.range(3, 5));
      /* one small drain chute through the wall */
      B.box('brick', '#8a4a30', .3, .5, .35, s * 4.22, 1.1, zc + r.range(-3, 3));
      z -= len + 2.4;
      if (z > -26) {
        const lz = z + 1.2;
        B.box('plain', '#24150c', .9, 1.9, .06, s * 5.6, 0, lz + 1.22); B.box('wood', '#7d5a36', 1.2, .16, .14, s * 5.6, 1.9, lz + 1.18);
        B.jar('#a9582f', s * 8.4, 0, lz + .7, 1.1);
      }
    }
  }
  /* the covered drain with a few lids lifted */
  for (const s of [-1, 1]) {
    B.box('brick', '#8f5238', .2, .16, 58, s * 3.05, 0, 6); B.box('brick', '#8f5238', .2, .16, 58, s * 3.75, 0, 6);
    let i = 0;
    for (let z = 34; z > -22; z -= .75, i++) { if (i % 13 === 6) { B.box('plain', '#3a4a46', .5, .03, .72, s * 3.4, .02, z); B.box('brick', '#a85c3e', .55, .1, .7, s * 2.65, 0, z + .2, .5); } else B.box('brick', '#b56a47', .7, .06, .72, s * 3.4, .14, z); }
  }
  /* public well with its brick collar */
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; B.box('brick', '#b56a47', .34, .75, .28, -2.2 + Math.cos(a) * .85, 0, 6 + Math.sin(a) * .85, -a); }
  B.cyl('plain', '#1c2d33', .72, .72, .02, -2.2, .4, 6, 18);
  for (const s of [-1, 1]) B.beam('wood', '#7d5a36', [-2.2 + s * 1, 0, 6], [-2.2 + s * 1, 1.9, 6], .07); B.beam('wood', '#7d5a36', [-3.3, 1.85, 6], [-1.1, 1.85, 6], .06); B.beam('cloth', '#d8c49a', [-2.2, 1.85, 6], [-2.2, .9, 6], .015); B.pot('#b5653a', -2.2, .6, 6, .9);
  /* craft stalls */
  B.stall(2.1, 14, -Math.PI / 2, '#d8c49a', [{c: '#b8392b'}, {c: '#2f7fa0'}, {c: '#e9e0c8'}], {w: 2});
  B.stall(2.1, -8, -Math.PI / 2, '#a8432f', [{jar: '#b5653a'}, {jar: '#8f4f31'}, {jar: '#c9874f'}], {w: 2});
  B.mat_('#c9a35c', 1.8, 2, -2, 0, -12); B.pile('#e9e0c8', -2.4, 0, -12.3, 16, .09, .35); B.pile('#8d7a3f', -1.6, 0, -11.5, 14, .09, .3);
  /* ramp and citadel platform */
  for (let i = 0; i < 24; i++) B.box('brick', '#ad6a4a', 8, floor(0, -24.25 - i * .5) , .5, 0, 0, -24.25 - i * .5);
  for (const s of [-1, 1]) B.taper('brick', '#a45f42', 20, 2.4, 40, 19, 40, s * 13.5, 0, -56);
  B.box('brick', '#b8765a', 8, 2.38, 40, 0, 0, -56);
  /* the Great Bath: a sunk tank ringed by a colonnade (sides raised so it reads at street level) */
  const Y = 2.4, cz = -48;
  B.box('brick', '#c58a68', 11, .1, 16, 0, Y - .05, cz);
  for (const [w, d, ox, oz] of [[.55, 12.6, -3.8, 0], [.55, 12.6, 3.8, 0], [8.1, .55, 0, -6.3], [8.1, .55, 0, 6.3]]) B.box('brick', '#9c5a40', w, .42, d, ox, Y, cz + oz);
  group.add(water(7.1, 12, 0, Y + .12, cz, '#2f7f86'));
  for (let i = 0; i < 4; i++) B.box('brick', '#b56a47', 2.4, .09 * (4 - i), .34, 0, Y, cz + 5.9 - i * .3);
  for (const s of [-1, 1]) for (let k = -7.4; k <= 7.4; k += 2.47) { B.box('brick', '#a85c3e', .55, 2.6, .55, s * 5.6, Y, cz + k); }
  for (const s of [-1, 1]) { B.box('wood', '#8a6238', .75, .3, 15.6, s * 5.6, Y + 2.6, cz); B.box('brick', '#b56a47', 1.4, 3.4, 17, s * 7.4, Y, cz); }
  B.box('brick', '#b56a47', 13, 3.4, .9, 0, Y, -57.4);
  for (const x of [-3, 0, 3]) B.box('plain', '#24150c', 1.2, 2.2, .06, x, Y, -56.92);
  block(B, -16, -52, 9, 13, 6); block(B, 16, -52, 9, 13, 6);
  B.box('brick', '#a85c3e', 18, 4, 9, 0, Y, -68); for (let x = -7.5; x <= 7.5; x += 3) B.box('brick', '#8f5238', 1.6, 1.4, 9.2, x, Y + 4, -68);
  /* lower town to the horizon, fields, river */
  for (let i = 0; i < 90; i++) { const x = r.range(26, 90) * r.pick([-1, 1]), z = r.range(-90, 40); B.box('brick', r.pick(BRICK), r.range(5, 9), r.range(2.6, 4.6), r.range(5, 9), x, 0, z); }
  for (let i = 0; i < 12; i++) B.crop(r.range(-60, 60), r.range(-140, -95), 14, 10, '#b9a84a', .9);
  group.add(water(500, 40, 0, .05, -175, '#5a9a9a'));
  for (const [x, z] of [[-13, 40], [12, 41], [-23, -30], [22, -18], [-24, 14], [23, 20], [-12, -72], [13, -74], [-30, -60], [31, -55]]) B.tree(x, z, r.range(5, 6.5), '#6f8c42');
  B.tree(2.6, 26, 5, '#7a9446');
  hills(group, {r: 470, n: 24, h: [8, 20], color: '#c2a580', seed: 8});
  B.cart(1, -17, Math.PI / 2, {solid: true, load: '#b5653a'}); B.cart(-1.4, 25, -Math.PI / 2, {solid: true, load: '#c79a55'});

  const who = (spec, o) => updates.push(actor(group, {skin: r.pick(SKIN), hair: '#140d08', bottom: r.pick(CLOTH), ...spec}, o));
  const man = {dress: 'kilt', beard: '#140d08', sash: '#a8432f'}, wom = {dress: 'long', hat: 'bun', sash: '#c9954a'};
  who({...wom, top: '#c9954a', carry: 'jar'}, {path: [[-1.4, 4.5], [-1, -10], [-1.4, -24]], phase: .1});
  who({...man, carry: 'bales'}, {path: [[1, 30], [.6, -4]], phase: .5});
  who({...man, carry: 'sack'}, {path: [[-.6, -22], [-.4, 20]], phase: .25});
  who({...wom, carry: 'basket', top: '#e9e0c8'}, {path: [[.8, -22], [1, -6], [.6, 10]], speed: .6, phase: .7});
  who({...man, child: true, beard: null}, {path: [[1, 22], [-1, 14], [1.4, 9], [-.8, 18]], speed: 2.2});
  who({...wom, top: '#e9e0c8'}, {at: [-3.2, 6.9], face: 2.2, work: 'talk'}); who({...wom, top: '#a8432f', carry: 'jar'}, {at: [-1.3, 7], face: -2.4});
  who({...man, top: '#e9e0c8'}, {at: [2.9, 14], face: -Math.PI / 2, work: 'write'}); who(wom, {at: [.9, 13.6], face: Math.PI / 2, work: 'talk'});
  who(man, {at: [2.9, -8], face: -Math.PI / 2, work: 'talk'});
  who({...man}, {at: [-2.6, -12.4], pose: 'sit', face: Math.PI / 2, work: 'write'});
  who(man, {at: [-4.6, -44], face: Math.PI / 2, y: 2.4, work: 'talk'});
  who({...wom, top: '#e9e0c8'}, {path: [[4.6, -40], [4.6, -54]], y: 2.4, speed: .5});
  B.beast('ox', -5.4, 34.5, -.2); B.beast('dog', 1.8, 2, 2.2); B.beast('goat', -2.6, -20, .6);
}

export default {
  id: 'indus',
  place: ['摩亨佐达罗的大街', 'A main street in Mohenjo-daro'], when: ['约公元前 2500 年', 'about 2500 BC'],
  note: ['规整的街道、标准化烧砖、带盖排水沟、水井和大浴池都有清楚的发掘证据。房屋上层、屋顶、摊位和衣服是推测。印度河文字至今未能解读，所以这里没有任何人名和故事。大浴池在卫城高地上，高地做了压缩。', 'Planned streets, standard baked bricks, covered drains, wells and the Great Bath are clearly excavated. Upper floors, roofs, stalls and clothing are inferred. The Indus script is still undeciphered, so no names or stories are known. The citadel mound holding the Bath is compressed.'],
  sky: {top: '#4a8fd0', horizon: '#eddab8', sun: [.38, .68, .52], fog: '#e6d0ac', fogDensity: .0022, hemiGround: '#b0845c', hemi: 1.55},
  floor, start: {x: 0, z: 29, yaw: 0}, shot: {x: .8, z: 15, yaw: .04, pitch: .08},
  walk: [[-2.7, 2.7, -38, 32], [-5, 5, -41.4, -36], [-5, -4.3, -55.6, -41], [4.3, 5, -55.6, -41], [-5, 5, -56.4, -55]],
  blocks: [[-3.3, -1.1, 4.9, 7.1], [1.2, 2.7, 12.8, 15.2], [1.2, 2.7, -9.2, -6.8], [-.2, 2.2, -20.8, -15.4], [-2.6, -.2, 22.4, 27.6]],
  path: [[0, 29], [1, 20], [0, 11], [.6, 5], [0, -3], [-.8, -13], [-1.6, -20], [0, -25], [0, -38], [-4.6, -41], [-4.6, -55], [0, -55.6]],
  bird: {target: [0, 2, -28], dist: 95, yaw: .5, pitch: .7}, shadow: 75, shadowAt: [0, -18],
  spots: [
    {pos: [3.4, .3, 20], view: [.8, 23.4], ev: 0, title: ['带盖的排水沟', 'Covered drains'], text: ['房屋的污水经小沟流进街边砖砌下水道，上面盖砖，留有检查口清理淤泥。四千多年前这样的系统很罕见。', 'House waste water ran into brick drains along the street, covered and with inspection points for clearing sludge. Such a system was very unusual over 4,000 years ago.']},
    {pos: [-2.2, 1.2, 6], view: [.6, 9], ev: 0, title: ['水井', 'Wells'], text: ['城里发现数百口砖井，很多人家自己就有。井圈用楔形砖砌成，几百年不塌。', 'Hundreds of brick wells have been found, many private. Wedge-shaped bricks locked the shafts firm for centuries.']},
    {pos: [-4.3, 2.6, 14], view: [0, 18], ev: 0, title: ['标准砖', 'Standard bricks'], text: ['很多印度河城市的砖厚、宽、长比例都是 1:2:4，说明有通行的度量标准。砝码也很规整。', 'Bricks across many Indus cities share the ratio 1:2:4 in thickness, width and length, pointing to common standards. Their stone weights are just as regular.']},
    {pos: [2.1, 1.2, 14], view: [-.8, 16], ev: 0, title: ['珠子与印章', 'Beads and seals'], text: ['红玉髓长珠、贝镯和刻着动物与符号的小印章远销两河流域。印章可能用来标记货物和身份。', 'Long carnelian beads, shell bangles and small seals carved with animals and signs travelled as far as Mesopotamia. Seals probably marked goods and identity.']},
    {pos: [1, 1.3, -17], view: [-1.6, -13.4], ev: 0, title: ['牛车', 'The ox cart'], text: ['出土的陶制玩具车显示实心轮牛车，和南亚乡村后来用的车很像。', 'Terracotta toy carts show solid-wheeled ox carts much like ones used in South Asian villages long after.']},
    {pos: [0, 3, -48], view: [0, -39.5], ev: 2, birdDist: 40, title: ['大浴池', 'The Great Bath'], text: ['约 12 × 7 米、深 2.4 米，砖缝用沥青防水。很多学者认为用于仪式沐浴，但没有文字证明，用途仍有争论。', 'About 12 × 7 m and 2.4 m deep, sealed with bitumen. Many scholars think it was for ritual bathing, but with no readable texts its use is still debated.']},
    {pos: [0, 7, -68], view: [0, -39], ev: 2, birdDist: 70, title: ['谁在统治？', 'Who ruled?'], text: ['没有发现明确的王宫、大王陵或巨型神庙。印度河城市靠什么人管理，是考古学里的一大谜题。', 'No clear palace, royal tomb or great temple has been found. How these cities were governed is one of archaeology’s big puzzles.']},
  ],
  build,
};
