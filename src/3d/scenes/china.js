/* A market street in Han-dynasty Chang'an, about 100 BC. */
import {actor, hills, water} from '../kit.js';

const SKIN = ['#d8a87c', '#cc9a6c', '#e0b48a'], CLOTH = ['#35506b', '#7a2e28', '#3f6a58', '#8c6a3a', '#d8ccb0', '#4a3a5a', '#2f2a2a'];
const RED = '#8f3327', TILE = '#6d747c', WALL = '#e3d3b2';

/* timber-frame hall with a hipped tile roof; front faces +z before turning by ry */
function hall(B, x, z, w, d, h, ry, {open, y = .35} = {}) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (lx, ly, lz) => [x + lx * c + lz * s, ly, z - lx * s + lz * c];
  B.box('ashlar', '#a99a80', w + .9, y, d + .9, ...at(0, 0, 0), ry);
  B.box('plaster', WALL, w, h, d - (open ? 1.6 : .3), ...at(0, y, open ? -.65 : 0), ry);
  const bays = Math.max(2, Math.round(w / 2.3));
  for (let i = 0; i <= bays; i++) {
    const lx = -w / 2 + w * i / bays;
    B.cyl('wood', RED, .13, .14, h, ...at(lx, y, d / 2), 8);
    B.box('wood', RED, .34, .18, .34, ...at(lx, y + h - .18, d / 2), ry); B.box('wood', '#6f271d', .7, .14, .2, ...at(lx, y + h, d / 2), ry);
  }
  B.box('wood', RED, w + .3, .22, .22, ...at(0, y + h - .45, d / 2), ry);
  for (let i = 0; i < bays; i++) {
    const lx = -w / 2 + w * (i + .5) / bays, inner = open ? d / 2 - 1.45 : d / 2 - .14;
    if (open || i !== (bays >> 1)) { B.box('plain', '#2a1a10', w / bays - .5, open ? h - .7 : .9, .06, ...at(lx, y + (open ? 0 : 1.1), inner), ry); if (!open) for (const k of [-.25, 0, .25]) B.box('wood', RED, .05, .9, .05, ...at(lx + k, y + 1.1, inner + .05), ry); }
    else B.box('wood', '#5a2a1c', w / bays - .55, h - .8, .08, ...at(lx, y, inner), ry);
  }
  const top = y + h + .14;
  B.hip('tile', TILE, w, d, d * .3 + .5, x, top, z, ry, .85, .72);
  const R = w / 2 * .72, rh = d * .3 + .5;
  B.beam('soft', '#4f555c', at(-R, top + rh, 0), at(R, top + rh, 0), .12);
  for (const k of [-1, 1]) B.beam('soft', '#4f555c', at(k * R, top + rh, 0), at(k * (R + .25), top + rh + .42, 0), .1);
}
/* a tall tower with two tiers of roofs (que, market tower, gate tower) */
function tower(B, x, z, w, h, {flag} = {}) {
  B.taper('ashlar', '#b09c78', w + .8, h * .45, w + .8, w, w, x, 0, z);
  B.box('plaster', WALL, w * .8, h * .3, w * .8, x, h * .45, z);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.cyl('wood', RED, .1, .1, h * .3, x + dx * w * .42, h * .45, z + dz * w * .42, 6);
  B.box('plain', '#2a1a10', w * .3, h * .14, .05, x, h * .53, z + w * .4 + .02);
  B.hip('tile', TILE, w * .95, w * .95, .9, x, h * .75, z, 0, .7, .2);
  B.box('plaster', WALL, w * .5, h * .17, w * .5, x, h * .75 + .55, z);
  B.hip('tile', TILE, w * .62, w * .62, 1, x, h * .92 + .55, z, 0, .55, .25);
  if (flag) { B.beam('wood', '#7d5a36', [x, h * .92 + 1.4, z], [x, h + 4.2, z], .07); B.awning('#b8392b', [x, h + 4.2, z], [x + 2, h + 4.1, z], [x + 1.9, h + 3, z], [x, h + 3.1, z], .08); }
}
function willow(B, x, z, h = 5.5) {
  const r = B.r;
  B.beam('wood', '#6a5238', [x, 0, z], [x + .2, h * .65, z], .2, 7);
  B.ball('soft', '#7f9c48', h * .28, x + .2, h * .8, z, 1.15, .7, 1.15);
  for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = r.range(.5, h * .36), px = x + .2 + Math.cos(a) * d, pz = z + Math.sin(a) * d, y = h * r.range(.72, .92); B.quad('cloth', r.pick(['#8fae52', '#a2bd5e', '#7d9a44']), [px - .09, y, pz], [px + .09, y, pz], [px + .03, y - r.range(1.2, 2.4), pz], [px - .03, y - 1.2, pz]); }
}

