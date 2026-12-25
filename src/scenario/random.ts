// A random battle: map, armies, mission and story made up from one number, so the same number always makes the
// same battle (a saved random battle is rebuilt from its id). Everyone in it is made up.

import { darkAt, daylight } from '../engine/clock';
import { BONUS_EFFECT, type BonusKind } from '../engine/bonus';
import { TERRAIN } from '../engine/data';
import type { AIOrder, Character, DialogLine, GameState, MapLabel, Point, Reinforcement, Scenario, Side, UnitSpec, UnitType, Weather } from '../engine/types';
import { firstWeather, hourOf } from '../engine/weather';
import { climateOf } from './climate';
import { bonusOf, datesFor, isDamp, isRandomBattle, MISSIONS, type Mission, MONTHS, monthsOf, placesFor, randomBattleId, readRandomId, STARTS, type Custom } from './custom';

export { isRandomBattle, randomBattleId, readRandomId, STARTS, type Custom } from './custom';

/** Whether Select battle offers random battles. Off for now (December 2026), at luck3y's wish. Those that were saved or recorded still open. */
export const OFFERS_RANDOM = false as boolean;

/** A fresh number for a new random battle. */
export const newRandomSeed = (): number => Math.floor(Math.random() * 1e9) + 1;

const W = 22;
const H = 15;

/** Small, fast and repeatable. */
function makeRng(seed: number) {
  let a = seed >>> 0 || 1;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  const pick = <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)];
  const chance = (p: number) => next() < p;
  const shuffle = <T>(list: T[]): T[] => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  return { next, int, pick, chance, shuffle };
}
type Rng = ReturnType<typeof makeRng>;

// ---- names ------------------------------------------------------------------

const SURNAMES = [
  'Ashby', 'Barlowe', 'Bratton', 'Carver', 'Colby', 'Dalton', 'Easley', 'Fairfax', 'Fenwick', 'Garland', 'Gilmer', 'Hadley',
  'Harlan', 'Holloway', 'Hollins', 'Kimbrough', 'Langley', 'Linden', 'Mabry', 'Marlow', 'Merritt', 'Norwood', 'Oakes',
  'Pruitt', 'Quarles', 'Radford', 'Rowan', 'Sayer', 'Shelby', 'Talcott', 'Tolliver', 'Vance', 'Wakefield', 'Whitlock',
  'Winslow', 'Yancey', 'Ambler', 'Brandt', 'Corwin', 'Danforth', 'Ellery', 'Prescott', 'Thorne', 'Holcomb', 'Ransom',
];
const FIRST = ['A.', 'B.', 'C.', 'D.', 'E.', 'F.', 'G.', 'H.', 'J.', 'L.', 'M.', 'N.', 'R.', 'S.', 'T.', 'W.'];
const UNION_STATES = ['New York', 'Pennsylvania', 'Ohio', 'Indiana', 'Illinois', 'Michigan', 'Wisconsin', 'Massachusetts', 'Maine', 'Vermont', 'New Jersey', 'Iowa', 'Minnesota', 'Connecticut'];
const CONFEDERATE_STATES = ['Virginia', 'Georgia', 'Alabama', 'Mississippi', 'North Carolina', 'South Carolina', 'Texas', 'Louisiana', 'Tennessee', 'Arkansas', 'Florida'];
const TOWN_ENDS = ['ville', 'burg', ' Crossroads', ' Mills', ' Station', ' Court House', ' Church', ' Springs'];
const STREAMS = ['Creek', 'Run', 'Branch', 'River'];
/** Faces from the random battles' portrait sheet, for made-up generals. */
const UNION_FACES = ['rand_u1', 'rand_u2', 'rand_u3', 'rand_u4'];
const CONFEDERATE_FACES = ['rand_c1', 'rand_c2', 'rand_c3', 'rand_c4'];
/** And for the townspeople, with how each is addressed. */
const TOWNSFOLK: [face: string, title: string][] = [
  ['rand_shopkeeper', 'Mr.'], ['rand_blacksmith', 'Mr.'], ['rand_oldfarmer', 'Old Mr.'], ['rand_freedman', 'Mr.'],
  ['rand_mother', 'Mrs.'], ['rand_widow', 'Widow'], ['rand_young', 'Miss'], ['rand_freedwoman', 'Mrs.'],
];

/** Nicknames for made-up generals' bonuses, by kind. */
const BONUS_NAMES: Record<BonusKind, string[]> = {
  march: ['Hard marcher', 'Old Shoe Leather', 'Up before dawn', 'Never late', 'Quick on the road'],
  attack: ['Fighting parson', 'Old Thunder', 'Leads from the front', 'Bulldog', 'Death or glory'],
  defend: ['Stubborn as a mule', 'Old Rock', 'Not one step back', 'Iron nerves', 'Digs in deep'],
  guns: ['Old Brass', 'Knows his gunnery', 'Long Tom', 'Thunder and smoke', 'Sharp eyes'],
};

const ordinal = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;
const sideName = (s: Side) => (s === 'union' ? 'Union' : 'Confederate');

// ---- the map ----------------------------------------------------------------

interface Ground {
  grid: string[][];
  town: Point[];
  centre: Point;
  labels: MapLabel[];
  streamName: string | null;
  /** Where roads cross the stream, in the order the roads were laid. */
  crossings: Point[];
}

const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;

function blob(r: Rng, grid: string[][], ch: string, cx: number, cy: number, size: number, over = '.') {
  let x = cx;
  let y = cy;
  for (let i = 0; i < size; i++) {
    if (inside(x, y) && grid[y][x] === over) grid[y][x] = ch;
    const [dx, dy] = r.pick([[1, 0], [-1, 0], [0, 1], [0, -1]] as const);
    x = Math.max(0, Math.min(W - 1, x + dx));
    y = Math.max(0, Math.min(H - 1, y + dy));
  }
}

