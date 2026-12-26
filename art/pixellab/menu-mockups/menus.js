// Mock-ups of the main menu. Each is a stage of 1280x720, the size the game is drawn at, scaled to fit.
const ICON = { play: 0, intel: 1, medal: 2, face: 3, gear: 4, glass: 5, crate: 6, bag: 7, quill: 8, bugle: 9, map: 10, flag: 11, cannon: 12, back: 13 };
const icon = (n, size = 32) => `<i class="ic" style="--n:${ICON[n]};--s:${size}px"></i>`;
const ITEMS = [
  ['Continue', 'bugle', 'Antietam, turn 4 of 16'],
  ['Campaigns', 'map', 'The Army of the Potomac'],
  ['Single battle', 'cannon', 'Any battle, either side'],
  ['Intel', 'intel', 'Units, people and places'],
  ['Achievements', 'medal', '7 of 61 battles won'],
  ['Options', 'gear', 'Sound, looks and rules'],
];
const buttons = (f, items = ITEMS) => items.map(([name, pic, note], i) => `<button class="b b${i}" style="--i:${i}">${f(name, pic, note, i)}</button>`).join('');
const logo = (n, w, x, y, more = '') => `<img class="logo" alt="Most Uncivil" src="art/l-${n}.png" style="width:${w}px;left:${x}px;top:${y}px;${more}">`;
const bg = (n) => `<img class="bg" alt="" src="art/${n}.png">`;
const foot = (cls = '') => `<div class="foot ${cls}"><button>Player 1</button><button>Tutorial</button><button>Changes</button><button>Report a bug</button><span>v0.15.1</span></div>`;

const hexes = () => {
  const rows = ['ggggfffggrgggghhg', 'gggffffgrrggghhhg', 'ggfffggrrgtggghhg', 'gggfggrrgggggghgg', 'hgggggrgggttggggg', 'hhggggrrggtgggffg', 'hhhggggrrggggfffg', 'ghhgtgggrrggffffg', 'gggggggggrrggffgg', 'gffgggttggrrggggg'];
  const color = { g: '#00aa00', f: '#005500', r: '#0000aa', h: '#aa5500', t: '#aaaaaa' };
  const R = 38, W = Math.sqrt(3) * R;
  let s = '';
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    const cx = x * W + (y % 2 ? W / 2 : 0), cy = y * R * 1.5;
    const p = [0, 1, 2, 3, 4, 5].map((k) => `${(cx + R * Math.sin((k * Math.PI) / 3)).toFixed(1)},${(cy - R * Math.cos((k * Math.PI) / 3)).toFixed(1)}`).join(' ');
    s += `<polygon points="${p}" fill="${color[c]}" stroke="#000" stroke-width="2"/>`;
    if (c === 'f') s += `<path d="M${cx - 12} ${cy + 10}l12-24l12 24z" fill="#55ff55"/>`;
    if (c === 'h') s += `<path d="M${cx - 16} ${cy + 8}l10-14l6 8l6-12l10 18z" fill="#ffff55"/>`;
    if (c === 't') s += `<path d="M${cx - 12} ${cy + 10}v-12h8v-8h8v8h8v12z" fill="#555"/>`;
  }));
  const chit = (x, y, side, sign, n) => {
    const cx = x * W + (y % 2 ? W / 2 : 0), cy = y * R * 1.5;
    s += `<g transform="translate(${cx - 23} ${cy - 23})"><rect x="3" y="3" width="46" height="46"/><rect width="46" height="46" fill="${side ? '#aa0000' : '#5555ff'}" stroke="#fff" stroke-width="2"/><rect x="10" y="7" width="26" height="16" fill="none" stroke="#fff" stroke-width="2"/>${sign === 'x' ? '<path d="M10 7l26 16M36 7l-26 16" stroke="#fff" stroke-width="2"/>' : sign === '/' ? '<path d="M10 23l26-16" stroke="#fff" stroke-width="2"/>' : '<circle cx="23" cy="15" r="4" fill="#fff"/>'}<text x="23" y="42" text-anchor="middle" fill="#fff" font-size="20" font-family="VT323">${n}</text></g>`;
  };
  [[8, 1, 0, 'x', '4-3'], [9, 1, 0, 'x', '5-3'], [9, 3, 0, '.', '7-2'], [11, 2, 0, 'x', '4-3'], [12, 5, 0, '/', '2-6'], [4, 2, 1, 'x', '4-3'], [5, 3, 1, 'x', '6-3'], [5, 5, 1, '.', '5-2'], [7, 7, 1, 'x', '3-3'], [3, 4, 1, '/', '3-6']].forEach((c) => chit(...c));
  return `<svg class="hex" viewBox="20 0 1080 540">${s}</svg>`;
};

