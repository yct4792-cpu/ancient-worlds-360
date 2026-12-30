import {$, $$, esc, store, lang, setLang, T1, NB, P, DESC, year} from './util.js';
import {popWiki, popMap, closePop} from './popup.js';
import {Viewer} from './3d/viewer.js';
import {SCENES} from './3d/scenes/index.js';
import {CIVS, ROUTES} from '../data/civs.js';
import {EVENTS, PERIODS} from '../data/timeline.js';
import {ROWS} from '../data/compare.js';

const view = $('#view'), civ = id => CIVS.find(c => c.id === id);
const THUMBS = window.THUMBS || {};
const EV = [['有实物或文献依据', 'Solid evidence'], ['合理推测', 'Informed inference'], ['仍有争论', 'Debated']];
const evTag = n => `<span class="ev ev${n}">${esc(P(EV[n]))}</span>`;
let viewer = null, viewerFail = false;
function getViewer() {
  if (viewer || viewerFail) return viewer;
  try { viewer = new Viewer(); } catch (e) { viewerFail = true; }
  return viewer;
}
let loadedId = null;
function loadScene(id) { if (loadedId !== id) { viewer.load(SCENES[id]); loadedId = id; } else viewer.reset(); }
const noGL = () => `<div style="position:absolute;inset:0;background:url(${THUMBS.egypt || ''}) center/cover"></div>`;

/* ---------- pages ---------- */
const tile = c => `<a class="tile" href="#walk-${c.id}"><img src="${THUMBS[c.id] || ''}" alt="${esc(P(SCENES[c.id].place))}" loading="lazy"><span><b>${c.icon} ${NB(c.name)}</b><small>${esc(P(SCENES[c.id].place))}</small></span></a>`;

function home() {
  view.innerHTML = `<div class="page">
    <div class="hero"><div class="stage" id="heroStage" role="button" tabindex="0" aria-label="${T1('走进古埃及街道', 'Walk into the Egyptian street')}"></div>
      <div class="htext"><div class="kicker">${T1('3D 复原 · 可以自己走', '3D reconstruction · walk it yourself')}</div>
      <h1>${lang() === 'en' ? 'What did a street look like in ancient Egypt?' : '古埃及的一条街，到底长什么样？'}${lang() === 'bi' ? '<small>What did a street look like in ancient Egypt?</small>' : ''}</h1>
      <p class="muted">${T1('面包炉、红色门框、顶着水罐的人、驴子、集市、尼罗河，远处是金字塔。约公元前 1250 年。', 'Bread ovens, red door frames, water jars, donkeys, a market, the Nile and pyramids beyond. About 1250 BC.')}</p>
      <a class="btn" href="#walk-egypt">🚶 ${T1('走进这条街', 'Walk down this street')}</a></div></div>
    <h2 class="sec">${T1('八大文明，八条街', 'Eight civilizations, eight streets')}</h2>
    <div class="grid two">${CIVS.map(tile).join('')}</div>
    <h2 class="sec">${T1('还可以看', 'Also here')}</h2>
    <div class="grid">
      <a class="card" href="#time" style="text-decoration:none;color:inherit"><h3>⏳ ${T1('那一年，世界在做什么？', 'What was the world doing that year?')}</h3><p class="muted">${T1('拖动年份，八个文明同时回答。', 'Drag the year and eight civilizations answer at once.')}</p></a>
      <a class="card" href="#compare" style="text-decoration:none;color:inherit"><h3>⚖️ ${T1('两个文明对比', 'Compare two civilizations')}</h3><p class="muted">${T1('文字、主食、建材、钱，还有用古代数字写你的数。', 'Writing, food, building, money, plus your number in ancient numerals.')}</p></a>
      <a class="card" href="#civs" style="text-decoration:none;color:inherit"><h3>🗺️ ${T1('地图与贸易路线', 'Map and trade routes')}</h3><p class="muted">${T1('它们在哪里，怎样连在一起。', 'Where they were and how they connected.')}</p></a>
    </div>
    <details class="note"><summary>${T1('这些复原有多可靠？', 'How reliable are these reconstructions?')}</summary>
      <p>${T1('街道是根据考古发现做的示意复原，不是照片。每个讲解点都标了依据程度：', 'The streets are illustrative reconstructions from archaeology, not photographs. Every stop is labelled by how firm it is:')}</p><p>${evTag(0)} ${evTag(1)} ${evTag(2)}</p>
      <p>${T1('文字内容由 AI 根据常识整理，没有逐条查证；重要事实请再核对。', 'The text was written by AI from general knowledge and not checked line by line; verify anything that matters.')}</p></details>
  </div>`;
  const st = $('#heroStage');
  st.onclick = () => { location.hash = 'walk-egypt'; };
  st.onkeydown = e => { if (e.key === 'Enter') st.onclick(); };
  const v = getViewer();
  if (!v) { st.innerHTML = noGL(); return; }
  setTimeout(() => {
    if (!st.isConnected || !$('#walk').hidden) return;
    loadScene('egypt'); v.mode = 'walk'; v.mount(st, {markers: false}); v.tour = true; v.keyboard = false;
  }, 30);
}