function makeGround(r: Rng, defenderEast: boolean, name: (s: string) => string, needStream: boolean): Ground {
  const grid = Array.from({ length: H }, () => Array.from({ length: W }, () => '.'));
  const labels: MapLabel[] = [];

  // a stream from north to south, crossed by roads at bridges and fords
  const stream = r.chance(0.65) || needStream;
  const crossings: Point[] = [];
  const streamX: number[] = [];
  if (stream) {
    let x = r.int(8, 13);
    for (let y = 0; y < H; y++) {
      streamX.push(x);
      grid[y][x] = '~';
      if (r.chance(0.35)) x = Math.max(6, Math.min(15, x + r.pick([-1, 1])));
    }
  }

  // the town, on the defender's side of the field
  const cx = defenderEast ? r.int(14, 17) : r.int(4, 7);
  const cy = r.int(4, 10);
  const town: Point[] = [];
  const townAt = (x: number, y: number) => {
    if (inside(x, y) && grid[y][x] === '.') {
      grid[y][x] = 't';
      town.push({ x, y });
    }
  };
  townAt(cx, cy);
  for (const [dx, dy] of r.shuffle([[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1]])) if (town.length < r.int(3, 5)) townAt(cx + dx, cy + dy);

  // a road across the field through the town, and sometimes one from north to south
  const road = (from: Point, to: Point) => {
    let { x, y } = from;
    let guard = 0;
    while ((x !== to.x || y !== to.y) && guard++ < 200) {
      if (x !== to.x && (y === to.y || r.chance(0.7))) x += Math.sign(to.x - x);
      else y += Math.sign(to.y - y);
      const here = grid[y][x];
      if (here === '~') {
        grid[y][x] = r.chance(0.5) ? 'B' : 'F';
        crossings.push({ x, y });
      } else if (here === '.' || here === 'f') grid[y][x] = '=';
    }
  };
  road({ x: 0, y: r.int(2, 12) }, { x: cx, y: cy });
  road({ x: cx, y: cy }, { x: W - 1, y: r.int(2, 12) });
  if (r.chance(0.6)) {
    const rx = defenderEast ? cx - r.int(0, 2) : cx + r.int(0, 2);
    road({ x: rx, y: 0 }, { x: cx, y: cy });
    road({ x: cx, y: cy }, { x: rx + r.int(-2, 2), y: H - 1 });
  }
  // a railroad, now and then
  if (r.chance(0.3)) {
    const ry = r.pick([1, 2, 12, 13].filter((y) => Math.abs(y - cy) > 2));
    for (let x = 0; x < W; x++) {
      if (grid[ry][x] === '.') grid[ry][x] = '#';
      else if (grid[ry][x] === '~') grid[ry][x] = 'B';
    }
  }
  // every stream gets at least one crossing
  if (stream && !grid.some((row) => row.some((c) => c === 'B' || c === 'F'))) {
    const y = r.int(3, 11);
    grid[y][streamX[y]] = 'F';
    crossings.push({ x: streamX[y], y });
  }

  // hills, woods and farms
  const hills: Point[] = [];
  for (let i = r.int(3, 5); i > 0; i--) {
    const hx = r.int(1, W - 2);
    const hy = r.int(1, H - 2);
    blob(r, grid, 'h', hx, hy, r.int(3, 6));
    if (grid[hy][hx] === 'h') hills.push({ x: hx, y: hy });
  }
  const woods: Point[] = [];
  for (let i = r.int(8, 12); i > 0; i--) {
    const wx = r.int(0, W - 1);
    const wy = r.int(0, H - 1);
    blob(r, grid, 'f', wx, wy, r.int(5, 12));
    if (grid[wy][wx] === 'f') woods.push({ x: wx, y: wy });
  }
  const farms: Point[] = [];
  for (let i = r.int(4, 6); i > 0; i--) {
    const fx = r.int(1, W - 2);
    const fy = r.int(1, H - 2);
    if (grid[fy][fx] === '.') {
      grid[fy][fx] = 'o';
      farms.push({ x: fx, y: fy });
    }
  }
  // a sunken lane in front of the town, now and then
  if (r.chance(0.3)) {
    const lx = defenderEast ? cx - 3 : cx + 3;
    for (let y = cy - 1; y <= cy + 1; y++) if (inside(lx, y) && grid[y][lx] === '.') grid[y][lx] = 's';
  }

  const townName = name('town');
  labels.push({ text: townName, x: cx, y: cy, area: [[cx - 1, cy - 1, cx + 1, cy + 1, 't']] });
  const streamName = stream ? name('stream') : null;
  if (stream && streamName) labels.push({ text: streamName, x: streamX[2], y: 2, area: [[0, 0, W - 1, H - 1, '~BF']] });
  if (hills[0]) labels.push({ text: `${name('surname')}'s Hill`, x: hills[0].x, y: hills[0].y });
  if (woods[0]) labels.push({ text: `${name('surname')} Woods`, x: woods[0].x, y: woods[0].y });
  for (const f of farms.slice(0, 2)) labels.push({ text: `${name('surname')} farm`, x: f.x, y: f.y });

  return { grid, town, centre: { x: cx, y: cy }, labels, streamName, crossings };
}

// ---- the armies ---------------------------------------------------------------

const passable = (grid: string[][], x: number, y: number, type: UnitType) => {
  const legend: Record<string, keyof typeof TERRAIN> = { '.': 'plain', '=': 'road', '#': 'rail', f: 'woods', h: 'hill', '~': 'river', F: 'ford', B: 'bridge', o: 'house', t: 'town', s: 'lane', '*': 'objective' };
  return Number.isFinite(TERRAIN[legend[grid[y][x]] ?? 'plain'].cost[type]);
};

/** The nearest free tile to (x, y) that the unit can stand on, searching outward. */
function spot(grid: string[][], taken: Set<string>, x: number, y: number, type: UnitType, xs: [number, number]): Point | null {
  for (let d = 0; d < 12; d++) {
    for (let dy = -d; dy <= d; dy++) {
      for (let dx = -d; dx <= d; dx++) {
        if (Math.abs(dx) + Math.abs(dy) !== d) continue;
        const px = x + dx;
        const py = y + dy;
        if (!inside(px, py) || px < xs[0] || px > xs[1] || taken.has(`${px},${py}`) || !passable(grid, px, py, type)) continue;
        taken.add(`${px},${py}`);
        return { x: px, y: py };
      }
    }
  }
  return null;
}

/** Raiders: horsemen, with a gun or two that can keep up. */
function raiderTypes(r: Rng, n: number): UnitType[] {
  const list: UnitType[] = ['horse'];
  while (list.length < n) list.push(r.chance(0.85) ? 'cavalry' : 'horse');
  return list;
}

const TRAINS = ['Ammunition train', 'Commissary wagons', "Quartermaster's wagons", 'Ambulance wagons', 'Forage wagons', 'Reserve ammunition', 'Supply train', 'Headquarters wagons'];

/** What an army that is mostly of one kind is made of, besides the infantry that every army needs: each kind, and the roll below which it is that. */
const MIXES: Record<string, [UnitType, number][]> = {
  infantry: [['infantry', 0.88], ['artillery', 0.96], ['sharpshooter', 1]],
  cavalry: [['cavalry', 0.82], ['horse', 1]],
  guns: [['artillery', 0.75], ['horse', 0.9], ['infantry', 1]],
};

function armyTypes(r: Rng, n: number, attacking: boolean, mix?: string): UnitType[] {
  const list: UnitType[] = [];
  if (mix) {
    for (let i = 0; i < Math.min(2, n - 1); i++) list.push('infantry');
    while (list.length < n) {
      const roll = r.next();
      list.push(MIXES[mix].find(([, below]) => roll < below)![0]);
    }
    return list;
  }
  // enough infantry to take a town
  for (let i = 0; i < (attacking ? 4 : 3); i++) list.push('infantry');
  while (list.length < n) {
    const roll = r.next();
    list.push(roll < 0.5 ? 'infantry' : roll < 0.63 ? 'cavalry' : roll < 0.78 ? 'artillery' : roll < 0.87 ? 'horse' : 'sharpshooter');
  }
  return list;
}

function unitName(r: Rng, side: Side, type: UnitType, used: Set<string>, surname: () => string): string {
  const state = r.pick(side === 'union' ? UNION_STATES : CONFEDERATE_STATES);
  for (let tries = 0; tries < 20; tries++) {
    const n = r.int(1, 30);
    const name =
      type === 'infantry'
        ? `${ordinal(n)} ${state}`
        : type === 'cavalry'
          ? `${ordinal(r.int(1, 12))} ${state} Cavalry`
          : type === 'artillery'
            ? `${surname()}'s ${state} Battery`
            : type === 'horse'
              ? `${surname()}'s Horse Battery`
              : `${state} Sharpshooters`;
    if (!used.has(name)) {
      used.add(name);
      return name;
    }
  }
  return `${ordinal(used.size + 1)} ${state}`;
}

const rankOf = (r: Rng, type: UnitType) => (type === 'artillery' || type === 'horse' ? r.pick(['Capt.', 'Maj.']) : type === 'sharpshooter' ? r.pick(['Maj.', 'Lt. Col.']) : r.pick(['Col.', 'Col.', 'Lt. Col.', 'Brig. Gen.']));

// ---- the battle ---------------------------------------------------------------

/** How often a random battle is dry. Never with snow on the ground. */
export const DRY_CHANCE = 0.25;
/** How often it was fought in the rain, from the first turn to the last, before the weather changed. */
const RAIN_CHANCE = 0.15;

const HOURS_A_TURN = 0.75;

