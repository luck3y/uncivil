// A random battle: map, armies, mission and story made up from one number, so the same number always makes the
// same battle (a saved random battle is rebuilt from its id). Everyone in it is made up.

import { BONUS_EFFECT, type BonusKind } from '../engine/bonus';
import { TERRAIN } from '../engine/data';
import type { AIOrder, Character, DialogLine, MapLabel, Point, Reinforcement, Scenario, Side, UnitSpec, UnitType } from '../engine/types';

export const RANDOM_PREFIX = 'random-';

export const isRandomBattle = (id: string): boolean => id.startsWith(RANDOM_PREFIX);

/** A fresh number for a new random battle. */
export const newRandomSeed = (): number => Math.floor(Math.random() * 1e9) + 1;

export const randomBattleId = (seed: number): string => `${RANDOM_PREFIX}${seed}`;

const W = 22;
const H = 15;

type Mission = 'capture' | 'protect' | 'rearguard' | 'raid';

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
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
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

function armyTypes(r: Rng, n: number, attacking: boolean): UnitType[] {
  const list: UnitType[] = [];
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

export function randomBattle(seed: number): Scenario {
  const r = makeRng(seed);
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
  const mission: Mission = roll < 0.25 ? 'rearguard' : roll < 0.5 ? 'protect' : roll < 0.75 ? 'raid' : 'capture';
  const attacker: Side = r.chance(0.5) ? 'union' : 'confederate';
  const defender: Side = attacker === 'union' ? 'confederate' : 'union';
  const defenderEast = r.chance(0.5);
  const ground = makeGround(r, defenderEast, name, mission === 'rearguard');
  const { grid, centre, town } = ground;
  const townName = ground.labels[0].text;

  const year = r.int(1861, 1865);
  const month = year === 1861 ? r.int(6, 11) : year === 1865 ? r.int(0, 3) : r.int(0, 11);
  const snow = (month === 11 || month <= 1) && r.chance(0.5);

  // the objective sits in the town
  if (mission === 'capture') grid[centre.y][centre.x] = '*';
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
  if (mission === 'rearguard') {
    // a small rear guard at the crossing, mostly on the near bank
    const guard: AIOrder = { kind: 'defend', x: cross.x, y: cross.y, radius: 2 };
    const xs: [number, number] = [Math.max(0, cross.x - 4), Math.min(W - 1, cross.x + 4)];
    const toward = defenderEast ? -1 : 1;
    for (const type of armyTypes(r, r.int(6, 8), false)) {
      const near = { x: cross.x + toward * r.int(-1, 2), y: cross.y + r.int(-2, 2) };
      const spec = add(defender, type, near, xs, type === 'artillery' ? { kind: 'hold', radius: 1 } : guard, units);
      // picked men, at full strength
      if (spec) spec.hp = r.int(8, 10) * 10;
    }
  } else {
    for (const type of armyTypes(r, r.int(7, 9), false)) {
      const near = { x: centre.x + r.int(-3, 3) + (defenderEast ? -1 : 1), y: centre.y + r.int(-4, 4) };
      add(defender, type, near, defendXs, type === 'artillery' ? { kind: 'hold', radius: 1 } : hold, units);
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
  const attackTypes = mission === 'raid' ? raiderTypes(r, r.int(7, 9)) : armyTypes(r, r.int(8, 10), true);
  for (const type of attackTypes) add(attacker, type, { x: edgeX, y: r.int(1, H - 2) }, attackXs, { kind: 'attack' }, units);
  const waves = mission === 'rearguard' || mission === 'raid' ? 1 : r.int(1, 2);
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
  if (mission !== 'rearguard' && r.chance(0.5)) {
    const list: UnitSpec[] = [];
    const wave = new Set<string>();
    const backX = defenderEast ? W - 1 : 0;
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

  // the two generals, and the people of the town
  const general = (side: Side): Character => {
    const s = surname();
    // most have a bonus, more often one that suits attacking or holding
    const kinds: BonusKind[] = side === attacker ? ['march', 'march', 'attack', 'attack', 'defend', 'guns'] : ['defend', 'defend', 'guns', 'guns', 'march', 'attack'];
    const kind = r.chance(0.75) ? r.pick(kinds) : null;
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
  const characters = [att, def, narrator, ...(mission === 'protect' ? [townsfolk] : [])];

  const turnLimit = mission === 'protect' ? r.int(10, 12) : mission === 'rearguard' || mission === 'raid' ? r.int(8, 10) : r.int(12, 14);
  const lose = mission === 'raid' ? 3 : Math.ceil(civilians.length / 2);
  const ground1 = ground.streamName ? ` beside ${ground.streamName}` : '';
  const what =
    mission === 'capture'
      ? `${sideName(attacker)} troops are marching on ${townName}${ground1}. Its ${sideName(defender)} defenders must hold the town until night.`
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
      : mission === 'capture'
      ? [
          { speaker: 'narrator', text: what, places: [townName] },
          { speaker: att.id, text: `${townName} is the key to this whole country. I want it by sundown.`, places: [townName] },
          { speaker: def.id, text: 'Then he will have to take it from us. Every man to the walls.', places: [townName] },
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
          : mission === 'capture'
          ? [{ speaker: 'narrator', text: `Noon. ${townName} still holds, and the attack has ${turnLimit - half + 1} turns left.` }]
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
    mission === 'raid' ? `Keep the wagons safe for ${turnLimit} turns` : mission === 'capture' ? `Hold ${townName} (the star) for ${turnLimit} turns` : mission === 'rearguard' ? `Hold the ${crossName} (the star) for ${turnLimit} turns` : `Keep the civilians safe for ${turnLimit} turns`;
  const briefing: Scenario['briefing'] = {
    [defender]: [
      mission === 'raid'
        ? `You are guarding ${wagons.length} supply wagons near ${townName}. ${sideName(attacker)} cavalry are coming from the ${defenderEast ? 'west' : 'east'}. The wagons cannot fight: keep them moving, away from the riders, with your men in between.`
        : mission === 'rearguard'
        ? `Your army is retreating, and you have only a few regiments to cover it. Hold the ${crossName} against everything the ${sideName(attacker)} army sends. No help is coming.`
        : mission === 'capture'
        ? `You hold ${townName}. A ${sideName(attacker)} force is coming from the ${defenderEast ? 'west' : 'east'}, and more will follow.`
        : `You hold ${townName}, and ${civilians.length} families are caught in it with their wagons. They cannot fight. Move them away from the enemy, and keep your men between.`,
      leads(def),
      `VICTORY: ${goal}, or break the ${sideName(attacker)} army.`,
      mission === 'raid' ? `DEFEAT: ${lose} of the wagons are taken, or your escort is broken.` : mission === 'rearguard' ? `DEFEAT: Lose the ${crossName}, or let your rear guard be broken.` : mission === 'capture' ? `DEFEAT: Lose ${townName}, or let your army be broken.` : `DEFEAT: ${lose} of the families are scattered, or your army is broken.`,
    ],
    [attacker]: [
      mission === 'raid'
        ? `The enemy's wagons are near ${townName}, with only a small escort. Your horsemen are fast: get round the guards, and take the wagons before night.`
        : mission === 'rearguard'
        ? `The enemy is beaten and running. Only a thin rear guard holds the ${crossName}. Take it with infantry before night and cut off their retreat.`
        : mission === 'capture'
        ? `${townName} lies ahead. Take it with infantry before night. More of your men are on the way.`
        : `The enemy is guarding ${civilians.length} families' wagons in ${townName}. Break through to them before night.`,
      leads(att),
      mission === 'raid' ? `VICTORY: Take ${lose} of the ${wagons.length} wagons, or break the escort.` : mission === 'rearguard' ? `VICTORY: Capture the ${crossName} with infantry, or break the rear guard.` : mission === 'capture' ? `VICTORY: Capture ${townName} with infantry, or break the ${sideName(defender)} army.` : `VICTORY: Scatter ${lose} of the families, or break the ${sideName(defender)} army.`,
      `DEFEAT: Fail within ${turnLimit} turns, or let your army be broken.`,
    ],
  } as Scenario['briefing'];
  const outro: Scenario['outro'] = {
    [defender]:
      mission === 'raid'
        ? [{ speaker: def.id, text: 'The wagons got through. The army eats tomorrow, and it has cartridges to fight with.', to: '' }]
        : mission === 'rearguard'
        ? [{ speaker: def.id, text: 'The last wagon is across. Fall back, boys. You saved the army today.', to: '' }]
        : mission === 'capture'
        ? [{ speaker: def.id, text: `We held ${townName}. Tell the men they did well.`, to: '' }]
        : [
            { speaker: townsfolk.id, text: 'We are all here. Thank God, we are all here.', to: def.id },
            { speaker: def.id, text: 'Get them on the road while it is dark.', to: '' },
          ],
    [attacker]:
      mission === 'raid'
        ? [{ speaker: att.id, text: 'Burn what we cannot carry. They will go hungry for a week.', to: '' }]
        : mission === 'rearguard'
        ? [{ speaker: att.id, text: `The ${crossKind} is ours, and their wagons are stuck on the road. Round them up!`, to: '' }]
        : mission === 'capture'
        ? [{ speaker: att.id, text: `${townName} is ours. Dig in before they come back.`, to: '' }]
        : [{ speaker: 'narrator', text: `The roads out of ${townName} are full of overturned wagons. No one will forget this day.` }],
  } as Scenario['outro'];

  return {
    id: randomBattleId(seed),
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
      mission === 'capture'
        ? [{ id: 'r_town', name: townName, x: centre.x, y: centre.y, owner: defender, capturedBy: attacker }]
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
    protect: mission === 'protect' ? { side: defender, lose } : mission === 'raid' ? { side: defender, lose, wagons: true } : undefined,
  };
}

/** Battles already made this session, so the same id is the same object. */
const made = new Map<string, Scenario>();

export function randomBattleById(id: string): Scenario {
  let s = made.get(id);
  if (!s) made.set(id, (s = randomBattle(Number(id.slice(RANDOM_PREFIX.length)) || 1)));
  return s;
}