function streets() {
  view.innerHTML = `<div class="page"><h1>${T1('走进古代街道', 'Walk the ancient streets')}</h1>
    <p class="muted">${T1('拖动画面环顾四周，按住 ▲ 往前走，点数字听讲解；“俯瞰”可以看整座城。', 'Drag to look around, hold ▲ to walk, tap a number for the story; “From above” shows the whole town.')}</p>
    <div class="grid">${CIVS.map(c => `<a class="tile" href="#walk-${c.id}"><img src="${THUMBS[c.id] || ''}" alt="" loading="lazy"><span><b>${c.icon} ${esc(P(SCENES[c.id].place))}</b><small>${NB(c.name)} · ${esc(P(SCENES[c.id].when))}</small></span></a>`).join('')}</div></div>`;
}

const px = (lon, lat) => [(lon + 125) * 4, (66 - lat) * 4];
function mapSVG(ids, routes, label) {
  const dots = CIVS.filter(c => ids.includes(c.id)).map(c => { const [x, y] = px(c.cities[0][2], c.cities[0][3]); const left = c.id === 'egypt' || c.id === 'greece' || c.id === 'rome'; const dy = {rome: -12, greece: 0, egypt: 16, meso: -8, indus: 16, china: -8}[c.id] || 4;
    return `<a class="pin" href="#civ-${c.id}"><circle cx="${x}" cy="${y}" r="7" fill="${c.color}" stroke="#fff" stroke-width="2"/><text x="${x + (left ? -10 : 10)}" y="${y + dy}" text-anchor="${left ? 'end' : 'start'}">${esc(P(c.name))}</text></a>`; }).join('');
  const lines = ROUTES.filter(r => routes.includes(r.id)).map(r => `<polyline points="${r.pts.map(p => px(...p).join(',')).join(' ')}" fill="none" stroke="${r.color}" stroke-width="3" stroke-dasharray="7 5" stroke-linejoin="round"/>`).join('');
  return `<div class="mapwrap"><svg class="map" viewBox="0 0 1100 480" role="img" aria-label="${esc(label)}"><path class="land" d="${window.LAND}"/>${lines}${dots}</svg></div>`;
}

function civList() {
  view.innerHTML = `<div class="page"><h1>${T1('八大古文明', 'Eight ancient civilizations')}</h1>
    <p class="muted small">${T1('左右滑动地图；点圆点进入。虚线是主要贸易与交通路线（示意）。', 'Swipe the map sideways and tap a dot. Dashed lines are main trade and travel routes, simplified.')}</p>
    ${mapSVG(CIVS.map(c => c.id), ROUTES.map(r => r.id), T1('世界地图', 'World map'))}
    <div class="chips" style="margin-top:8px">${ROUTES.map(r => `<span class="chip small"><span style="width:18px;border-top:3px dashed ${r.color}"></span>${esc(P(r.name))}</span>`).join('')}</div>
    <h2 class="sec">${T1('选一个文明', 'Pick one')}</h2>
    <div class="grid two">${CIVS.map(c => `<a class="tile" href="#civ-${c.id}"><img src="${THUMBS[c.id] || ''}" alt="" loading="lazy"><span><b>${c.icon} ${NB(c.name)}</b><small>${esc(P(c.dates))}</small></span></a>`).join('')}</div></div>`;
  centreMap($('.mapwrap'), 30);
}
const centreMap = (w, lon) => { w.scrollLeft = Math.max(0, (lon + 125) * 4 / 1100 * w.scrollWidth - w.clientWidth / 2); };