export const randomBattle = (seed: number, custom: Custom = {}): Scenario => skied(seed, burning(seed, timed(seed, dried(seed, custom), custom), custom), custom);

/** The battle somewhere, with the climate of that place, and the weather that it starts in. */
function skied(seed: number, battle: Scenario, custom: Custom): Scenario {
  const r = makeRng(Math.imul(seed, 3266489917) ^ 0x5c1e);
  const month = MONTHS.findIndex((m) => battle.date.startsWith(m));
  // snow lies only where it falls
  const places = placesFor(battle.snow ? { ...custom, ground: 'snow' } : custom, month);
  const placed = { ...battle, climate: climateOf(r.pick(places), month) };
  const rolled = firstWeather(placed, hourOf({ scenario: placed, turn: 1 } as GameState), r.next());
  const startWeather = (custom.weather as Weather | undefined) ?? rolled;
  const { begins } = STARTING[startWeather];
  const brief = (lines: string[]) => (begins ? lines.flatMap((l) => (l.startsWith('VICTORY') ? [begins, l] : [l])) : lines);
  return { ...placed, startWeather, briefing: { union: brief(battle.briefing.union), confederate: brief(battle.briefing.confederate) } };
}

/** What the orders say of the weather at the start, where it matters. */
const STARTING: Record<Weather, { begins?: string }> = {
  clear: {}, cloudy: {},
  fog: { begins: 'There is fog, and nobody sees far.' },
  rain: { begins: 'It is raining, and the powder is wet.' },
  storm: { begins: 'There is a thunderstorm, and the powder is wet.' },
  downpour: { begins: 'It is raining in torrents. The powder is wet, and the fields are mud.' },
  snow: { begins: 'It is snowing, and nobody sees far.' },
};

/** A battle as it was before the weather changed, for a replay or a save from then: a random one could be in the rain all day. */
export function beforeWeather(battle: Scenario): Scenario {
  if (!isRandomBattle(battle.id)) return battle;
  const roll = dryness(readRandomId(battle.id).seed);
  const rained = !battle.snow && roll >= DRY_CHANCE && roll < DRY_CHANCE + RAIN_CHANCE;
  return { ...battle, climate: undefined, startWeather: undefined, ...(rained ? { storm: { from: 1, cut: 0.2 }, startFires: undefined } : {}) };
}

/** From dice of its own, so that a number still makes the same map and armies as before there was weather. */
const dryness = (seed: number) => makeRng(Math.imul(seed, 2654435761) ^ 0x5eed).next();

/** How often something burns already when a random battle starts: usually, and where the woods are dry. Never in the snow. */
export const ABLAZE_CHANCE = 0.05;
export const DRY_ABLAZE_CHANCE = 0.25;

/** The battle with a house on fire, or in dry woods up to three tiles in a row, clear of objectives and of where units stand or come in. */
function burning(seed: number, battle: Scenario, custom: Custom): Scenario {
  if (battle.snow || custom.fire === 'no' || (!custom.fire && isDamp(custom.weather))) return battle;
  const r = makeRng(Math.imul(seed, 2246822519) ^ 0xf12e);
  if (r.next() >= (battle.dryWoods ? DRY_ABLAZE_CHANCE : ABLAZE_CHANCE) && !custom.fire) return battle;
  const taken = [...battle.units, ...battle.reinforcements.flatMap((x) => x.units), ...battle.objectives, ...(battle.contest ? [battle.contest] : [])];
  const burns = battle.dryWoods ? 'otf' : 'ot';
  const free: Point[] = battle.map.flatMap((row, y) => [...row].flatMap((c, x) => (burns.includes(c) && !taken.some((p) => p.x === x && p.y === y) ? [{ x, y }] : [])));
  if (!free.length) return battle;
  const startFires = [r.pick(free)];
  while (battle.dryWoods && startFires.length < 3) {
    const beside = free.filter((p) => !startFires.includes(p) && startFires.some((f) => Math.abs(f.x - p.x) + Math.abs(f.y - p.y) === 1));
    if (!beside.length) break;
    startFires.push(r.pick(beside));
  }
  const line = 'Something is on fire already. Nobody can go into the flames, and they can spread.';
  const brief = (lines: string[]) => lines.flatMap((l) => (l.startsWith('VICTORY') ? [line, l] : [l]));
  return { ...battle, startFires, briefing: { union: brief(battle.briefing.union), confederate: brief(battle.briefing.confederate) } };
}

/** The battle at a time of day of its own, from dice of its own like the weather. One that starts in the morning lasts until night. */
function timed(seed: number, battle: Scenario, custom: Custom): Scenario {
  const start = STARTS.find((s) => s.replaceAll(' ', '-') === custom.time) ?? makeRng(Math.imul(seed, 1597334677) ^ 0xc10c).pick([...STARTS]);
  if (start === 'morning') return battle;
  const month = MONTHS.findIndex((m) => battle.date.startsWith(m));
  const { rise, set } = daylight(month);
  const from = { 'before dawn': rise - 1.5, dawn: rise, noon: 12, afternoon: 13.5, 'late afternoon': set - 1.5, evening: set - 0.5 }[start];
  const turns = Array.from({ length: battle.turnLimit }, (_, i) => i + 1);
  const nights = turns.filter((t) => darkAt(from + HOURS_A_TURN * (t - 1), month));
  const line = `The battle starts ${{ 'before dawn': 'before dawn', dawn: 'at dawn', noon: 'at noon', afternoon: 'in the afternoon', 'late afternoon': 'late in the afternoon', evening: 'in the evening' }[start]}.`;
  const told = untilTheEnd(battle);
  const brief = (lines: string[]) => lines.flatMap((l) => (l.startsWith('VICTORY') ? [line, l] : [l]));
  return { ...told, clock: { from, each: HOURS_A_TURN }, ...(nights.length ? { nights } : {}), briefing: { union: brief(told.briefing.union), confederate: brief(told.briefing.confederate) } };
}

/** What is said of nightfall, for a battle that doesn't end with it: it is over after its last turn. */
function untilTheEnd<T>(it: T): T {
  if (typeof it === 'string') {
    return it
      .replace(/until night after turn (\d+)/g, 'until turn $1 is over')
      .replace(/before night after turn (\d+)/g, 'before turn $1 is over')
      .replace(/at night after turn (\d+)/g, 'when turn $1 is over')
      .replace(/until night/g, 'to the end')
      .replace(/before night/g, 'before time runs out')
      .replace(/night falls first/g, 'time runs out first')
      .replace(/at nightfall/g, 'at the end')
      .replace(/turns to dark!/g, 'turns to go!')
      .replace(/rolled out this morning/g, 'rolled out today')
      .replace(/^Noon\. (\w)/, (_, c: string) => c.toUpperCase()) as T;
  }
  if (Array.isArray(it)) return it.map(untilTheEnd) as T;
  if (it && typeof it === 'object') return Object.fromEntries(Object.entries(it).map(([k, v]) => [k, untilTheEnd(v as unknown)])) as T;
  return it;
}

function dried(seed: number, custom: Custom): Scenario {
  const battle = calmBattle(seed, custom);
  const dry = custom.ground ? custom.ground === 'dry' : dryness(seed) < DRY_CHANCE && custom.weather !== 'snow';
  if (battle.snow || !dry) return battle;
  const line = 'It has not rained for weeks. The woods are dry, and can catch fire.';
  const brief = (lines: string[]) => lines.flatMap((l) => (l.startsWith('VICTORY') ? [line, l] : [l]));
  return { ...battle, dryWoods: true, briefing: { union: brief(battle.briefing.union), confederate: brief(battle.briefing.confederate) } };
}

