/* A New Kingdom town street, after the villages excavated at Deir el-Medina and Amarna. */
import {actor, statue, water, hills, TAU} from '../kit.js';

const MUD = ['#b98a5c', '#c49767', '#ad7f54', '#cda574'], WASH = ['#eadbbd', '#e3cfa8', '#efe3c8'];
const SKIN = ['#a0633a', '#8e5531', '#b5754a', '#96603c'], LINEN = '#f1ead8';

function house(B, side, z, w, d, h, {wash, upper, awning, stair} = {}) {
  const r = B.r, fx = side * 3.1, cx = side * (3.1 + d / 2), body = wash ? r.pick(WASH) : r.pick(MUD), m = wash ? 'plaster' : 'mudbrick';
  B.box(m, body, d, h, w, cx, 0, z);
  B.box('mudbrick', '#a97c52', d + .06, .45, w + .06, cx, 0, z);
  /* roof terrace with a low parapet and palm-log ends */
  B.box('dirt', '#c9a576', d - .3, .06, w - .3, cx, h, z);
  for (const [bw, bd, ox, oz] of [[.22, w, -d / 2 + .11, 0], [.22, w, d / 2 - .11, 0], [d, .22, 0, -w / 2 + .11], [d, .22, 0, w / 2 - .11]]) B.box(m, body, bw, .42, bd, cx + ox, h, z + oz);
  for (let k = -w / 2 + .5; k < w / 2 - .3; k += .62) B.cyl('wood', '#8a6238', .075, .075, .3, fx - side * .08, h - .32 - .15, z + k, 7, 0, 0, Math.PI / 2);
  /* painted doorway */
  const dz = z + r.range(-w / 5, w / 5), red = r.pick(['#a8432b', '#9c3a27', '#b0512f']);
  B.box('plain', '#2a1a0f', .06, 1.95, .95, fx - side * .01, 0, dz);
  for (const s of [-1, 1]) B.box('paint', red, .14, 2.02, .16, fx - side * .05, 0, dz + s * .56);
  B.box('paint', red, .16, .24, 1.42, fx - side * .06, 2.02, dz);
  B.box('paint', '#e7c76a', .17, .06, 1.42, fx - side * .065, 2.27, dz);
  B.box('ashlar', '#d8c294', .3, .1, 1.2, fx - side * .15, 0, dz);
  if (r() < .6) B.box('wood', '#9a6f45', .05, 1.9, .42, fx - side * .03, .02, dz - .24);
  /* small high windows with wooden bars */
  for (const wz of [-w / 2 + .9, w / 2 - .9]) if (Math.abs(z + wz - dz) > 1.1) {
    B.box('plain', '#33210f', .05, .46, .6, fx - side * .01, 2.25, z + wz);
    B.box('wood', '#8a6238', .1, .08, .8, fx - side * .04, 2.17, z + wz); B.box('wood', '#8a6238', .1, .08, .8, fx - side * .04, 2.71, z + wz);
    for (const b of [-.18, 0, .18]) B.box('wood', '#a47a4d', .05, .46, .05, fx - side * .05, 2.25, z + wz + b);
  }
  if (upper) {
    const uw = w * .62, ud = d * .6, uz = z - w * .17, ux = side * (3.1 + d - ud / 2);
    B.box('mudbrick', r.pick(MUD), ud, 2.2, uw, ux, h, uz);
    B.box('dirt', '#c9a576', ud + .2, .14, uw + .2, ux, h + 2.2, uz);
    B.box('plain', '#33210f', .05, .5, .55, ux - side * (ud / 2 + .01), h + .95, uz);
    B.ladder(ux - side * (ud / 2 + .55), h, uz + uw / 2 - .5, 2.3, side * Math.PI / 2, .22);
  }
  if (awning) {
    const c = r.pick(['#d8c9a0', '#c96f43', '#4f7f8f', '#d9b45a']), z0 = z - w / 2 + .3, z1 = z + w / 2 - .3, x1 = fx - side * 1.15;
    B.awning(c, [fx, 2.95, z0], [fx, 2.95, z1], [x1, 2.55, z1], [x1, 2.55, z0], .14);
    B.beam('wood', '#8a6238', [x1, 0, z0], [x1, 2.57, z0], .05); B.beam('wood', '#8a6238', [x1, 0, z1], [x1, 2.57, z1], .05);
  }
  if (stair) B.stairs('mudbrick', '#b58a5e', .8, .28, .34, 9, fx - side * .42, 0, z + w / 2 - .2, 0);
  /* things on the roof and by the door */
  if (r() < .7) { B.jar('#b5653a', cx + r.range(-d / 4, 0), h, z + w / 3, .9); B.jar('#a9582f', cx + r.range(0, d / 4), h, z + w / 3.4, .7); }
  if (r() < .55) B.jar(r.pick(['#b5653a', '#c07a45']), fx - side * .42, 0, dz + 1.15, r.range(.8, 1.15));
  if (r() < .35) B.basket(fx - side * .45, 0, dz - 1.2, r.pick(['#c9a23f', '#7d8f3a', '#8a4f2e']), 1);
}