const SECTIONS = [['city', ['城市', 'City']], ['life', ['日常生活', 'Daily life']], ['inv', ['发明', 'Inventions']], ['arch', ['建筑', 'Architecture']], ['trade', ['贸易', 'Trade']], ['lang', ['语言', 'Language']], ['belief', ['信仰', 'Beliefs']], ['people', ['人物', 'People']], ['time', ['大事', 'Events']]];
const card = (t, body) => `<div class="card"><h3>${NB(t)}</h3>${DESC(body)}</div>`;
function civPage(id) {
  const c = civ(id); if (!c) return civList();
  const S = SCENES[id];
  view.innerHTML = `<div class="page">
    <div class="scroller">${CIVS.map(x => `<a class="chip${x.id === id ? ' on' : ''}" href="#civ-${x.id}">${x.icon} ${esc(P(x.name))}</a>`).join('')}</div>
    <h1 style="margin:12px 0 8px">${c.icon} ${NB(c.name)}</h1>
    <a href="#walk-${id}"><img class="banner" src="${THUMBS[id] || ''}" alt="${esc(P(S.place))}"></a>
    <div class="facts"><span>🗓 ${esc(P(c.dates))}</span><span>📍 ${esc(P(c.region))}</span></div>
    ${DESC(c.intro)}
    <p><a class="btn" href="#walk-${id}">🚶 ${T1('走进', 'Walk: ')}${esc(P(S.place))}</a></p>
    <div class="sticky"><div class="scroller">${SECTIONS.filter(s => s[0] !== 'people' || c.people.length).map(s => `<button type="button" class="chip" data-sec="${s[0]}">${esc(P(s[1]))}</button>`).join('')}</div></div>
    <h2 class="sec" id="s-city">${T1('复原城市', 'The reconstructed city')}</h2>
    <p class="small muted">${esc(P(S.note))}</p>
    <div class="chips">${c.cities.map((x, i) => `<button type="button" class="chip" data-city="${i}">📍 ${NB([x[0], x[1]])}</button>`).join('')}</div>
    <h2 class="sec" id="s-life">${T1('日常生活', 'Everyday life')}</h2><div class="grid">${c.life.map(([t, b]) => card(t, b)).join('')}</div>
    <h2 class="sec" id="s-inv">${T1('发明与技术', 'Inventions')}</h2><div class="grid">${c.inventions.map(([t, b]) => card(t, b)).join('')}</div>
    <h2 class="sec" id="s-arch">${T1('建筑与尺寸', 'Architecture and size')}</h2><div class="grid">${c.arch.map(([t, b, d]) => `<div class="card"><h3>${NB(t)}</h3><span class="dim">📏 ${esc(P(d))}</span>${DESC(b)}<button type="button" class="chip" data-wiki="${esc(t[1].replace(/[“”"]/g, ''))}">📖 ${T1('维基百科', 'Wikipedia')}</button></div>`).join('')}</div>
    <h2 class="sec" id="s-trade">${T1('贸易', 'Trade')}</h2><div class="card">${DESC(c.trade.text)}<p><b>${T1('输出', 'Out')}：</b>${esc(P(c.trade.out))}<br><b>${T1('输入', 'In')}：</b>${esc(P(c.trade.in))}</p></div>
    <div style="margin-top:8px">${mapSVG([id], ROUTES.filter(r => r.id === id || (id === 'china' && r.id === 'silk') || (id === 'meso' && (r.id === 'indus' || r.id === 'silk')) || (id === 'rome' && (r.id === 'med' || r.id === 'silk')) || (id === 'egypt' && (r.id === 'nile' || r.id === 'med')) || (id === 'greece' && r.id === 'med')).map(r => r.id), T1('贸易路线图', 'Trade map'))}</div>
    <h2 class="sec" id="s-lang">${T1('语言与文字', 'Language and writing')}</h2><div class="card"><h3>${NB(c.lang.name)}</h3><p class="muted">${esc(P(c.lang.script))}</p>${c.lang.sample ? `<p class="sample">${esc(c.lang.sample)}</p>` : ''}<p class="small muted" style="text-align:center">${esc(P(c.lang.sampleNote))}</p>${DESC(c.lang.text)}<a class="chip" href="#compare-numbers">🔢 ${T1('用古代数字写一个数', 'Write a number their way')}</a></div>
    <h2 class="sec" id="s-belief">${T1('文化与信仰', 'Culture and beliefs')}</h2><div class="grid">${c.beliefs.map(([t, b]) => card(t, b)).join('')}</div>
    ${c.people.length ? `<h2 class="sec" id="s-people">${T1('认识几个人', 'People to know')}</h2><div class="grid">${c.people.map(([n, w, t]) => `<div class="card"><h3>${NB(n)}</h3><span class="dim">${esc(P(w))}</span>${DESC(t)}<button type="button" class="chip" data-wiki="${esc(n[1])}">📖 ${T1('维基百科', 'Wikipedia')}</button></div>`).join('')}</div>` : ''}
    <h2 class="sec" id="s-time">${T1('大事年表', 'Key events')}</h2>${EVENTS[id].map(([y, zh, en]) => `<div class="ev-row"><span class="y">${esc(year(y, true))}</span><span class="dot" style="--c:${c.color}"></span><div>${NB([zh, en])}</div></div>`).join('')}
    <p style="margin-top:14px"><button type="button" class="chip" data-wiki="${esc(c.wiki)}">📖 ${T1('在维基百科读更多', 'Read more on Wikipedia')}</button></p>
  </div>`;
  $$('[data-sec]', view).forEach(b => b.onclick = () => $('#s-' + b.dataset.sec).scrollIntoView({behavior: 'smooth'}));
  $$('[data-wiki]', view).forEach(b => b.onclick = () => popWiki(b.dataset.wiki));
  $$('[data-city]', view).forEach(b => b.onclick = () => { const x = c.cities[+b.dataset.city]; popMap(x[3], x[2], 11, P([x[0], x[1]])); });
  centreMap($('.mapwrap', view), c.cities[0][2] + ({rome: 0, china: -25, egypt: 0, greece: 0, meso: 8}[id] || 0));
  const on = $('.scroller .chip.on', view); if (on) on.parentNode.scrollLeft = on.offsetLeft - 40;
}

/* ---------- timeline ---------- */
let nowYear = store.get('year', -1250), tlFilter = 'all';
const T0 = -3600, T2 = 1700;
function statusAt(c, y) {
  const list = PERIODS[c.id], p = list.find(q => y >= q[0] && y < q[1]) || (y === list[list.length - 1][1] ? list[list.length - 1] : null);
  const ev = EVENTS[c.id].filter(e => e[0] <= y).pop();
  if (p) return {on: true, title: P([p[2], p[3]]), ev};
  if (y < list[0][0]) return {on: false, title: ev ? T1('早期聚落阶段', 'Early settlements') : T1('这里的故事还没开始', 'Not yet begun'), ev};
  if (y >= list[list.length - 1][1]) return {on: false, title: T1('这个时代已经结束', 'This era has ended'), ev: null};
  return {on: false, title: T1('过渡时期', 'Between periods'), ev};
}
function drawNow() {
  $('#yearOut').textContent = year(nowYear);
  $('#nowList').innerHTML = CIVS.map(c => { const s = statusAt(c, nowYear);
    return `<a class="now${s.on ? '' : ' off'}" href="#civ-${c.id}"><i>${c.icon}</i><div><b>${esc(P(c.name))}</b> · ${esc(s.title)}${s.ev ? `<div class="small muted">${T1('最近的大事：', 'Latest: ')}${esc(year(s.ev[0], true))} ${esc(P([s.ev[1], s.ev[2]]))}</div>` : ''}</div></a>`; }).join('');
  const x = 96 + (nowYear - T0) / (T2 - T0) * 596, l = $('#yearLine'); if (l) { l.setAttribute('x1', x); l.setAttribute('x2', x); }
}
function gantt() {
  const X = y => 96 + (y - T0) / (T2 - T0) * 596, order = [...CIVS].sort((a, b) => a.span[0] - b.span[0]);
  let s = '';
  for (let y = -3000; y <= 1500; y += 1000) s += `<line x1="${X(y)}" x2="${X(y)}" y1="4" y2="${order.length * 30 + 4}" stroke="var(--line)"/><text class="axis" x="${X(y)}" y="${order.length * 30 + 18}" text-anchor="middle">${esc(year(y, true))}</text>`;
  order.forEach((c, i) => { const y = 8 + i * 30; s += `<a href="#civ-${c.id}"><text x="0" y="${y + 15}">${c.icon} ${esc(lang() === 'en' ? c.name[1].replace('Ancient ', '') : c.name[0])}</text><rect x="${X(c.span[0])}" y="${y}" width="${Math.max(4, X(c.span[1]) - X(c.span[0]))}" height="20" rx="6" fill="${c.color}"/></a>`; });
  return `<svg class="gantt" viewBox="0 0 700 ${order.length * 30 + 24}" role="img" aria-label="${T1('文明时间对比图', 'Comparative timeline')}">${s}<line id="yearLine" y1="0" y2="${order.length * 30 + 6}" stroke="var(--ink)" stroke-width="2"/></svg>`;
}
function drawEvents() {
  const all = CIVS.filter(c => tlFilter === 'all' || c.id === tlFilter).flatMap(c => EVENTS[c.id].map(e => [c, ...e])).sort((a, b) => a[1] - b[1]);
  $('#evList').innerHTML = all.map(([c, y, zh, en]) => `<div class="ev-row"><span class="y">${esc(year(y, true))}</span><span class="dot" style="--c:${c.color}"></span><div><b>${esc(P(c.name))}</b> · ${NB([zh, en])}</div></div>`).join('');
  $$('[data-f]', view).forEach(b => b.classList.toggle('on', b.dataset.f === tlFilter));
}
function timeline() {
  view.innerHTML = `<div class="page"><h1>${T1('那一年，世界在做什么？', 'What was the world doing that year?')}</h1>
    <div class="yearbox" id="yearOut"></div>
    <input type="range" id="yearIn" min="-3500" max="1550" step="10" value="${nowYear}" aria-label="${T1('年份', 'Year')}">
    <div class="scroller">${[[-2560, '大金字塔', 'Great Pyramid'], [-1250, '埃及街道', 'Egypt street'], [-500, '孔子与希腊', 'Confucius & Greece'], [100, '汉与罗马', 'Han & Rome'], [750, '蒂卡尔', 'Tikal'], [1500, '印加', 'Inca']].map(([y, zh, en]) => `<button type="button" class="chip" data-y="${y}">${esc(P([zh, en]))}</button>`).join('')}</div>
    <div id="nowList"></div>
    <h2 class="sec">${T1('并排时间线', 'Side by side')}</h2>${gantt()}
    <p class="small muted">${T1('色条是大致的主要时期，起止都有不同划法。', 'Bars show rough main eras; start and end dates can be drawn differently.')}</p>
    <h2 class="sec">${T1('全部大事', 'All events')}</h2>
    <div class="scroller"><button type="button" class="chip" data-f="all">${T1('全部', 'All')}</button>${CIVS.map(c => `<button type="button" class="chip" data-f="${c.id}">${c.icon} ${esc(P(c.name))}</button>`).join('')}</div>
    <div id="evList"></div></div>`;
  const input = $('#yearIn');
  input.oninput = () => { nowYear = +input.value || 1; store.set('year', nowYear); drawNow(); };
  $$('[data-y]', view).forEach(b => b.onclick = () => { nowYear = +b.dataset.y; input.value = nowYear; store.set('year', nowYear); drawNow(); });
  $$('[data-f]', view).forEach(b => b.onclick = () => { tlFilter = b.dataset.f; drawEvents(); });
  drawNow(); drawEvents();
}

/* ---------- compare ---------- */
let cmpA = store.get('a', 'egypt'), cmpB = store.get('b', 'china');
function overlap(a, b) {
  const lo = Math.max(a.span[0], b.span[0]), hi = Math.min(a.span[1], b.span[1]);
  const yrs = n => Math.round(n / 10) * 10;
  if (a === b) return T1('选两个不同的文明。', 'Pick two different ones.');
  if (hi > lo) return T1(`两者大约同时存在了 ${yrs(hi - lo)} 年（${year(lo, true)} 到 ${year(hi, true)}）。`, `They existed side by side for about ${yrs(hi - lo)} years (${year(lo, true)} to ${year(hi, true)}).`);
  return T1(`两者没有同时存在过，中间隔了约 ${yrs(lo - hi)} 年。`, `They never existed at the same time: about ${yrs(lo - hi)} years lie between them.`);
}
function drawPair() {
  const a = civ(cmpA), b = civ(cmpB);
  $('#pairOut').innerHTML = `<p class="callout">${esc(overlap(a, b))}</p>
    <div class="pair">${[a, b].map(c => `<a class="tile" href="#walk-${c.id}"><img src="${THUMBS[c.id] || ''}" alt=""><span><b>${esc(P(c.name))}</b><small>${esc(P(c.dates))}</small></span></a>`).join('')}</div>
    <div class="vs">${ROWS.map(([t, cells]) => `<h4>${esc(P(t))}</h4><div class="pair"><div>${NB(cells[a.id])}</div><div>${NB(cells[b.id])}</div></div>`).join('')}</div>`;
}
/* numbers as each culture wrote them */
const rep = (s, n) => s.repeat(n);
function egyptNum(n) { const G = [[1000, '𓆼'], [100, '𓍢'], [10, '𓎆'], [1, '𓏺']]; let out = ''; for (const [v, g] of G) { const k = Math.floor(n / v); n %= v; out += rep(g, k) + (k ? ' ' : ''); } return out; }
function babylon(n) { const d = []; do { d.unshift(n % 60); n = Math.floor(n / 60); } while (n); return d.map(x => x ? rep('𒌋', Math.floor(x / 10)) + rep('𒁹', x % 10) : '␣').join('　'); }
function chinese(n) { const D = '零一二三四五六七八九', U = ['', '十', '百', '千']; let out = '', zero = false; const s = String(n); for (let i = 0; i < s.length; i++) { const d = +s[i], u = s.length - 1 - i; if (!d) zero = true; else { if (zero) out += '零'; zero = false; out += D[d] + U[u]; } } return out.replace(/^一十/, '十'); }
function greek(n) { const G = ['', 'αβγδεϛζηθ', 'ικλμνξοπϟ', 'ρστυφχψωϡ']; const th = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, t = Math.floor(n / 10) % 10, u = n % 10; return (th ? '͵' + G[1][th - 1] : '') + (h ? G[3][h - 1] : '') + (t ? G[2][t - 1] : '') + (u ? G[1][u - 1] : '') + 'ʹ'; }
function roman(n) { let out = ''; for (const [v, s] of [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { out += s; n -= v; } return out; }
function maya(n) {
  const d = []; do { d.unshift(n % 20); n = Math.floor(n / 20); } while (n);
  return d.map(x => { let s = ''; if (!x) s = '<ellipse cx="24" cy="24" rx="17" ry="9" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M14 20q10 8 20 0" fill="none" stroke="currentColor" stroke-width="2"/>'; else { const bars = Math.floor(x / 5), dots = x % 5; let y = 42; for (let i = 0; i < bars; i++) { s += `<rect x="6" y="${y - 6}" width="36" height="6" rx="3" fill="currentColor"/>`; y -= 9; } for (let i = 0; i < dots; i++) s += `<circle cx="${24 + (i - (dots - 1) / 2) * 10}" cy="${y - 4}" r="4" fill="currentColor"/>`; } return `<svg width="48" height="46" viewBox="0 0 48 46" style="display:block;background:var(--soft);border-radius:8px;margin:2px 0">${s}</svg>`; }).join('');
}
function quipu(n) {
  const d = String(n).split('').map(Number), H = 40 + d.length * 46;
  let s = `<path d="M22 0V${H}" stroke="#a06a2c" stroke-width="4" fill="none"/>`;
  d.forEach((x, i) => { const y = 26 + i * 46; for (let k = 0; k < x; k++) s += `<circle cx="22" cy="${y + (k - (x - 1) / 2) * 4.6}" r="5" fill="#8a5a22" stroke="#e9d3a4" stroke-width="1"/>`; });
  return `<svg width="44" height="${H}" viewBox="0 0 44 ${H}">${s}</svg>`;
}
function drawNum() {
  let n = Math.floor(+$('#numIn').value);
  if (!(n >= 1 && n <= 9999)) { $('#numOut').innerHTML = `<p class="muted">${T1('请输入 1 到 9999 之间的整数。', 'Enter a whole number from 1 to 9999.')}</p>`; return; }
  store.set('num', n);
  const row = (name, note, out) => `<div class="numsys"><b>${esc(P(name))}<br><span class="small muted">${esc(P(note))}</span></b><div>${out}</div></div>`;
  $('#numOut').innerHTML = row(['埃及', 'Egypt'], ['个、十、百、千各有符号', 'a sign for each power of ten'], egyptNum(n))
    + row(['巴比伦', 'Babylon'], ['60 进位', 'base 60'], babylon(n)) + row(['中国', 'China'], ['今天的写法示意', 'shown in today’s characters'], chinese(n))
    + row(['希腊', 'Greece'], ['字母当数字', 'letters as numbers'], greek(n)) + row(['罗马', 'Rome'], ['罗马数字', 'Roman numerals'], n < 4000 ? roman(n) : `<span class="small">${T1('超过 3999 需另加记号', 'above 3999 needs extra marks')}</span>`)
    + row(['玛雅', 'Maya'], ['20 进位，从上往下读', 'base 20, read downward'], maya(n)) + row(['印加结绳', 'Inca quipu'], ['示意：每组结是一位数', 'simplified: one knot group per digit'], quipu(n));
}
function compare(sub) {
  const opts = sel => CIVS.map(c => `<option value="${c.id}"${c.id === sel ? ' selected' : ''}>${c.icon} ${esc(P(c.name))}</option>`).join('');
  view.innerHTML = `<div class="page"><h1>${T1('比较文明', 'Compare civilizations')}</h1>
    <div class="pair"><select id="selA" aria-label="${T1('第一个', 'First')}">${opts(cmpA)}</select><select id="selB" aria-label="${T1('第二个', 'Second')}">${opts(cmpB)}</select></div>
    <div id="pairOut"></div>
    <h2 class="sec" id="numbers">${T1('用古代数字写你的数', 'Your number, their way')}</h2>
    <input type="number" id="numIn" min="1" max="9999" value="${store.get('num', 2026)}" inputmode="numeric" aria-label="${T1('输入一个数', 'Type a number')}">
    <div id="numOut"></div>
    <p class="small muted">${T1('各文明的记数法在不同时期并不相同；这里是简化示意。印度河的记数方式还不清楚。古文字符号要手机字体支持才能显示。', 'Numerals changed over time; these are simplified. How the Indus people wrote numbers is not known. Ancient signs need font support on your phone.')}</p>
    <h2 class="sec">${T1('总表（左右滑动）', 'Full table (swipe sideways)')}</h2>
    <div class="scroll"><table class="cmp"><tr><th></th>${CIVS.map(c => `<th>${c.icon} ${esc(P(c.name))}</th>`).join('')}</tr>${ROWS.map(([t, cells]) => `<tr><th>${esc(P(t))}</th>${CIVS.map(c => `<td>${esc(P(cells[c.id]))}</td>`).join('')}</tr>`).join('')}</table></div></div>`;
  $('#selA').onchange = e => { cmpA = e.target.value; store.set('a', cmpA); drawPair(); };
  $('#selB').onchange = e => { cmpB = e.target.value; store.set('b', cmpB); drawPair(); };
  $('#numIn').oninput = drawNum;
  drawPair(); drawNum();
  if (sub === 'numbers') $('#numbers').scrollIntoView();
}

/* ---------- the walk screen ---------- */
/* the MIT licence of the people library asks for this notice to travel with copies */
const ROCKETBOX_LICENCE = 'Microsoft Rocketbox · MIT License · Copyright (c) 2020 Microsoft. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.';
let walkId = null, walkSel = -1, hintT;
function walkInfo() {
  const S = SCENES[walkId], c = civ(walkId);
  $('#wName').textContent = P(S.place);
  $('#wInfo').innerHTML = `<div class="scroller">${CIVS.map(x => `<a class="chip${x.id === walkId ? ' on' : ''}" href="#walk-${x.id}" data-swap>${x.icon} ${esc(P(x.name))}</a>`).join('')}</div>
    <p class="small muted" style="margin:6px 0 2px">🗓 ${esc(P(S.when))}</p>
    <details class="note"><summary>${T1('哪些是确定的，哪些是想象的？', 'What is known and what is imagined?')}</summary>${DESC(S.note)}</details>
    ${S.spots.map((s, i) => `<button type="button" class="spot${i === walkSel ? ' on' : ''}" data-spot="${i}" aria-expanded="${i === walkSel}"><b><span class="num">${i + 1}</span><span>${NB(s.title)} ${evTag(s.ev)}</span></b>${i === walkSel ? `<span class="body">${DESC(s.text)}</span>` : ''}</button>`).join('')}
    <p><a class="btn" href="#civ-${walkId}">${c.icon} ${T1('了解这个文明', 'About this civilization')}</a></p>
    <details class="note"><summary>${T1('人物模型的来源', 'Where the people come from')}</summary><p class="small muted">${T1('街上的男女老少、雕像的身体和面部，以及动作，来自微软 Rocketbox 虚拟人素材库（MIT 许可），衣着为本页制作。动作是真人动作捕捉。面孔是现代人的素材，并非复原任何古代人；说话只有口型和手势，没有声音。', 'The bodies, faces and motion-captured movements of the people and statues are from the Microsoft Rocketbox avatar library (MIT licence); the clothing was made for this page. The faces are modern library faces, not reconstructions of ancient people. They move their mouths and hands when they talk, but have no voices.')}</p><p class="small muted">${ROCKETBOX_LICENCE}</p></details>`;
  $$('[data-spot]', $('#wInfo')).forEach(b => b.onclick = () => { const i = +b.dataset.spot; if (viewer) { viewer.goSpot(i); syncModes(); } selectSpot(i); });
  $$('[data-swap]', $('#wInfo')).forEach(a => a.onclick = e => { e.preventDefault(); location.replace(a.getAttribute('href')); });
  const on = $('#wInfo .scroller .on'); if (on) on.parentNode.scrollLeft = on.offsetLeft - 40;
}
function selectSpot(i) {
  walkSel = i; if (viewer) viewer.sel = i;
  const box = $('#wInfo'), y = box.scrollTop; walkInfo(); box.scrollTop = y;
  const el = $(`#wInfo [data-spot="${i}"]`); if (el) box.scrollTo({top: el.offsetTop - box.offsetTop - 6, behavior: 'smooth'});
}
function syncModes() {
  const bird = viewer && viewer.mode === 'bird', tour = viewer && viewer.tour;
  $('#wBird').textContent = bird ? `🚶 ${T1('回到街上', 'Street')}` : `🦅 ${T1('俯瞰', 'From above')}`;
  $('#wBird').setAttribute('aria-pressed', !!bird);
  $('#wTour').textContent = tour ? `⏸ ${T1('停下', 'Stop')}` : `▶ ${T1('带我逛', 'Stroll')}`;
  $('#wTour').setAttribute('aria-pressed', !!tour);
  $('#wTour').hidden = !!bird; $('#wPad').hidden = !!bird;
}
function hint() {
  const h = $('#wHint'); h.style.opacity = 1;
  h.innerHTML = `<span>${viewer && viewer.mode === 'bird' ? T1('拖动旋转，双指缩放', 'Drag to turn, pinch to zoom') : T1('拖动环顾 · 按住 ▲ 走路 · 点数字', 'Drag to look · hold ▲ to walk · tap numbers')}</span>`;
  clearTimeout(hintT); hintT = setTimeout(() => { h.style.opacity = 0; }, 5000);
}
function openWalk(id) {
  const fresh = walkId !== id;
  walkId = id; if (fresh) walkSel = -1;
  $('#walk').hidden = false; view.inert = true;
  walkInfo(); if (fresh) $('#wInfo').scrollTop = 0;
  const v = getViewer(), st = $('#wStage');
  if (!v) { if (!$('.nogl', st)) st.insertAdjacentHTML('afterbegin', `<div class="nogl">${noGL()}</div>`); $('#wHint').innerHTML = `<span>${T1('这台设备无法显示 3D', '3D is not available on this device')}</span>`; return; }
  $('#wHint').innerHTML = `<span>${T1('正在搭建街道…', 'Building the street…')}</span>`; $('#wHint').style.opacity = 1;
  setTimeout(() => {
    if (walkId !== id || $('#walk').hidden) return;
    loadScene(id); v.mode = 'walk'; v.tour = false; v.sel = walkSel; v.keyboard = true;
    v.onDrag = () => { $('#wHint').style.opacity = 0; };
    v.mount(st, {markers: true, onSpot: i => { selectSpot(i); syncModes(); }});
    syncModes(); hint();
  }, 40);
}
function closeWalk() { $('#walk').hidden = true; view.inert = false; walkId = null; if (viewer) { viewer.tour = false; viewer.keyboard = false; if (viewer.wrap === $('#wStage')) viewer.unmount(); } }