function calmBattle(seed: number, custom: Custom): Scenario {
  const r = makeRng(seed);
  // for what the choices of the player ask for beyond the usual rolls, so that those stay the same as far as they can
  const extra = makeRng(Math.imul(seed, 2147001325) ^ 0xc057);
  const usedNames = new Set<string>();
  const surnames = r.shuffle([...SURNAMES]);
  let si = 0;
  const surname = () => surnames[si++ % surnames.length];
  const name = (kind: string) => {
    if (kind === 'town') return `${surname()}${r.pick(TOWN_ENDS)}`;
    if (kind === 'stream') return `${surname()} ${r.pick(STREAMS)}`;
    return surname();
  };

  const roll = r.next();
  const mission: Mission = (custom.mission as Mission | undefined) ?? MISSIONS[Math.min(MISSIONS.length - 1, Math.floor(roll * MISSIONS.length))];
  // the first five share one way of placing the armies; the last three each have their own
  const classic = mission !== 'escort' && mission !== 'breakout' && mission !== 'meeting';
  // the town, and for 'twin' a hill beside it, must be held
  const holding = mission === 'capture' || mission === 'twin';
  const eitherSide: Side = r.chance(0.5) ? 'union' : 'confederate';
  const attacker = (custom.attacker as Side | undefined) ?? eitherSide;
  const defender: Side = attacker === 'union' ? 'confederate' : 'union';
  const eitherWay = r.chance(0.5);
  const defenderEast = custom.from ? custom.from === 'west' : eitherWay;
  /** So many units of the kinds that the side has, `lo` to `hi` if the player did not say. */
  const army = (side: Side, lo: number, hi: number, attacking: boolean): UnitType[] => {
    const n = r.int(lo, hi);
    return armyTypes(r, Number(custom[`${side}.units`] ?? n), attacking, custom[`${side}.mix`]).slice(0, Number(custom[`${side}.units`] ?? Infinity));
  };
  const ground = makeGround(r, defenderEast, name, mission === 'rearguard');
  const { grid, centre, town } = ground;
  const townName = ground.labels[0].text;

  const rolled = { year: r.int(1861, 1865), month: 0 };
  rolled.month = r.int(...monthsOf(rolled.year));
  const dates = datesFor(custom);
  const { year, month } = dates.some((d) => d.year === rolled.year && d.month === rolled.month) ? rolled : extra.pick(dates);
  const winter = (month === 11 || month <= 1) && r.chance(0.5);
  // not where or when the player's choices leave no room for it
  const canSnow = !custom.ground && custom.fire !== 'yes' && (custom.weather === 'snow' || !isDamp(custom.weather)) && placesFor({ ...custom, ground: 'snow' }, month).length > 0;
  const snow = custom.ground === 'snow' || (winter && canSnow);

  // the objective sits in the town
  if (holding) grid[centre.y][centre.x] = '*';
  // a hill a few tiles toward the enemy, for 'twin'
  const towardEnemy = defenderEast ? -1 : 1;
  const hillAt = () => ({ x: centre.x + towardEnemy * r.int(3, 5), y: Math.max(1, Math.min(H - 2, centre.y + r.pick([-1, 1]) * r.int(2, 4))) });
  // on open ground, not in a house, a stream or on a bridge or the railway
  let hill = hillAt();
  for (let i = 0; i < 40 && !'.fh'.includes(grid[hill.y][hill.x]); i++) hill = hillAt();
  const hillName = `${surname()}'s Hill`;
  if (mission === 'twin') {
    blob(r, grid, 'h', hill.x, hill.y, 5);
    if ('.fh'.includes(grid[hill.y][hill.x])) grid[hill.y][hill.x] = 'h';
    ground.labels.push({ text: hillName, x: hill.x, y: hill.y - 0.6, area: [[hill.x, hill.y, hill.x, hill.y]] });
  }
  const held = mission === 'twin' ? `${townName} and ${hillName}` : townName;
  // or, for a rear guard, at the crossing the attackers reach first: on their side of the town if there is one
  const attackEdge = defenderEast ? 0 : W - 1;
  const between = ground.crossings.filter((c) => (c.x - attackEdge) * (c.x - centre.x) < 0);
  const cross = (between.length ? between : ground.crossings).sort((a, b) => Math.abs(a.y - centre.y) - Math.abs(b.y - centre.y))[0] ?? centre;
  const crossKind = grid[cross.y][cross.x] === 'B' ? 'bridge' : 'ford';
  const crossName = `${ground.streamName ?? townName} ${crossKind}`;
  if (mission === 'rearguard') ground.labels.push({ text: crossName, x: cross.x, y: cross.y + 0.6, area: [[cross.x, cross.y, cross.x, cross.y]] });

  const taken = new Set<string>();
  const units: UnitSpec[] = [];
  const reinforcements: Reinforcement[] = [];
  const attackXs: [number, number] = defenderEast ? [0, 3] : [W - 4, W - 1];
  const defendXs: [number, number] = defenderEast ? [W - 11, W - 1] : [0, 10];
  let serial = 0;
  const add = (side: Side, type: UnitType, at: Point, xs: [number, number], order: AIOrder, list: UnitSpec[]): UnitSpec | null => {
    const p = spot(grid, taken, at.x, at.y, type, xs);
    if (!p) return null;
    const spec: UnitSpec = {
      id: `${side === 'union' ? 'u' : 'c'}_r${++serial}`,
      side,
      type,
      name: unitName(r, side, type, usedNames, surname),
      leader: `${rankOf(r, type)} ${r.pick(FIRST)} ${surname()}`,
      x: p.x,
      y: p.y,
      hp: r.int(7, 10) * 10,
      order,
    };
    list.push(spec);
    return spec;
  };

  // the defenders, around the town; guns on a hill nearby if there is one
  const hold: AIOrder = { kind: 'defend', x: centre.x, y: centre.y, radius: 3 };
  if (!classic) {
    // placed below
  } else if (mission === 'rearguard') {
    // a small rear guard at the crossing, mostly on the near bank
    const guard: AIOrder = { kind: 'defend', x: cross.x, y: cross.y, radius: 2 };
    const xs: [number, number] = [Math.max(0, cross.x - 4), Math.min(W - 1, cross.x + 4)];
    const toward = defenderEast ? -1 : 1;
    for (const type of army(defender, 6, 8, false)) {
      const near = { x: cross.x + toward * r.int(-1, 2), y: cross.y + r.int(-2, 2) };
      const spec = add(defender, type, near, xs, type === 'artillery' ? { kind: 'hold', radius: 1 } : guard, units);
      // picked men, at full strength
      if (spec) spec.hp = r.int(8, 10) * 10;
    }
  } else {
    const onHill: AIOrder = { kind: 'defend', x: hill.x, y: hill.y, radius: 2 };
    for (const [i, type] of army(defender, 7, 9, false).entries()) {
      // for 'twin', every other regiment holds the hill
      const atHill = mission === 'twin' && i % 2 === 1;
      const base = atHill ? hill : centre;
      const near = { x: base.x + r.int(-2, 2) + (defenderEast ? -1 : 1), y: base.y + r.int(-3, 3) };
      const xs: [number, number] = atHill ? [Math.max(0, hill.x - 3), Math.min(W - 1, hill.x + 3)] : defendXs;
      add(defender, type, near, xs, type === 'artillery' ? { kind: 'hold', radius: 1 } : atHill ? onHill : hold, units);
    }
  }
  // the civilians, in and behind the town
  const civilians: UnitSpec[] = [];
  if (mission === 'protect') {
    const families = r.shuffle([...SURNAMES]).slice(0, 4);
    for (const [i, fam] of families.entries()) {
      const at = town[i % town.length];
      const spec = add(defender, 'civilian', { x: at.x + (defenderEast ? 1 : -1), y: at.y }, defendXs, { kind: 'hold', radius: 2 }, units);
      if (spec) {
        spec.name = `The ${fam} family`;
        spec.leader = r.pick(['Mrs.', 'Mr.', 'Widow']) + ` ${fam}`;
        spec.hp = 60;
        civilians.push(spec);
      }
    }
  }
  // the wagons, on the road near the town, nearest first
  const wagons: UnitSpec[] = [];
  if (mission === 'raid') {
    const road: Point[] = [];
    for (let y = 0; y < H; y++) for (let x = defendXs[0]; x <= defendXs[1]; x++) if ('=BF'.includes(grid[y][x])) road.push({ x, y });
    road.sort((a, b) => Math.abs(a.x - centre.x) + Math.abs(a.y - centre.y) - (Math.abs(b.x - centre.x) + Math.abs(b.y - centre.y)));
    const names = r.shuffle([...TRAINS]);
    for (let i = 0; i < 5; i++) {
      const at = road[i * 2] ?? centre;
      const spec = add(defender, 'wagon', at, defendXs, { kind: 'hold', radius: 2 }, units);
      if (spec) {
        spec.name = names[i];
        spec.leader = `${r.pick(['Capt.', 'Lt.', 'Sgt.'])} ${r.pick(FIRST)} ${surname()}, quartermaster`;
        spec.hp = r.int(6, 8) * 10;
        wagons.push(spec);
      }
    }
  }
  // the attackers, along their edge, and more on the way
  const edgeX = defenderEast ? 1 : W - 2;
  const riders = mission === 'raid' ? r.int(7, 9) : 0;
  const attackTypes = mission === 'raid' ? raiderTypes(r, Number(custom[`${attacker}.units`] ?? riders)) : army(attacker, 8, 10, true);
  if (classic) for (const type of attackTypes) add(attacker, type, { x: edgeX, y: r.int(1, H - 2) }, attackXs, { kind: 'attack' }, units);

  // ---- escort, breakout and meeting engagement ----
  // the side that must get away, and the column it leaves by
  const outX = defenderEast ? 0 : W - 1;
  const backX = defenderEast ? W - 1 : 0;
  const crossroads = (() => {
    const mid: Point[] = [];
    for (let y = 2; y < H - 2; y++) for (let x = 8; x <= 13; x++) if (grid[y][x] === '=') mid.push({ x, y });
    mid.sort((a, b) => Math.abs(a.x - 10.5) + Math.abs(a.y - 7) - (Math.abs(b.x - 10.5) + Math.abs(b.y - 7)));
    return mid[0] ?? { x: 10, y: 7 };
  })();
  const crossroadsName = `${surname()}'s Crossroads`;
  const leaveOrder: AIOrder = { kind: 'exit' };
  if (mission === 'escort') {
    // families and their escort start at the defender's back edge and must cross to the far one
    const xs: [number, number] = defenderEast ? [W - 4, W - 1] : [0, 3];
    // the escort goes ahead of the families and clears the road
    for (const type of army(defender, 6, 7, false)) add(defender, type, { x: backX, y: r.int(2, H - 3) }, xs, { kind: 'attack' }, units);
    for (const fam of r.shuffle([...SURNAMES]).slice(0, 4)) {
      const spec = add(defender, 'civilian', { x: backX, y: r.int(4, H - 5) }, xs, leaveOrder, units);
      if (spec) {
        spec.name = `The ${fam} family`;
        spec.leader = `${r.pick(['Mrs.', 'Mr.', 'Widow'])} ${fam}`;
        spec.hp = 100;
        civilians.push(spec);
      }
    }
    // the enemy is spread across the middle of the field, watching the roads; only the horsemen go looking
    for (const type of army(attacker, 5, 6, true)) {
      const at = { x: r.int(8, 13), y: r.int(1, H - 2) };
      add(attacker, type, at, [7, 14], type === 'cavalry' ? { kind: 'attack' } : { kind: 'defend', x: at.x, y: at.y, radius: 1 }, units);
    }
  } else if (mission === 'breakout') {
    // a force cut off in the middle of the field must get out by the defender's back edge
    const pocket = { x: defenderEast ? r.int(12, 14) : r.int(7, 9), y: r.int(5, 9) };
    for (const type of army(defender, 7, 8, false)) add(defender, type, pocket, [pocket.x - 3, pocket.x + 3], leaveOrder, units);
    // a line across the way out, and the rest closing in from the other side
    const lineX = defenderEast ? r.int(5, 7) : r.int(14, 16);
    const chaseX = defenderEast ? W - 2 : 1;
    for (const [i, type] of army(attacker, 10, 11, true).entries()) {
      const blocking = i < 7;
      const at = blocking ? { x: lineX, y: Math.round(1 + ((H - 3) * i) / 6) } : { x: chaseX, y: r.int(1, H - 2) };
      const xs: [number, number] = blocking ? [lineX - 1, lineX + 1] : [Math.max(0, chaseX - 3), Math.min(W - 1, chaseX + 3)];
      add(attacker, type, at, xs, blocking ? { kind: 'defend', x: at.x, y: at.y, radius: 2 } : { kind: 'attack' }, units);
    }
  } else if (mission === 'meeting') {
    // both armies come on from their own edges, racing for the crossroads in the middle
    grid[crossroads.y][crossroads.x] = '*';
    const race: AIOrder = { kind: 'defend', x: crossroads.x, y: crossroads.y, radius: 2 };
    const backXs: [number, number] = defenderEast ? [W - 4, W - 1] : [0, 3];
    for (const type of army(attacker, 6, 7, true)) add(attacker, type, { x: edgeX, y: r.int(1, H - 2) }, attackXs, type === 'infantry' ? race : { kind: 'attack' }, units);
    for (const type of army(defender, 6, 7, true)) add(defender, type, { x: backX, y: r.int(1, H - 2) }, backXs, type === 'infantry' ? race : { kind: 'attack' }, units);
    // and more of each on the road behind
    for (const side of [attacker, defender]) {
      const list: UnitSpec[] = [];
      const wave = new Set<string>();
      const fromX = side === attacker ? (defenderEast ? 0 : W - 1) : backX;
      for (const type of armyTypes(r, 3, true).slice(0, 3)) {
        const p = spot(grid, wave, fromX, r.int(1, H - 2), type, side === attacker ? attackXs : backXs);
        if (!p) continue;
        list.push({ id: `${side === 'union' ? 'u' : 'c'}_r${++serial}`, side, type, name: unitName(r, side, type, usedNames, surname), leader: `${rankOf(r, type)} ${r.pick(FIRST)} ${surname()}`, x: p.x, y: p.y, order: race });
      }
      const fromEast = side === attacker ? !defenderEast : defenderEast;
      if (list.length) reinforcements.push({ turn: r.int(3, 4), side, from: fromEast ? 'east' : 'west', units: list });
    }
  }
  const waves = !classic ? 0 : mission === 'rearguard' || mission === 'raid' ? 1 : r.int(1, 2);
  for (let w = 0; w < waves; w++) {
    const list: UnitSpec[] = [];
    const wave = new Set<string>();
    for (const type of (mission === 'raid' ? raiderTypes(r, 2) : armyTypes(r, r.int(2, 3), true).slice(-r.int(2, 3)))) {
      const p = spot(grid, wave, edgeX - (defenderEast ? 1 : -1), r.int(1, H - 2), type, attackXs);
      if (!p) continue;
      list.push({
        id: `${attacker === 'union' ? 'u' : 'c'}_r${++serial}`,
        side: attacker,
        type,
        name: unitName(r, attacker, type, usedNames, surname),
        leader: `${rankOf(r, type)} ${r.pick(FIRST)} ${surname()}`,
        x: p.x,
        y: p.y,
        order: { kind: 'attack' },
      });
    }
    if (list.length) reinforcements.push({ turn: 3 + w * 3 + r.int(0, 1), side: attacker, from: defenderEast ? 'west' : 'east', units: list });
  }
  // and sometimes help for the defenders, late; never for a rear guard
  if (classic && mission !== 'rearguard' && r.chance(0.5)) {
    const list: UnitSpec[] = [];
    const wave = new Set<string>();
    for (const type of ['infantry', r.pick(['infantry', 'cavalry', 'artillery'] as UnitType[])] as UnitType[]) {
      const p = spot(grid, wave, backX, centre.y + r.int(-3, 3), type, defendXs);
      if (!p) continue;
      list.push({
        id: `${defender === 'union' ? 'u' : 'c'}_r${++serial}`,
        side: defender,
        type,
        name: unitName(r, defender, type, usedNames, surname),
        leader: `${rankOf(r, type)} ${r.pick(FIRST)} ${surname()}`,
        x: p.x,
        y: p.y,
        order: hold,
      });
    }
    if (list.length) reinforcements.push({ turn: r.int(6, 8), side: defender, from: defenderEast ? 'east' : 'west', units: list });
  }

  // as many groups of reinforcements as the player asked for, instead of those
  for (const side of [attacker, defender]) {
    const groups = custom[`${side}.help`];
    if (groups === undefined) continue;
    for (let i = reinforcements.length - 1; i >= 0; i--) if (reinforcements[i].side === side) reinforcements.splice(i, 1);
    const east = side === attacker ? !defenderEast : defenderEast;
    const [x, xs]: [number, [number, number]] = east ? [W - 1, [W - 4, W - 1]] : [0, [0, 3]];
    for (let g = 0; g < Number(groups); g++) {
      const list: UnitSpec[] = [];
      const wave = new Set<string>();
      const n = extra.int(2, 3);
      for (const type of side === attacker && mission === 'raid' ? raiderTypes(extra, n) : armyTypes(extra, n + 2, true, custom[`${side}.mix`]).slice(-n)) {
        const p = spot(grid, wave, x, extra.int(1, H - 2), type, xs);
        if (p) list.push({ id: `${side === 'union' ? 'u' : 'c'}_r${++serial}`, side, type, name: unitName(extra, side, type, usedNames, surname), leader: `${rankOf(extra, type)} ${extra.pick(FIRST)} ${surname()}`, x: p.x, y: p.y, order: side === defender && classic ? hold : { kind: 'attack' } });
      }
      if (list.length) reinforcements.push({ turn: 3 + g * 2 + extra.int(0, 1), side, from: east ? 'east' : 'west', units: list });
    }
  }
  // and their health: that of the units at the start, for the others come fresh
  for (const u of units) {
    const health = u.type !== 'civilian' && u.type !== 'wagon' && custom[`${u.side}.health`];
    if (health) u.hp = (health === 'full' ? 10 : health === 'worn' ? extra.int(4, 6) : extra.int(7, 10)) * 10;
  }

  // the two generals, and the people of the town
  const general = (side: Side): Character => {
    const s = surname();
    // most have a bonus, more often one that suits attacking or holding
    const kinds: BonusKind[] = side === attacker ? ['march', 'march', 'attack', 'attack', 'defend', 'guns'] : ['defend', 'defend', 'guns', 'guns', 'march', 'attack'];
    const usual = r.chance(0.75) ? r.pick(kinds) : null;
    const asked = bonusOf(custom, side);
    const kind = asked === 'none' ? null : (asked ?? usual);
    const bonus = kind ? { kind, name: r.pick(BONUS_NAMES[kind]) } : undefined;
    return {
      bonus,
      id: side === attacker ? 'r_attacker' : 'r_defender',
      name: `${r.pick(['John', 'William', 'Thomas', 'Henry', 'Charles', 'James', 'George', 'Robert', 'Samuel', 'Edward'])} ${s}`,
      title: `${r.pick(['Brig. Gen.', 'Maj. Gen.'])}, ${sideName(side)}`,
      side,
      face: r.pick(side === 'union' ? UNION_FACES : CONFEDERATE_FACES),
      units: [...units, ...reinforcements.flatMap((w) => w.units)].filter((u) => u.side === side && u.type !== 'civilian' && u.type !== 'wagon').map((u) => u.id),
    };
  };
  const att = general(attacker);
  const def = general(defender);
  // a face from the random battles' portrait sheet, and a name to go with it
  const [face, mister] = r.pick(TOWNSFOLK);
  const family = civilians[0]?.name.replace(/^The | family$/g, '') ?? surname();
  const townsfolk: Character = {
    id: 'r_townsfolk',
    name: `${mister} ${family}`,
    title: `of ${townName}`,
    side: defender,
    face,
    units: civilians.map((c) => c.id),
  };
  if (civilians[0]) civilians[0].leader = townsfolk.name;
  const narrator: Character = { id: 'narrator', name: `${MONTHS[month]} ${year}`, title: '', side: 'neutral' };
  const characters = [att, def, narrator, ...(mission === 'protect' || mission === 'escort' ? [townsfolk] : [])];

  const usualTurns =
    mission === 'protect' ? r.int(10, 12) : mission === 'rearguard' || mission === 'raid' ? r.int(8, 10) : mission === 'escort' ? r.int(12, 13) : mission === 'breakout' || mission === 'meeting' ? r.int(10, 12) : r.int(12, 14);
  const turnLimit = Number(custom.turns ?? usualTurns);
  // nobody comes when it is over
  if (custom.turns) for (const w of reinforcements) w.turn = Math.min(w.turn, turnLimit - 2);
  const lose = mission === 'raid' ? 3 : Math.ceil(civilians.length / 2);
  const ground1 = ground.streamName ? ` beside ${ground.streamName}` : '';
  const what =
    holding
      ? mission === 'twin'
        ? `${sideName(attacker)} troops are marching on ${townName}${ground1}. Its ${sideName(defender)} defenders must hold both the town and ${hillName} until night.`
        : `${sideName(attacker)} troops are marching on ${townName}${ground1}. Its ${sideName(defender)} defenders must hold the town until night.`
      : mission === 'raid'
        ? `${sideName(attacker)} cavalry are riding hard for the ${sideName(defender)} wagon train at ${townName}. The escort must keep the wagons safe until night.`
      : mission === 'rearguard'
        ? `The ${sideName(defender)} army is retreating through ${townName} after a hard defeat. A small rear guard must hold the ${crossName} while the rest get away.`
        : `${sideName(attacker)} troops are marching on ${townName}${ground1}, and its families have nowhere to go. The ${sideName(defender)} army must keep them safe until night.`;

  const opening: DialogLine[] =
    mission === 'raid'
      ? [
          { speaker: 'narrator', text: what, places: [townName] },
          { speaker: att.id, text: 'There they are, boys: a whole army\'s breakfast on wheels. Ride them down!', to: '' },
          { speaker: def.id, text: 'Horsemen! Close up the wagons and get every rifle between them and those riders.', to: '' },
        ]
      : mission === 'rearguard'
      ? [
          { speaker: 'narrator', text: what, places: [crossName] },
          { speaker: def.id, text: `The whole army is on the road behind us. We hold the ${crossKind} until turn ${turnLimit}, whatever it costs.`, places: [crossName] },
          { speaker: att.id, text: `They are beaten and running. Take that ${crossKind} and we bag the lot of them.`, places: [crossName] },
        ]
      : holding
      ? [
          { speaker: 'narrator', text: what, places: [townName] },
          mission === 'twin'
            ? { speaker: att.id, text: `Whoever holds ${hillName} holds ${townName}. Take either one and the day is ours.`, places: [hillName, townName] }
            : { speaker: att.id, text: `${townName} is the key to this whole country. I want it by sundown.`, places: [townName] },
          mission === 'twin'
            ? { speaker: def.id, text: 'We cannot give up the hill or the town. Split the brigade, and hold both.', places: [hillName, townName] }
            : { speaker: def.id, text: 'Then he will have to take it from us. Every man to the walls.', places: [townName] },
        ]
      : [
          { speaker: 'narrator', text: what, places: [townName] },
          { speaker: townsfolk.id, text: 'The soldiers are coming, and we have children with us! Where can we go?', to: def.id },
          { speaker: def.id, text: 'Keep the wagons behind our line, and keep moving. We will hold them off.', to: townsfolk.id },
          { speaker: att.id, text: `Drive through ${townName}. Nothing on that road gets away.`, to: '' },
        ];
  const half = Math.ceil(turnLimit / 2);
  const events: Scenario['events'] = [
    { id: 'r_start', trigger: 'start', when: () => true, lines: opening },
    {
      id: 'r_half',
      trigger: 'turnStart',
      when: (s) => s.turn === half && s.active === attacker,
      lines:
        mission === 'raid'
          ? [{ speaker: def.id, text: `${wagons.length - 0} wagons rolled out this morning. Keep them rolling, ${turnLimit - half + 1} turns to dark!`, to: '' }]
          : mission === 'rearguard'
          ? [{ speaker: def.id, text: `The wagons are halfway clear. Hold on, boys, just ${turnLimit - half + 1} turns more!`, to: '' }]
          : holding
          ? [{ speaker: 'narrator', text: `Noon. ${held} still ${mission === 'twin' ? 'hold' : 'holds'}, and the attack has ${turnLimit - half + 1} turns left.` }]
          : [{ speaker: townsfolk.id, text: 'Is it nearly over? The little ones cannot walk much further.', to: def.id }],
    },
  ];
  for (const [i, w] of reinforcements.entries()) {
    events.push({
      id: `r_help${i}`,
      trigger: 'turnStart',
      when: (s) => s.turn === w.turn && s.active === w.side,
      lines: [{ speaker: w.side === attacker ? att.id : def.id, text: w.side === attacker ? 'More men are up. Send them straight in!' : 'Help at last. Into the line with them!', to: '' }],
    });
  }

  const leads = (g: Character) =>
    g.bonus ? `Your general is ${g.name}. ★ ${g.bonus.name}: ${BONUS_EFFECT[g.bonus.kind]} for the units he leads, while they are on the field.` : `Your general is ${g.name}.`;
  const goal =
    mission === 'raid' ? `Keep the wagons safe for ${turnLimit} turns` : holding ? `Hold ${held} (${mission === 'twin' ? 'both stars' : 'the star'}) for ${turnLimit} turns` : mission === 'rearguard' ? `Hold the ${crossName} (the star) for ${turnLimit} turns` : `Keep the civilians safe for ${turnLimit} turns`;
  const coming = (side: Side) => reinforcements.some((w) => w.side === side);
  const briefing: Scenario['briefing'] = {
    [defender]: [
      mission === 'raid'
        ? `You are guarding ${wagons.length} supply wagons near ${townName}. ${sideName(attacker)} cavalry are coming from the ${defenderEast ? 'west' : 'east'}. The wagons cannot fight: keep them moving, away from the riders, with your men in between.`
        : mission === 'rearguard'
        ? `Your army is retreating, and you have only a few regiments to cover it. Hold the ${crossName} against everything the ${sideName(attacker)} army sends. ${coming(defender) ? 'Help is on the way.' : 'No help is coming.'}`
        : holding
        ? `You hold ${held}. A ${sideName(attacker)} force is coming from the ${defenderEast ? 'west' : 'east'}${coming(attacker) ? ', and more will follow' : ''}.${mission === 'twin' ? ' Losing either one loses the battle.' : ''}`
        : `You hold ${townName}, and ${civilians.length} families are caught in it with their wagons. They cannot fight. Move them away from the enemy, and keep your men between.`,
      leads(def),
      `VICTORY: ${goal}, or break the ${sideName(attacker)} army.`,
      mission === 'raid' ? `DEFEAT: ${lose} of the wagons are taken, or your escort is broken.` : mission === 'rearguard' ? `DEFEAT: Lose the ${crossName}, or let your rear guard be broken.` : holding ? `DEFEAT: Lose ${mission === 'twin' ? `${townName} or ${hillName}` : townName}, or let your army be broken.` : `DEFEAT: ${lose} of the families are scattered, or your army is broken.`,
    ],
    [attacker]: [
      mission === 'raid'
        ? `The enemy's wagons are near ${townName}, with only a small escort. Your horsemen are fast: get round the guards, and take the wagons before night.`
        : mission === 'rearguard'
        ? `The enemy is beaten and running. Only a thin rear guard holds the ${crossName}. Take it with infantry before night and cut off their retreat.`
        : holding
        ? mission === 'twin'
          ? `${townName} and ${hillName} lie ahead. Take either one with infantry before night.${coming(attacker) ? ' More of your men are on the way.' : ''}`
          : `${townName} lies ahead. Take it with infantry before night.${coming(attacker) ? ' More of your men are on the way.' : ''}`
        : `The enemy is guarding ${civilians.length} families' wagons in ${townName}. Break through to them before night.`,
      leads(att),
      mission === 'raid' ? `VICTORY: Take ${lose} of the ${wagons.length} wagons, or break the escort.` : mission === 'rearguard' ? `VICTORY: Capture the ${crossName} with infantry, or break the rear guard.` : holding ? `VICTORY: Capture ${mission === 'twin' ? `${townName} or ${hillName}` : townName} with infantry, or break the ${sideName(defender)} army.` : `VICTORY: Scatter ${lose} of the families, or break the ${sideName(defender)} army.`,
      `DEFEAT: Fail within ${turnLimit} turns, or let your army be broken.`,
    ],
  } as Scenario['briefing'];
  const outro: Scenario['outro'] = {
    [defender]:
      mission === 'raid'
        ? [{ speaker: def.id, text: 'The wagons got through. The army eats tomorrow, and it has cartridges to fight with.', to: '' }]
        : mission === 'rearguard'
        ? [{ speaker: def.id, text: 'The last wagon is across. Fall back, boys. You saved the army today.', to: '' }]
        : holding
        ? [{ speaker: def.id, text: `We held ${held}. Tell the men they did well.`, to: '' }]
        : [
            { speaker: townsfolk.id, text: 'We are all here. Thank God, we are all here.', to: def.id },
            { speaker: def.id, text: 'Get them on the road while it is dark.', to: '' },
          ],
    [attacker]:
      mission === 'raid'
        ? [{ speaker: att.id, text: 'Burn what we cannot carry. They will go hungry for a week.', to: '' }]
        : mission === 'rearguard'
        ? [{ speaker: att.id, text: `The ${crossKind} is ours, and their wagons are stuck on the road. Round them up!`, to: '' }]
        : holding
        ? [{ speaker: att.id, text: mission === 'twin' ? 'We have broken their line. Dig in before they come back.' : `${townName} is ours. Dig in before they come back.`, to: '' }]
        : [{ speaker: 'narrator', text: `The roads out of ${townName} are full of overturned wagons. No one will forget this day.` }],
  } as Scenario['outro'];

  const battle: Scenario = {
    id: randomBattleId(seed, custom),
    title: `Battle of ${townName}`,
    date: `${MONTHS[month]} ${year}`,
    blurb:
      mission === 'raid'
        ? `${what} Wagons cannot fight; the raiders win by taking ${lose} of the ${wagons.length}. A random battle: the map, armies and people are all made up.`
        : mission !== 'protect'
        ? `${what} A random battle: the map, armies and people are all made up.`
        : `${what} Civilians cannot fight; the attack wins by scattering ${lose} of the ${civilians.length} families. A random battle: the map, armies and people are all made up.`,
    width: W,
    height: H,
    map: grid.map((row) => row.join('')),
    labels: ground.labels,
    units,
    reinforcements,
    objectives:
      holding
        ? [
            { id: 'r_town', name: townName, x: centre.x, y: centre.y, owner: defender, capturedBy: attacker },
            ...(mission === 'twin' ? [{ id: 'r_hill', name: hillName, x: hill.x, y: hill.y, owner: defender, capturedBy: attacker }] : []),
          ]
        : mission === 'rearguard'
          ? [{ id: 'r_crossing', name: crossName.replace(/^./, (c) => c.toUpperCase()), x: cross.x, y: cross.y, owner: defender, capturedBy: attacker }]
          : [],
    firstSide: attacker,
    turnLimit,
    turnLimitWinner: defender,
    routThreshold: { [attacker]: 0.35, [defender]: mission === 'rearguard' ? 0.2 : 0.3 } as Record<Side, number>,
    snow,
    characters,
    events,
    briefing,
    outro,
    nightfall: mission === 'rearguard' ? `The rear guard held the ${crossKind} until night.` : holding ? `${held} held until night.` : undefined,
    protect: mission === 'protect' ? { side: defender, lose } : mission === 'raid' ? { side: defender, lose, wagons: true } : undefined,
  };
  if (classic) return battle;

  // ---- the story of an escort, a breakout or a meeting engagement ----
  const A = sideName(attacker);
  const D = sideName(defender);
  const away = outX === 0 ? 'west' : 'east';
  const tale = (what: string, opening: DialogLine[], dBrief: string[], aBrief: string[], dWin: DialogLine[], aWin: DialogLine[]) => {
    battle.blurb = `${what} A random battle: the map, armies and people are all made up.`;
    battle.events = [{ id: 'r_start', trigger: 'start', when: () => true, lines: [{ speaker: 'narrator', text: what }, ...opening] }];
    battle.briefing = { [defender]: [dBrief[0], leads(def), ...dBrief.slice(1)], [attacker]: [aBrief[0], leads(att), ...aBrief.slice(1)] } as Scenario['briefing'];
    battle.outro = { [defender]: dWin, [attacker]: aWin } as Scenario['outro'];
    battle.objectives = [];
    battle.protect = undefined;
    battle.nightfall = undefined;
  };
  if (mission === 'escort') {
    const need = Math.min(2, civilians.length);
    tale(
      `${civilians.length} families are fleeing ${townName} ahead of the ${A} army, with a ${D} escort. They must cross the field to the ${away} before night, and the enemy is waiting.`,
      [
        { speaker: townsfolk.id, text: 'We have everything we own on these wagons. Is the road clear?', to: def.id },
        { speaker: def.id, text: `No, ma'am, but we will clear it. Stay close behind us and keep moving ${away}.`, to: townsfolk.id },
        { speaker: att.id, text: 'Nothing gets across this field. Close the road.', to: '' },
      ],
      [
        `Lead ${civilians.length} families across the field and off the ${away} edge (the light band). They cannot fight; keep your men between them and the enemy.`,
        `VICTORY: ${need} of the families get away by the ${away} edge before night after turn ${turnLimit}.`,
        `DEFEAT: Too many families are scattered, or night falls first.`,
      ],
      [
        `${D} troops are trying to get ${civilians.length} families across the field to the ${away}. Stop them.`,
        `VICTORY: Scatter enough of the families that ${need} cannot get away, or hold them until night after turn ${turnLimit}.`,
        `DEFEAT: ${need} of the families get away.`,
      ],
      [{ speaker: townsfolk.id, text: 'We made it across. God bless you, every one of you.', to: def.id }],
      [{ speaker: 'narrator', text: `The families of ${townName} never reached safety. Their wagons lay along the road for weeks.` }],
    );
    battle.exit = { side: defender, x: outX, need, civilians: true, what: 'The families' };
    battle.firstSide = defender;
    battle.turnLimitWinner = attacker;
  } else if (mission === 'breakout') {
    const own = units.filter((u) => u.side === defender).length;
    const need = Math.ceil(own / 2);
    tale(
      `A ${D} force is cut off near ${townName}, with the ${A} army closing in. It must break out to the ${away} before the trap shuts.`,
      [
        { speaker: def.id, text: `We are surrounded on three sides. Our only road is ${away}, and they are on it too. We go through them.`, to: '' },
        { speaker: att.id, text: 'We have them in the bag. Tie it shut.', to: '' },
      ],
      [
        `Your ${own} regiments are surrounded. Fight through the enemy line and leave by the ${away} edge (the light band). Any unit that reaches it gets away.`,
        `VICTORY: ${need} of your units get away by the ${away} edge before night after turn ${turnLimit}.`,
        `DEFEAT: Night falls first, or your force is broken.`,
      ],
      [
        `A ${D} force is trapped. Keep it from breaking out to the ${away}.`,
        `VICTORY: Hold them until night after turn ${turnLimit}, or break them.`,
        `DEFEAT: ${need} of their units get away.`,
      ],
      [{ speaker: def.id, text: 'We are out, and we brought the colors with us. They will not catch us now.', to: '' }],
      [{ speaker: att.id, text: 'The trap held. Not one of them is going home.', to: '' }],
    );
    battle.exit = { side: defender, x: outX, need, what: `The ${D} regiments` };
    battle.firstSide = defender;
    battle.turnLimitWinner = attacker;
  } else {
    tale(
      `Two armies are marching on the same road near ${townName}, and neither knows how close the other is. Whoever holds ${crossroadsName} at nightfall holds the country around it.`,
      [
        { speaker: att.id, text: `Get the infantry up to ${crossroadsName}, quick as they can march.`, to: '' },
        { speaker: def.id, text: `Their dust is on the far road. Double time to ${crossroadsName}!`, to: '' },
      ],
      [
        `The ${A} army is coming from the ${defenderEast ? 'west' : 'east'}. Race them to ${crossroadsName} (the star) in the middle of the field.`,
        `VICTORY: Hold ${crossroadsName} at night after turn ${turnLimit}: stand on it, or have more health within 2 tiles of it. Or break the enemy.`,
        `DEFEAT: The enemy holds it at nightfall, or your army is broken.`,
      ],
      [
        `The ${D} army is coming from the ${defenderEast ? 'east' : 'west'}. Race them to ${crossroadsName} (the star) in the middle of the field.`,
        `VICTORY: Hold ${crossroadsName} at night after turn ${turnLimit}: stand on it, or have more health within 2 tiles of it. Or break the enemy.`,
        `DEFEAT: The enemy holds it at nightfall, or your army is broken.`,
      ],
      [{ speaker: def.id, text: `${crossroadsName} is ours. Every road in this county runs through our lines now.`, to: '' }],
      [{ speaker: att.id, text: `${crossroadsName} is ours. Every road in this county runs through our lines now.`, to: '' }],
    );
    battle.contest = { x: crossroads.x, y: crossroads.y, name: crossroadsName };
    battle.labels = [...battle.labels, { text: crossroadsName, x: crossroads.x, y: crossroads.y + 0.6, area: [[crossroads.x, crossroads.y, crossroads.x, crossroads.y]] }];
    battle.routThreshold = { union: 0.35, confederate: 0.35 };
  }
  return battle;
}

/** Battles already made this session, so the same id is the same object. */
const made = new Map<string, Scenario>();

export function randomBattleById(id: string): Scenario {
  let s = made.get(id);
  if (!s) made.set(id, (s = randomBattle(...(({ seed, custom }) => [seed, custom] as const)(readRandomId(id)))));
  return s;
}