const MENUS = [
  ['generals', 'Two generals', 'Bright handheld tactics, in the mood of Advance Wars', () => bg('commanders') + logo('cartoon', 470, 44, 22) + `<nav>${buttons((n, p) => icon(p, 48) + `<b>${n}</b>`)}</nav>` + foot()],
  ['little', 'Little battlefield', 'Quiet and sparse, in the mood of Into the Breach', () => bg('diorama') + logo('clean', 330, 84, 50) + `<nav>${buttons((n, p, t, i) => `<b>${n}</b>${i ? '' : `<small>${t}</small>`}`)}</nav>` + foot()],
  ['pilot', 'Pilothouse', 'Dark iron and lamps, in the mood of StarCraft', () => bg('console') + logo('steel', 560, 360, 12) + `<nav>${buttons((n, p, t) => `<b>${n}</b><small>${t}</small>`)}</nav>` + foot()],
  ['bayonets', 'Crossed bayonets', 'Big, heroic and burning, in the mood of Warcraft', () => bg('fort') + logo('gold', 440, 810, 20) + `<nav>${buttons((n) => `<b>${n}</b>`)}</nav>` + foot()],
  ['arcade', 'Ironclads at midnight', 'A 16-bit arcade cabinet', () => bg('ironclads') + logo('arcade', 560, 360, 14) + `<nav>${buttons((n) => `<b>${n}</b>`)}</nav><p class="score">1 PLAYER &nbsp; HI-SCORE 001863</p>` + foot()],
  ['cards', 'Picture cards', 'A modern phone and tablet wargame: large cards, made for a thumb', () => `<div class="head">${logo('paper', 210, 28, 8)}<button>${icon('face', 48)}Player 1</button><button>${icon('gear', 48)}Options</button></div><nav>${buttons((n, p, t, i) => `<img alt="" src="art/${['boxart', 'parchment', 'battle', 'desk', 'dawn'][i]}.png"><span>${icon(p, 44)}<b>${n}</b><small>${t}</small></span>`, ITEMS.slice(0, 5))}</nav>`],
  ['box', 'Box lid', 'A 1960s board wargame, with cardboard counters for buttons', () => bg('boxart') + logo('ribbon', 760, 260, 22) + `<p class="ages">Ages 9 to 90 · 1 or 2 players · 61 battles</p><nav>${buttons((n, p) => icon(p, 64) + `<b>${n}</b>`)}</nav>` + foot()],
  ['dos', 'Hexes', 'A 1980s computer wargame in 16 colors, with a key for everything', () => hexes() + `<div class="win"><h2>MOST UNCIVIL</h2><p>Battles of the American Civil War</p><nav>${buttons((n, p, t, i) => `<b><u>${i + 1}</u> ${n}</b>`)}</nav></div><div class="bar">F1 Help &nbsp; F2 Tutorial &nbsp; F3 Player 1 &nbsp; F4 Changes &nbsp; F10 Full screen <span>v0.15.1</span></div>`],
  ['paper', 'Front page', 'The menu is the morning paper, and the news is your own campaign', () => `<div class="ears"><span>FAIR AND WARMER</span><span>PRICE TWO CENTS</span></div>${logo('wood', 0, 0, 0)}<h2>Most Uncivil</h2><p class="date">SHARPSBURG, MD. &nbsp;·&nbsp; WEDNESDAY, SEPTEMBER 17, 1862 &nbsp;·&nbsp; BATTLES OF THE AMERICAN CIVIL WAR</p><nav>${buttons((n, p, t, i) => [`<em>ARMY STILL IN THE FIELD</em><b>Continue</b><img alt="" src="art/boxart.png"><small>Antietam, turn 4 of 16. The bridge is not yet taken.</small>`, '<b>Campaigns</b><small>The Army of the Potomac marches again.</small>', '<b>Single battle</b><small>Any field, either side.</small>', '<b>Intel</b><small>Who is who, and where.</small>', '<b>Achievements</b><small>Seven victories so far.</small>', '<b>Options</b><small>Sound, looks and rules.</small>'][i])}</nav>` + foot()],
  ['desk', 'The general’s desk', 'Everything on the desk is a button', () => bg('desk') + logo('script', 300, 489, 200) + `<nav>${buttons((n) => `<b>${n}</b>`)}</nav>` + foot()],
  ['fire', 'Campfire', 'A quiet night in camp, before the battle', () => bg('campfire') + logo('logs', 330, 50, 24) + `<nav>${buttons((n) => `<b>${n}</b>`)}</nav>` + foot()],
  ['dawn', 'First light', 'A film title, with the menu along the bottom', () => bg('dawn') + logo('film', 760, 260, 96) + `<p class="sub">Battles of the American Civil War</p><nav>${buttons((n, p, t, i) => `<b>${n}</b>`)}</nav>` + foot()],
  ['hand', 'Handheld', 'Four shades of green', () => bg('handheld') + logo('hand', 500, 60, 26) + `<nav>${buttons((n) => `<b>${n}</b>`)}</nav>` + foot()],
  ['march', 'The long march', 'A modern indie game: one picture, a few words', () => bg('sunset') + `<h2>most uncivil</h2><nav>${buttons((n) => `<b>${n}</b>`)}</nav>` + foot()],
  ['versus', 'Face to face', 'A fighting game: the two sides, and the menu between them', () => bg('versus') + logo('versus', 370, 455, 14) + `<nav>${buttons((n) => `<b>${n}</b>`)}</nav><button class="side u">U<small>Fight for the Union</small></button><button class="side c">C<small>Fight for the South</small></button>` + foot()],
  ['cat', 'The cat on the carpet', 'Toy soldiers, and something behind them', () => bg('toys') + logo('blocks', 400, 40, 20) + `<nav>${buttons((n, p) => icon(p, 40) + `<b>${n}</b>`)}</nav>` + foot()],
  ['popup', 'Pop-up book', 'Cut paper, with the menu as bookmarks', () => bg('popup') + logo('paper', 330, 20, 14) + `<nav>${buttons((n) => `<b>${n}</b>`)}</nav>` + foot()],
  ['atlas', 'The war map', 'A grand strategy game: the menu is pinned to the map', () => bg('parchment') + `<div class="title">${logo('script', 400, 0, 0, 'position:static')}</div>` + `<nav>${buttons((n, p, t) => `<i class="pin"></i><span><b>${n}</b><small>${t}</small></span>`)}</nav>` + foot()],
  ['bill', 'Recruiting poster', 'A broadside from 1861, printed in wood type', () => `<div class="sheet"><img class="eagle" alt="" src="art/eagle.png">${logo('wood', 430, 0, 0, 'position:static')}<p>BATTLES OF THE AMERICAN CIVIL WAR</p></div><nav>${buttons((n, p, t) => `<b>${n}</b><small>${t}</small>`)}</nav>` + foot()],
  ['live', 'Live battle', 'The game itself, playing behind the menu', () => bg('battle') + `<aside>${logo('cartoon', 330, 0, 0, 'position:static')}<nav>${buttons((n, p, t, i) => icon(p, 44) + `<span><b>${n}</b>${i ? '' : `<small>${t}</small>`}</span>`)}</nav></aside>` + foot()],
  ['crab', 'It came from the Potomac', 'A 1950s monster film', () => bg('crab') + logo('monster', 330, 20, 12) + `<nav>${buttons((n) => `<b>${n}</b>`)}</nav><p class="cry">BLUE AND GRAY AGAINST THE BEAST!</p>` + foot()],
];