$('#wClose').onclick = () => { if (walkFromApp) history.back(); else location.hash = lastPage || 'streets'; };
const stepCity = d => { const i = CIVS.findIndex(c => c.id === walkId); location.replace('#walk-' + CIVS[(i + d + CIVS.length) % CIVS.length].id); };
$('#wPrev').onclick = () => stepCity(-1); $('#wNext').onclick = () => stepCity(1);
$('#wBird').onclick = () => { if (!viewer) return; viewer.setMode(viewer.mode === 'bird' ? 'walk' : 'bird'); syncModes(); hint(); };
$('#wTour').onclick = () => { if (!viewer) return; viewer.tour = !viewer.tour; viewer.fly = null; if (viewer.tour) { const p = viewer.def.path; let best = 0, bd = 1e9; p.forEach(([x, z], i) => { const d = Math.hypot(x - viewer.pos.x, z - viewer.pos.z); if (d < bd) { bd = d; best = i; } }); viewer.tourAt = bd < .5 ? best : Math.max(0, best - 1); if (bd >= .5) { viewer.tourAt = best - viewer.tourDir; } } syncModes(); };
$$('#wPad button').forEach(b => {
  const set = on => { if (!viewer) return; if (b.dataset.move) viewer.move.f = on ? +b.dataset.move : 0; else viewer.move.turn = on ? +b.dataset.turn : 0; if (on) { viewer.tour = false; syncModes(); $('#wHint').style.opacity = 0; } };
  b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} set(true); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => set(false));
  b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(true); } });
  b.addEventListener('keyup', () => set(false));
  b.addEventListener('contextmenu', e => e.preventDefault());
});