function build(S) {
  const {group, B, updates} = S, r = B.r;
  B.box('dirt', '#c9ab7e', 220, 1, 220, 0, -1.02, -40);
  B.box('dirt', '#b7966a', 8, .02, 90, 0, 0, -8);
  for (const s of [-1, 1]) {
    let z = 34;
    for (const [w, h, open] of [[7, 2.9, true], [6, 3.3, false], [8, 3, true], [6.5, 3.4, true], [7, 2.9, false], [8, 3.2, true]]) {
      const zc = z - w / 2; hall(B, s * 8.4, zc, w - .6, 5.2, h, -s * Math.PI / 2, {open}); z -= w + .35;
    }
  }
  /* stalls in front of the shops */
  B.stall(-4.3, 15, Math.PI / 2, '#8c6a3a', [{bread: '#d9b36a'}, {bread: '#e6c98a'}, {jar: '#3a3230'}]);
  B.stall(4.3, 8, -Math.PI / 2, '#7a2e28', [{bolt: ['#e9ddc0', '#b23b2d', '#e9ddc0']}, {bolt: ['#35506b', '#3f6a58']}]);
  B.stall(-4.3, -3, Math.PI / 2, '#35506b', [{c: '#6f8f3a'}, {c: '#b9522f'}, {c: '#d9a23c'}]);
  B.stall(4.3, -14, -Math.PI / 2, '#d8ccb0', [{jar: '#8f2a1c'}, {jar: '#1f1a18'}, {jar: '#8f2a1c'}]);
  /* noodle and cake steamers */
  B.cyl('brick', '#9a5c40', .65, .72, .8, -3.6, 0, 11.6, 14); for (let k = 0; k < 3; k++) B.cyl('thatch', '#c9a35c', .5, .5, .16, -3.6, .8 + k * .17, 11.6, 14); B.box('plain', '#ff8a2a', .1, .2, .4, -2.9, .15, 11.6);
  /* smithy */
  B.box('ashlar', '#6a625a', .75, .65, .5, 3.9, 0, -21); B.box('soft', '#3f3f44', .7, .18, .3, 3.9, .65, -21); B.box('brick', '#8a4a34', 1.1, .9, 1.1, 5, 0, -22.4); B.box('plain', '#ff7a1a', .5, .08, .5, 5, .91, -22.4);
  for (const z of [-19.6, -23.8]) B.beam('soft', '#3f3f44', [5.2, .1, z], [5.25, 1.35, z + .2], .04);
  /* writing table with bamboo slips */
  B.box('wood', '#6f271d', 1.1, .34, .6, -4.2, 0, -10.6); for (let k = 0; k < 12; k++) B.box('wood', '#d8c48a', .045, .025, .42, -4.55 + k * .06, .34, -10.6);
  /* market tower with drum and flag, at the crossroads */
  tower(B, 7, -31, 3.6, 11, {flag: true});
  B.cyl('cloth', '#a5452f', .6, .6, .7, 5, .9, -30.4, 14, 0, 0, Math.PI / 2); for (const k of [-.35, .35]) B.beam('wood', '#7d5a36', [5.3, 0, -30.4 + k], [5.3, 1.3, -30.4], .06);
  /* city wall and gate */
  for (const s of [-1, 1]) { B.taper('plaster', '#c6a574', 70, 8, 6.5, 70, 4.6, s * 39, 0, -54); for (let x = 5.5; x < 72; x += 2.2) B.box('mudbrick', '#b09068', 1.1, .9, .7, s * x, 8, -52); }
  B.box('wood', '#4a2a1a', .45, 5.2, 6, -4.1, 0, -54); B.box('wood', '#4a2a1a', .45, 5.2, 6, 4.1, 0, -54);
  B.box('plaster', '#c6a574', 8.8, 2.8, 6, 0, 5.2, -54); B.box('wood', RED, 9, .35, .4, 0, 5, -50.9);
  hall(B, 0, -54, 11, 5.4, 3, 0, {y: 8.2, open: true});
  for (const s of [-1, 1]) tower(B, s * 10, -46, 2.8, 10);
  /* palace terraces beyond the wall */
  for (const [x, z, k] of [[-26, -92, 1], [8, -108, 1.35], [42, -90, .9]]) { B.taper('plaster', '#b9966a', 22 * k, 9 * k, 16 * k, 17 * k, 12 * k, x, 0, z); hall(B, x, z, 13 * k, 7 * k, 4 * k, 0, {y: 9 * k, open: true}); }
  for (const [x, z] of [[-4.8, 25], [4.9, 22], [-4.9, 4], [4.8, -5], [-4.8, -20], [4.9, -38], [-5, -40], [-14, -44], [15, -42]]) willow(B, x, z, r.range(4.6, 5.8));
  for (let i = 0; i < 55; i++) { const x = r.range(-100, 100), z = r.range(-160, -66); if (Math.abs(x) > 14) B.tree(x, z, r.range(3, 6), r.pick(['#6f8c42', '#86a050'])); }
  hills(group, {r: 440, n: 28, h: [24, 62], color: '#9fa98c', green: '#6f8660', seed: 33});
  B.cart(-1.2, -26, Math.PI / 2, {solid: false, cover: '#c9a35c', load: null});

  const who = (spec, o) => updates.push(actor(group, {skin: r.pick(SKIN), hair: '#15100c', top: r.pick(CLOTH), bottom: r.pick(CLOTH), shoe: '#1d1712', ...spec}, o));
  const man = {dress: 'robe', hat: 'cap', sash: '#2a1a12'}, worker = {dress: 'tunic', hat: 'bun', sash: '#2a1a12'}, wom = {dress: 'long', hat: 'bun', sash: '#b23b2d', longHair: true};
  who({...worker, carry: 'bales'}, {path: [[1.4, 28], [1.2, -26], [.4, -48]], phase: .1});
  who(man, {path: [[-1.6, -46], [-1.6, 22]], speed: .65, phase: .4});
  who({...wom, carry: 'basket'}, {path: [[2.4, -26], [2.4, 18]], speed: .6, phase: .7});
  who({...worker, carry: 'sack'}, {path: [[-2.4, 24], [-2.2, -18]], phase: .55});
  who({...worker, child: true}, {path: [[1, 20], [-2, 13], [2, 6], [-1, 17]], speed: 2.2});
  who({...man, top: '#2f2a2a', bottom: '#2f2a2a', carry: 'staff'}, {path: [[1, -34], [-2.5, -40], [2.5, -44]], speed: .55});
  who(worker, {at: [-5.4, 15], face: Math.PI / 2, work: 'knead'}); who(wom, {at: [-3, 15.4], face: -Math.PI / 2, work: 'talk'});
  who(worker, {at: [-4.6, 11.4], face: Math.PI / 2, work: 'knead', phase: .5});
  who(wom, {at: [5.5, 8], face: -Math.PI / 2, work: 'talk', phase: .3}); who(man, {at: [3, 8.4], face: Math.PI / 2, work: 'talk'});
  who(wom, {at: [-5.4, -3], face: Math.PI / 2, work: 'talk', phase: .8}); who(man, {at: [-3, -3.4], face: -Math.PI / 2, phase: .2});
  who(man, {at: [5.4, -14], face: -Math.PI / 2, work: 'talk'}); who(wom, {at: [3, -13.6], face: Math.PI / 2, phase: .6});
  who({...man}, {at: [-4.2, -11.4], pose: 'sit', face: 0, work: 'write'});
  who({...worker, top: undefined}, {at: [3.3, -21.2], face: Math.PI / 2, work: 'hammer'}); who(worker, {at: [5, -23.3], face: 0, work: 'knead'});
  who(man, {at: [4.4, -30.2], face: Math.PI / 2, work: 'hammer'});
  B.beast('dog', -2.6, 18, -.6); B.beast('goat', 2.8, -40, 2); B.beast('donkey', 3, -44, -2.6);
}