function build(S) {
  const {group, B, updates} = S, r = B.r;
  /* ground: desert, beaten-earth street, river bank */
  B.box('dirt', '#d3af78', 160, 1, 92, 0, -1, -2);
  B.box('dirt', '#b9925f', 5.4, .02, 84, 0, 0, -3);
  for (let i = 0; i < 260; i++) B.ball('soft', r.pick(['#c8a372', '#b08b5c', '#dcc190']), r.range(.03, .09), r.range(-2.9, 2.9), 0, r.range(-44, 36), 1, .45, 1, 0);

  /* houses, left side */
  let z = 34;
  for (const [w, h, o] of [[6, 3.4, {wash: 1}], [5, 3, {awning: 1}], [6.5, 3.6, {upper: 1}], [5.5, 2.9, {wash: 1, stair: 0}]]) { house(B, -1, z - w / 2, w, r.range(4.6, 5.6), h, o); z -= w + .06; }
  /* bakery yard, z = 11 .. 4 */
  B.box('mudbrick', '#b48558', .35, 2.4, 7, -8.6, 0, 7.5); B.box('mudbrick', '#b48558', 5.6, 2.4, .35, -5.9, 0, 4.1); B.box('mudbrick', '#b48558', .35, .9, 2.2, -3.2, 0, 5.2);
  B.dome('mudbrick', '#a5683f', 1.05, -6.9, .35, 9, 1.15); B.cyl('mudbrick', '#9a6038', 1.1, 1.15, .35, -6.9, 0, 9, 14);
  B.box('plain', '#24140a', .25, .45, .6, -5.95, .4, 9); B.box('plain', '#ff8a2a', .1, .16, .4, -5.9, .45, 9);
  B.pile('#c98f45', -4.6, 0, 7.1, 14, .14, .45, .5); B.box('ashlar', '#d8c294', 1.1, .35, .7, -5.4, 0, 6.2); B.ball('soft', '#e8d6ac', .22, -5.4, .42, 6.2, 1.4, .5, 1);
  for (const [a, b] of [[-8, 5], [-7.3, 4.8], [-8, 5.9]]) B.jar('#b5653a', a, 0, b, 1.3);
  B.awning('#cdbd93', [-8.4, 2.6, 4.4], [-8.4, 2.6, 8.2], [-4.2, 2.3, 8.2], [-4.2, 2.3, 4.4], .12, 'thatch');
  for (const pz of [4.4, 8.2]) B.beam('wood', '#8a6238', [-4.2, 0, pz], [-4.2, 2.32, pz], .06);
  z = 4;
  for (const [w, h, o] of [[6, 3.3, {awning: 1}], [5, 3.8, {wash: 1}], [7, 3, {upper: 1}], [5.5, 3.5, {}], [6, 2.9, {wash: 1, awning: 1}], [5.5, 3.2, {upper: 1}]]) { house(B, -1, z - w / 2, w, r.range(4.6, 5.6), h, o); z -= w + .06; }

  /* right side: houses, then the market square and temple front */
  z = 34;
  for (const [w, h, o] of [[5, 3, {}], [6.5, 3.6, {wash: 1, awning: 1}], [5.5, 3.1, {upper: 1}], [6, 3.4, {}], [5.5, 2.9, {wash: 1}], [6, 3.3, {awning: 1}]]) { house(B, 1, z - w / 2, w, r.range(4.6, 5.6), h, o); z -= w + .06; }
  /* z is now about -0.8: the square */
  B.box('ashlar', '#d9bd8a', 11, .04, 22, 8.3, 0, -13);
  B.stall(5.2, -4.4, -Math.PI / 2, '#c96f43', [{bread: '#c98f45'}, {bread: '#d8a85c'}, {c: '#7d9a3f'}]);
  B.stall(5.4, -9.4, -Math.PI / 2, '#4f7f8f', [{jar: '#b5653a'}, {jar: '#c9874f'}, {jar: '#8f4f31'}]);
  B.stall(5.2, -20.4, -Math.PI / 2, '#d9b45a', [{bolt: [LINEN, '#e8dcc0', '#c96f43']}, {bolt: ['#4f7f8f', LINEN, '#a8432b']}]);
  /* mats with onions, fish, grain */
  B.mat_('#c9a35c', 1.8, 2.2, 3.9, 0, -14.6);
  B.pile('#cf9a4a', 3.6, 0, -15.2, 18, .11, .4); B.pile('#8d5f9a', 4.4, 0, -14.3, 14, .1, .32); B.pile('#6f9440', 3.5, 0, -13.9, 14, .11, .3);
  B.mat_('#b9975a', 1.4, 1.8, 6.4, 0, -15.6, .2); for (let i = 0; i < 9; i++) B.ball('plain', '#9fb0b4', .2, 6 + (i % 3) * .38, .08, -16.1 + Math.floor(i / 3) * .45, 1, .28, .42);
  for (const [a, b, c] of [[7.6, -5, '#d8b24a'], [8.2, -5.8, '#c9a23f'], [7.4, -6.3, '#8a6238'], [8.6, -20, '#d8b24a']]) B.basket(a, 0, b, c, 1.4);
  /* temple front: two battered pylon towers, gate, flag masts, obelisk, seated statues */
  for (const s of [-1, 1]) {
    const tz = -13 + s * 6.2;
    B.taper('ashlar', '#dcc593', 4, 11.5, 8.6, 2.7, 7.6, 16, 0, tz);
    B.box('ashlar', '#cdb580', 3.2, .5, 8, 16, 11.5, tz); B.box('paint', '#2f6f8f', 3.3, .22, 8.1, 16, 11.25, tz);
    for (const mz of [-2.1, 2.1]) { const X = 13.6; B.cyl('wood', '#8a6238', .09, .13, 14, X, 0, tz + mz, 8); B.awning(s * mz > 0 ? '#b8392b' : '#2f6f8f', [X, 14, tz + mz], [X, 14, tz + mz - .06], [X - 1.5, 13.1, tz + mz - .06], [X - 1.5, 13.2, tz + mz], .1); }
    /* painted relief bands */
    for (const [y, c, hh] of [[2.6, '#a8432b', .5], [5.4, '#2f6f8f', .4], [8, '#d5a437', .35]]) {
      const x = 14.02 + y / 11.5 * .64;
      for (let k = -3; k <= 3; k += .75) { B.box('paint', k % 1.5 ? c : '#8a5a33', .08, hh * 2.2, .28, x, y, tz + k); B.ball('paint', c, .14, x, y + hh * 2.2 + .16, tz + k, .35, 1, 1); }
      B.box('paint', '#8a5a33', .1, .1, 7.2, x, y - .14, tz);
    }
  }
  B.box('ashlar', '#d4bd8a', 3, 2.2, 4, 16, 6.8, -13); B.box('paint', '#d5a437', 3.1, .35, 4.1, 16, 9, -13); B.ball('paint', '#b8392b', .55, 14.45, 7.9, -13, .3, 1, 1);
  for (const s of [-1, 1]) B.box('paint', '#2f6f8f', .1, .14, 1.9, 14.46, 7.9, -13 + s * 1.4, 0, s * -.12);
  B.box('plain', '#2a1a0f', .4, 6.8, 2.8, 16, 0, -13);
  for (const s of [-1, 1]) {
    const sz = -13 + s * 3; /* seated king */
    B.box('ashlar', '#c9ad7a', 1.6, .9, 1.4, 12.8, 0, sz); B.box('ashlar', '#bd9f6e', .9, .9, 1, 13.1, .9, sz);
    B.box('ashlar', '#c9ad7a', .9, .05, .9, 12.6, .9, sz);
    statue(group, {spec: {dress: 'kilt', collar: true, hat: 'veil', hair: null, head: '07'}, at: [12.75, .9, sz], face: -Math.PI / 2, scale: 1.55, pose: 'sit', color: '#c9ad7a'});
  }
  B.taper('ashlar', '#c99f78', 1.15, 10, 1.15, .75, .75, 11.4, 0, -22.5); B.cone('paint', '#e2b84a', .55, .9, 11.4, 10, -22.5, 4);
  B.box('ashlar', '#d8c294', 1.8, .5, 1.8, 11.4, 0, -22.5);
  for (const [w, h] of [[5, 3.1], [6, 3.4]]) { const cz = w === 5 ? -27.6 : -33.4; house(B, 1, cz, w, 5, h, {wash: w === 6}); }

  /* shade, palms and a well */
  B.tree(-7.5, -38.5, 4.6, '#6d8a3c'); B.cyl('ashlar', '#d8c294', .9, .95, .7, 8.6, 0, -17, 14); B.cyl('plain', '#20323a', .65, .65, .02, 8.6, .71, -17, 14);
  for (const [x, zz, h] of [[9.6, -1.6, 6.5], [10.2, -24.6, 7], [-11, 8, 7.5], [-11.5, -12, 6.8], [12, 12, 7], [-10.6, -30, 7.6], [11, -37, 6.4], [-8, -40, 5.8], [-13, -42, 7], [14, -41, 6], [8.6, -43, 7.2], [-12, 27, 6.6], [13, 29, 7.4], [-2.6, 40, 6]]) B.palm(x, zz, h, r.range(.3, 1.1));

  /* the quay and the Nile */
  B.box('ashlar', '#d6bd8a', 34, .3, 2.4, 0, -.2, -45.4); B.box('ashlar', '#c6ad7a', 34, 2, .8, 0, -2, -46.8);
  for (const x of [-9, -4.5, 6, 11]) B.cyl('wood', '#7a5a38', .12, .12, 1.1, x, 0, -46.2, 8);
  B.jar('#b5653a', 2.8, .1, -45.3, 1.3); B.jar('#a9582f', 3.5, .1, -44.9, 1.1); B.basket(-2.8, .1, -45.2, '#c9a23f', 1.5); B.box('cloth', '#cdbd93', 1.1, .55, .8, -6.4, .1, -45.1, .3);
  const river = water(420, 64, 0, -.55, -79, '#3d8a8f'); group.add(river);
  B.box('dirt', '#a98a58', 420, 1.4, 4, 0, -2.6, -47);
  B.boat(-7, -1, -50.5, .08, 8, '#c9a35c', '#f3ead2'); B.boat(9, -1, -51, -.1, 5.5, '#c2954f'); B.boat(-22, -1, -70, .3, 9, '#b98c50', '#e9dcb8'); B.boat(27, -1, -92, -.2, 9, '#c9a35c', '#f3ead2');
  for (let i = 0; i < 34; i++) { const x = r.range(-60, 60); if (Math.abs(x) > 13) B.reeds(x, r.range(-49, -47.6), 14, 1.2, -.7); }
  /* far bank: black soil, fields, palms */
  B.box('grass', '#86a24a', 420, 1.2, 40, 0, -1.6, -131);
  B.box('dirt', '#7a5b3c', 420, 1.2, 4, 0, -1.7, -110);
  for (let i = 0; i < 60; i++) { const x = r.range(-150, 150); B.palm(x, r.range(-142, -114), r.range(5, 8), r.range(.3, 1), -.4); }
  for (const [x, c] of [[-60, '#c9b24a'], [-18, '#9fb24a'], [30, '#cda63f'], [74, '#8aa63f']]) B.box('grass', c, 30, .5, 18, x, -.5, -124);
  /* desert plateau and the three old pyramids */
  B.box('dirt', '#d8b780', 900, 1, 420, 0, -1.6, -360);
  for (const [x, zz, s] of [[-70, -270, 74], [8, -315, 92], [74, -345, 46]]) { B.taper('ashlar', '#e6c995', s, s * .64, s, .4, .4, x, -.5, zz); }
  hills(group, {r: 520, n: 34, h: [14, 34], color: '#d2ac78', seed: 9});

  /* boatman on the quay, and the people of the street */
  const who = (spec, o) => updates.push(actor(group, {skin: r.pick(SKIN), ...spec}, o));
  const kilt = {dress: 'kilt', bottom: LINEN}, gown = {dress: 'sheath', bottom: LINEN, top: '#f1ead8', hair: '#150d08', longHair: true, collar: true};
  who({...gown, carry: 'jar'}, {path: [[1.4, 24], [1.2, -2], [1.8, -34]], phase: .08});
  /* he walks up the street, stops to greet you and talks */
  who({...kilt, head: '21', skin: '#9a6244', collar: true, tab: true, greet: true, sash: '#a8432b'}, {path: [[-.85, 12], [-.85, 27]], at: [-.85, 19.5], face: 0, speed: .95});
  who({...kilt, carry: 'bales'}, {path: [[-.2, -30], [.3, 4], [-.3, 28]], phase: .62, speed: .75});
  who({...gown, carry: 'basket', goods: '#c98f45'}, {path: [[2, -3], [2.2, -20]], phase: .5, speed: .6});
  who({...kilt, child: true, hair: '#150d08'}, {path: [[-2.2, 2], [.8, -5], [-1.8, -12], [2, 0]], speed: 2.3, phase: .1});
  who({skin: '#96603c', dress: 'kilt', bottom: '#e8dfc8', child: true, hair: '#150d08'}, {path: [[-2.2, 2], [.8, -5], [-1.8, -12], [2, 0]], speed: 2.3, phase: .06});
  who({...kilt, carry: 'staff', hair: null, sash: '#a8432b'}, {path: [[10, -13], [7, -13], [10, -17]], speed: .5, phase: .4});
  /* baker and helper */
  who({...kilt}, {at: [-5.4, 5.45], face: 0, work: 'knead'}); who({...gown}, {at: [-4.7, 8.6], pose: 'kneel', face: -1.3});
  /* traders and shoppers */
  who({...kilt}, {at: [6.2, -4.3], face: -Math.PI / 2, work: 'talk'}); who({...gown}, {at: [4, -4.6], face: Math.PI / 2, work: 'talk', phase: .3});
  who({...gown}, {at: [6.4, -9.4], face: -Math.PI / 2, work: 'talk', phase: .7}); who({...kilt}, {at: [4.2, -9], face: Math.PI / 2, phase: .2});
  who({...gown}, {at: [5.3, -14.4], pose: 'sit', face: -Math.PI / 2, work: 'talk'}); who({...kilt, hair: '#8c8378'}, {at: [2.7, -14.2], face: Math.PI / 2 + .3, work: 'talk', phase: .5});
  who({...kilt}, {at: [6.2, -20.2], face: -Math.PI / 2, work: 'talk', phase: .9});
  /* scribe under a palm, potter by a door, gossip at the well, boatman */
  who({...kilt, hair: null}, {at: [8.3, -2.3], pose: 'sit', face: -.9, work: 'write'});
  who({...kilt}, {at: [-2.55, -8.4], pose: 'sit', face: 1.4, work: 'knead'}); B.cyl('wood', '#7d5a36', .38, .42, .28, -2, 0, -8.3, 14); B.pot('#a9582f', -2, .28, -8.3, 1); for (const k of [0, 1, 2]) B.pot('#b5653a', -2.7, 0, -9.3 - k * .5, .9);
  who({...gown, carry: 'jar'}, {at: [7.4, -16.8], face: 1.6}); who({...gown}, {at: [8.3, -18.4], face: .2, work: 'talk'});
  who({...kilt, carry: 'staff'}, {at: [1.2, -44.9], face: 3, work: 'wave'});
  /* animals */
  B.beast('donkey', -1.9, -18.5, 1.35); who({...kilt, carry: 'staff'}, {at: [-1.6, -20.2], face: .2});
  B.beast('cat', 2.8, 10.6, 2.4); B.beast('cat', -5.2, 3.9, .3, 2.4); B.beast('dog', -2.3, 14, -1); B.beast('goat', -10, -20, .7); B.beast('goat', 2.6, -38, -2.2);
}