/* ---------- routing: plain #name links only ---------- */
let lastPage = null, walkFromApp = false;
const scrolls = {};
function route() {
  closePop();
  const [r = 'home', id] = (location.hash.slice(1) || 'home').split('-');
  if (r === 'walk' && SCENES[id]) {
    if (!lastPage) { render('streets'); lastPage = 'streets'; setNav('streets'); walkFromApp = false; }
    else { if ($('#walk').hidden) walkFromApp = true; if (lastPage === 'home' && viewer) viewer.tour = false; }
    openWalk(id); return;
  }
  walkFromApp = false;
  const wasWalk = !$('#walk').hidden, key = id ? r + '-' + id : r;
  if (wasWalk) closeWalk();
  if (lastPage) scrolls[lastPage] = view.scrollTop;
  if (viewer && viewer.wrap) viewer.unmount();
  render(r, id); lastPage = key; setNav(r === 'civ' ? 'civs' : r);
  view.scrollTop = wasWalk ? scrolls[key] || 0 : 0;
  if (r === 'compare' && id === 'numbers') $('#numbers').scrollIntoView();
}
function render(r, id) {
  ({home, streets, civs: civList, civ: () => civPage(id), time: timeline, compare: () => compare(id)}[r] || home)();
}
function setNav(r) { $$('#nav a').forEach(a => { a.classList.toggle('on', a.dataset.r === r); a.setAttribute('aria-current', a.dataset.r === r ? 'page' : 'false'); }); }
addEventListener('hashchange', route);

function applyLang() {
  document.documentElement.lang = lang() === 'en' ? 'en' : 'zh-CN';
  $$('#langs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang()));
  $$('#nav span').forEach(s => s.textContent = T1(s.dataset.zh, s.dataset.en));
}
$$('#langs button').forEach(b => b.onclick = () => {
  setLang(b.dataset.lang); applyLang();
  const top = view.scrollTop, key = lastPage || 'home', [r, id] = key.split('-');
  if (viewer && viewer.wrap === $('#heroStage')) viewer.unmount();
  render(r, id); view.scrollTop = top;
  if (!$('#walk').hidden) { walkInfo(); syncModes(); }
});
function theme(d) { document.documentElement.classList.toggle('dark', d); }
theme(store.get('dark', false));
$('#btnTheme').onclick = () => { const d = !document.documentElement.classList.contains('dark'); theme(d); store.set('dark', d); };
if (THUMBS.logo) { const l = $('#logo'); l.textContent = ''; l.style.backgroundImage = `url(${THUMBS.logo})`; }
applyLang(); route();