export default {
  id: 'china',
  place: ['汉长安城的市场街', 'A market street in Han Chang’an'], when: ['约公元前 100 年（西汉）', 'about 100 BC (Western Han)'],
  note: ['长安有分区管理的“市”和市楼，城墙为夯土，这些有考古和文献依据。汉代木构房屋没有实物保存下来，外形主要参照画像砖、陶楼明器和石阙；摊位、颜色和人物是想象。', 'Chang’an had walled, supervised markets with a market tower, and rammed-earth city walls: these rest on excavation and texts. No Han timber building survives, so the houses follow pictorial bricks, pottery tower models and stone gate towers. Stalls, colours and people are imagined.'],
  sky: {top: '#5a8fc8', horizon: '#e4e2d4', sun: [.4, .66, .52], fog: '#dcd8c8', fogDensity: .0024, hemiGround: '#a8906a', hemi: 1.6},
  start: {x: .3, z: 29, yaw: 0}, shot: {x: .4, z: 17, yaw: .02, pitch: .12},
  walk: [[-5.6, 5.6, -49, 33], [-3.4, 3.4, -63, -48]],
  blocks: [[-5.3, -3.4, 13.7, 16.3], [3.4, 5.3, 6.7, 9.3], [-5.3, -3.4, -4.3, -1.7], [3.4, 5.3, -15.3, -12.7], [-4.3, -2.9, 10.9, 12.3], [3.3, 5.7, -23, -20.4], [-4.9, -3.4, -11.2, -10], [4.4, 5.7, -31, -29.6]],
  path: [[.3, 29], [-1.8, 16], [0, 9], [1.8, 6], [0, -2], [-1.8, -8], [0, -18], [1.4, -27], [0, -38], [0, -48], [0, -60]],
  bird: {target: [0, 4, -40], dist: 120, yaw: .55, pitch: .6}, shadow: 80, shadowAt: [0, -25],
  spots: [
    {pos: [8, 4.6, -31], view: [0, -24], ev: 0, birdDist: 40, title: ['市楼与市鼓', 'The market tower'], text: ['官办市场有固定开闭时间，以鼓声为号，市吏在高楼上监督交易、收税、管价格。', 'Official markets opened and closed by the drum. Officers watched from a tower, collected tax and policed prices.']},
    {pos: [-4.3, 1.4, 15], view: [-1, 18], ev: 1, title: ['面食摊', 'Wheat cakes'], text: ['汉代石磨普及，面食（当时统称“饼”）越来越常见。北方主食仍以粟为主。这个蒸笼摊的样子是推测。', 'Rotary millstones spread under the Han and wheat foods, all called bing, grew common, though millet stayed the northern staple. The look of this steamer stall is inferred.']},
    {pos: [4.3, 1.3, 8], view: [1, 11], ev: 0, title: ['丝绸', 'Silk'], text: ['养蚕缫丝是重要家庭生产，丝绸还能当钱用。张骞出使西域后，丝绸经多段转手运往中亚、直到罗马。', 'Silk making was major household work, and bolts even served as money. After Zhang Qian’s journeys west, silk passed through many hands to Central Asia and eventually Rome.']},
    {pos: [-4.2, .6, -10.6], view: [-1.4, -8], ev: 0, title: ['竹简记账', 'Writing on bamboo'], text: ['主要书写材料是竹简和木牍，用绳编成册。纸在西汉已出现雏形，东汉蔡伦（约公元 105 年）改良后才逐渐普及。', 'People wrote on bamboo and wooden strips tied into bundles. Early paper existed in the Western Han, but spread only after Cai Lun’s improvement about AD 105.']},
    {pos: [3.9, 1, -21], view: [.8, -18.4], ev: 0, title: ['铁匠铺', 'The blacksmith'], text: ['中国很早就能铸造生铁，汉代铁农具很普遍。汉武帝时盐和铁收归官营。', 'China cast iron very early, and iron farm tools were common. Under Emperor Wu, salt and iron became state monopolies.']},
    {pos: [0, 10, -54], view: [0, -36], ev: 0, birdDist: 50, title: ['夯土城墙与城门', 'Walls of pounded earth'], text: ['把土一层层夯实就能筑成高墙。汉长安城墙周长约 25 公里，今天还能看到土垣遗迹。', 'Earth rammed layer by layer made massive walls. Han Chang’an’s wall ran about 25 km round, and earthen remains still stand.']},
    {pos: [8, 14, -108], view: [0, -61], ev: 1, birdDist: 90, title: ['高台宫殿', 'Palaces on terraces'], text: ['未央宫等宫殿建在夯土高台上，台基遗址尚存；上面的木构殿堂样子是复原推测。', 'Palaces such as Weiyang stood on high earth platforms that survive; the timber halls on top are reconstructions.']},
  ],
  build,
};