export default {
  id: 'egypt',
  place: ['底比斯城外的工匠村街道', 'A craftsmen’s town street near Thebes'], when: ['约公元前 1250 年（新王国）', 'about 1250 BC (New Kingdom)'],
  note: ['这是一条“综合复原”的街道：房屋、红色门框、屋顶生活和面包炉依据代尔麦地那与阿玛尔纳的发掘和墓室壁画；具体哪户挨着哪户、衣物颜色、神庙与河岸的距离是合理想象。远处的金字塔当时已经有一千多年历史，实际在底比斯以北约 500 公里，放在这里是为了示意。', 'A composite street. Houses, red door frames, rooftop living and bread ovens follow the excavations at Deir el-Medina and Amarna and tomb paintings. Which house sits where, clothing colours and how close the temple and river are is informed guesswork. The distant pyramids were already over 1,000 years old, and really stand about 500 km north of Thebes; they are here for orientation.'],
  sky: {top: '#3d83cf', horizon: '#eed9b4', sun: [.42, .62, .55], fog: '#e8d3ae', fogDensity: .0021, hemiGround: '#b08a5c', hemi: 1.5, sunPower: 2.25},
  eye: 1.62, start: {x: .3, z: 30, yaw: 0}, shot: {x: .9, z: 16.5, yaw: .02},
  walk: [[-2.7, 2.7, -44.6, 36], [2.7, 10.5, -24, -1], [-2.7, 3.5, -44.6, -36], [-12, 12, -44.6, -40], [-5.4, -2.7, 4.6, 10.6]],
  blocks: [[4.2, 6.2, -5.7, -3.1], [4.4, 6.4, -10.8, -8], [4.2, 6.2, -21.8, -19], [3, 4.9, -15.8, -13.4], [-3, -1.5, -9.8, -7.7], [7.6, 9.6, -18, -16], [10.6, 12.2, -23.4, -21.6]],
  path: [[.3, 30], [0, 8], [.6, -2], [2.6, -8], [2.6, -17], [.4, -24], [0, -36], [.2, -43]],
  bird: {target: [1, 0, -14], dist: 62, yaw: .55, pitch: .6}, shadow: 58, shadowAt: [0, -10],
  spots: [
    {pos: [-3.1, 2.7, 21], view: [1, 24], ev: 0, title: ['泥砖房子', 'Mud-brick houses'], text: ['墙用尼罗河泥加稻草晒成的砖砌成，厚墙隔热。石头主要留给神庙和陵墓，所以普通房屋很少保存下来，代尔麦地那是难得的例外。', 'Walls were built of sun-dried bricks of Nile mud and straw; thick walls kept rooms cool. Stone went mostly to temples and tombs, so ordinary houses rarely survive. Deir el-Medina is a lucky exception.']},
    {pos: [-5.9, 1.2, 9], view: [-3.1, 6.4], ev: 0, title: ['面包与啤酒', 'Bread and beer'], text: ['面包和啤酒是每天的主食，工人的“工资”常用大麦和二粒小麦发放。面团放进泥炉或陶模里烤。', 'Bread and beer were eaten every day, and workers were often paid in barley and emmer wheat. Dough was baked in clay ovens or pottery moulds.']},
    {pos: [3.1, 3.8, 14], view: [-1, 18], ev: 0, title: ['屋顶就是客厅', 'The roof was a living room'], text: ['平屋顶用来晾晒、储物、做饭，夏夜还能睡觉。墓室模型和房屋遗址都显示有通往屋顶的楼梯。', 'Flat roofs were used for drying food, storage, cooking and sleeping on summer nights. House remains and tomb models show stairs leading up.']},
    {pos: [5.3, 2.5, -7], view: [1, -6], ev: 1, title: ['以物易物的市场', 'A market without coins'], text: ['那时没有硬币。人们用铜、银的重量单位（如“德本”）来估价，再用货物交换。墓室壁画里能看到岸边的小摊，具体摊位样子是推测。', 'There were no coins. Goods were priced in weights of copper or silver (the deben) and then swapped. Tomb paintings show riverside stalls; the exact look of the stalls here is inferred.']},
    {pos: [-2, .9, -8.3], view: [1.1, -6.5], ev: 0, title: ['陶工', 'The potter'], text: ['陶罐是古代的“塑料盒”：装水、啤酒、油和粮食。陶工用手转的慢轮和后来的脚踢轮成形。', 'Pots were the containers of the age, for water, beer, oil and grain. Potters shaped them on hand-turned and, later, kick wheels.']},
    {pos: [8.3, 1.1, -2.3], view: [6.6, -3.2], ev: 0, title: ['书吏', 'The scribe'], text: ['能读写的人很少（常见估计只有百分之几）。书吏用芦苇笔在纸莎草或陶片上记账，日常多用简化的僧侣体，而不是刻在神庙上的象形文字。', 'Few people could read (estimates are often only a few percent). Scribes kept accounts with reed pens on papyrus or pottery shards, mostly in cursive hieratic rather than temple hieroglyphs.']},
    {pos: [14.2, 7, -13], view: [3.5, -13], ev: 1, title: ['神庙塔门', 'The temple pylon'], text: ['两座倾斜的塔楼夹着大门，前面是旗杆、国王坐像和方尖碑，墙面涂着鲜艳颜色。普通人一般只能到外院或节日游行时接近神像。这里的尺寸是缩小的示意。', 'Two sloping towers flank the gate, with flag masts, seated royal statues and an obelisk, all brightly painted. Ordinary people usually got no further than the outer court, or saw the god at festivals. Sizes here are reduced.']},
    {pos: [-1.9, 1.3, -18.5], view: [.9, -17], ev: 0, title: ['驴，不是骆驼', 'Donkeys, not camels'], text: ['运货主要靠驴和船。骆驼在埃及普遍使用要晚得多（大约公元前一千年纪后期以后），电影里常见的骆驼街景并不符合这个时代。', 'Loads went by donkey and boat. Camels became common in Egypt much later (from the later first millennium BC), so film streets full of camels are wrong for this time.']},
    {pos: [8.6, .9, -17], view: [5, -18], ev: 1, title: ['取水', 'Fetching water'], text: ['大多数人从河或水渠打水，用陶罐顶在头上运回。代尔麦地那在沙漠里，水要由专门的挑水人送来。', 'Most people drew water from the river or canals and carried it home in jars. Deir el-Medina sat in the desert, so water carriers delivered it.']},
    {pos: [-7, 2, -50.5], view: [-2, -43], ev: 0, title: ['尼罗河是高速公路', 'The Nile was the highway'], text: ['顺流往北可以漂和划，逆流往南靠北风扬帆。每年夏季泛滥带来肥沃黑泥，埃及人把自己的土地叫“黑土地”（Kemet）。', 'Boats drifted or rowed north with the current and sailed south with the north wind. The summer flood left rich black silt, and Egyptians called their land Kemet, the Black Land.']},
  ],
  build,
};