const all = document.getElementById('all');
MENUS.forEach(([id, name, about, draw], i) => {
  const card = document.createElement('section');
  card.innerHTML = `<button class="open"><b>${i + 1}</b> ${name}</button><p>${about}</p><div class="frame"><div class="m ${id}">${draw()}</div></div>`;
  card.id = id;
  card.querySelector('.open').onclick = () => { location.hash = id; };
  all.append(card);
});
const fit = () => document.querySelectorAll('.frame').forEach((f) => { f.firstElementChild.style.transform = `scale(${f.clientWidth / 1280})`; });
const show = () => {
  const id = location.hash.slice(1);
  document.querySelectorAll('section').forEach((s) => s.classList.toggle('full', s.id === id));
  document.body.classList.toggle('one', !!id);
  document.getElementById('which').textContent = at() < 0 ? '' : `${at() + 1}. ${MENUS[at()][1]}`;
  fit();
};
addEventListener('resize', fit);
addEventListener('hashchange', show);
const at = () => MENUS.findIndex((m) => m[0] === location.hash.slice(1));
const turn = (by) => { if (at() >= 0) location.hash = MENUS[(at() + by + MENUS.length) % MENUS.length][0]; };
const close = () => { const s = document.querySelector('.full'); location.hash = ''; show(); s?.scrollIntoView(); };
document.getElementById('prev').onclick = () => turn(-1);
document.getElementById('next').onclick = () => turn(1);
document.getElementById('close').onclick = close;
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') close();
  if (e.key === 'ArrowRight') turn(1);
  if (e.key === 'ArrowLeft') turn(-1);
});
show();
