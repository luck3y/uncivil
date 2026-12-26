import { BAYONET, isOut, resupply, spendVolley, withOrdnance } from './ammo';
import { ATTACK_BONUS, careerFactor, chargeOf, DEFEND_BONUS, hasBonus, moveOf, standsFirm } from './bonus';
import { veteranFactor } from './veterans';
import { noLosses, recordLoss } from './casualties';
import { hazeNow, isBlinding, isHarsh, mire, openSky, turnWeather, wetPowder } from './weather';
import { setTerrain } from './works';
import { ablazeAt, BURN_ROUNDS, burnDown, catchFire, scorch, shutByFire, type Scorched } from './wildfire';
import { blazeSpreads, blazeTurn, blazing, hotShot, powderLeft, usesPowder } from './blaze';
import { crabAlive, crabOn } from './crab';
import { difficultyFactor } from './difficulty';
import { BASE_DAMAGE, CAPTURE_POINTS, DAMAGE_SCALE, MAP_LEGEND, MORTAR_RANGE, MINE_CHANCE, MINE_DAMAGE, NIGHT_CUT, PLUNGING, SIMULTANEOUS_FIRE, TERRAIN, trapped, UNIT_STATS } from './data';
import {
  otherSide,
  type ActionContext,
  type AttackResult,
  type DialogLine,
  type Edge,
  type Reinforcement,
  type GameEventTrigger,
  type GameState,
  type MineHit,
  type Objective,
  type Point,
  type Scenario,
  type ScenarioEvent,
  type Side,
  type Terrain,
  type Unit,
  type UnitSpec,
  type UnitType,
} from './types';

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

export function parseMap(scenario: Scenario): Terrain[][] {
  if (scenario.map.length !== scenario.height) {
    throw new Error(`Map has ${scenario.map.length} rows, expected ${scenario.height}`);
  }
  return scenario.map.map((row, y) => {
    if (row.length !== scenario.width) {
      throw new Error(`Map row ${y} has ${row.length} columns, expected ${scenario.width}`);
    }
    return [...row].map((ch, x) => {
      const t = MAP_LEGEND[ch];
      if (!t) throw new Error(`Unknown map character '${ch}' at ${x},${y}`);
      return t;
    });
  });
}

function makeUnit(spec: UnitSpec): Unit {
  return {
    id: spec.id,
    side: spec.side,
    type: spec.type,
    name: spec.name,
    leader: spec.leader,
    x: spec.x,
    y: spec.y,
    hp: spec.hp ?? 100,
    start: spec.hp ?? 100,
    ...(spec.under && { under: spec.under }),
    moved: false,
    acted: false,
    order: spec.order ?? { kind: 'attack' },
    home: { x: spec.x, y: spec.y },
  };
}

/** `extra`: units on top of the scenario's own, such as a campaign bonus. */
export function createGame(plain: Scenario, seed = Date.now(), extra: UnitSpec[] = []): GameState {
  const terrain = parseMap(plain);
  const scenario = withOrdnance(plain, terrain);
  const state: GameState = {
    scenario,
    terrain,
    units: [],
    objectives: scenario.objectives.map((o) => ({ ...o, capturePoints: CAPTURE_POINTS })),
    ...(scenario.startFires ? { ablaze: scenario.startFires.map((p) => ({ ...p, turns: BURN_ROUNDS, side: scenario.firstSide })) } : {}),
    turn: 1,
    active: scenario.firstSide,
    fielded: { union: 0, confederate: 0 },
    firedEvents: new Set(),
    escaped: [],
    losses: noLosses(),
    dealt: {},
    result: null,
    rngState: seed >>> 0 || 1,
    nextUnitSerial: 1,
    log: [],
  };
  for (const spec of [...scenario.units, ...extra]) {
    // a campaign's bonus unit may have been given a place that somebody already has
    const spot = unitAt(state, spec.x, spec.y) && freeTileNear(state, spec.x, spec.y, spec.type);
    const u = makeUnit({ ...spec, ...spot });
    state.units.push(u);
    if (inLine(u, scenario)) state.fielded[u.side] += u.hp;
  }
  const sky = openSky(state);
  if (sky) state.sky = sky;
  return state;
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export const key = (x: number, y: number) => `${x},${y}`;

export function rand(state: GameState): number {
  // mulberry32: small, fast, seedable
  let t = (state.rngState = (state.rngState + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const displayHp = (u: { hp: number }) => Math.ceil(u.hp / 10);

export function inBounds(state: GameState, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < state.scenario.width && y < state.scenario.height;
}

export function terrainAt(state: GameState, x: number, y: number): Terrain {
  return state.terrain[y][x];
}

export function unitAt(state: GameState, x: number, y: number): Unit | undefined {
  return state.units.find((u) => u.x === x && u.y === y);
}

export function getUnit(state: GameState, id: string): Unit | undefined {
  return state.units.find((u) => u.id === id);
}

export function objectiveAt(state: GameState, x: number, y: number) {
  return state.objectives.find((o) => o.x === x && o.y === y);
}

export function manhattan(a: Point, b: Point): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

export function neighbors(state: GameState, x: number, y: number): Point[] {
  const out: Point[] = [];
  for (const [dx, dy] of DIRS) {
    const nx = x + dx;
    const ny = y + dy;
    if (inBounds(state, nx, ny)) out.push({ x: nx, y: ny });
  }
  return out;
}

export interface ReachNode {
  x: number;
  y: number;
  cost: number;
  prev: string | null;
}

/**
 * Tiles a unit can move to this turn. Units may pass through friends but not
 * enemies, and may only stop on empty tiles (or stay where they are).
 */
export function reachableTiles(state: GameState, unit: Unit): Map<string, ReachNode> {
  const all = fullReach(state, unit);
  // Units can pass through friends but cannot stop on them (own tile is fine).
  for (const [k, n] of all) {
    const occ = unitAt(state, n.x, n.y);
    if (occ && occ.id !== unit.id) all.delete(k);
  }
  return all;
}

/** Walk back from a destination to build the path (start excluded). */
export function pathFromReach(
  state: GameState,
  unit: Unit,
  reach: Map<string, ReachNode>,
  x: number,
  y: number,
): Point[] {
  // reachableTiles removes friend-occupied tiles, which may be on the path;
  // rebuild a full map (without the deletion) to trace back reliably.
  const full = fullReach(state, unit);
  const path: Point[] = [];
  let k: string | null = key(x, y);
  if (!reach.has(k)) return path;
  while (k) {
    const n = full.get(k);
    if (!n) break;
    if (n.x === unit.x && n.y === unit.y) break;
    path.unshift({ x: n.x, y: n.y });
    k = n.prev;
  }
  return path;
}

/**
 * The optional advanced rules, each turned on or off by itself. To add one: give it an id and a line here, then
 * check `hasRule(state, id)` where it changes the game. The options list them in this order. Those in
 * VIEW_RULES only show something and leave the game itself alone.
 */
export const ADVANCED_RULES = [
  // campaign: only for campaigns, where they carry things from one battle to the next. A single battle ignores them.
  { id: 'zoc', name: 'Zones of control', help: 'A unit that steps next to an enemy that can fight must stop there. A unit that starts next to one may still move away.' },
  { id: 'flanking', name: 'Flanking', help: 'Each other friendly unit next to the target adds 10% to the damage, up to 30%. It works both ways, and the attack forecast shows it.' },
  {
    id: 'contested',
    name: 'Contested ground',
    help: "An objective part way through being taken doesn't go straight back to being held when the attackers leave it. Its owner has to win it back: at the end of the owner's turn, a unit standing on it wins back its health in points, and an empty one gets back 2. The attackers can pick up where they left off.",
  },
  {
    id: 'reprisal',
    name: 'One reprisal a turn',
    help: 'A unit fires back only at the first enemy that attacks it each turn. After that it is marked with a crossed-out circle, and others can attack it without being shot at. Ships, and troops in a fort, earthworks or a sunken road, still fire back at everyone. So do the men of a few generals who stand firm, marked with a shield.',
  },
  {
    id: 'scouts',
    name: "Scouts' report",
    help: "Against the computer, on your turn: arrows show what enemy units will do next, if your scouts can see them. Cavalry sees 5 tiles, a Signal Corps unit on high ground 4, and any unit 2. Crossed swords mean an attack, a flag an objective, and a plain dashed arrow a march. They keep to those plans unless you make them impossible, but a unit on the march will still fight whoever comes within its reach.",
  },
  {
    id: 'ammo',
    name: 'Ammunition',
    help: 'A unit has 4 volleys, or 3 for guns, and each attack uses one. Firing back is free. A turn of standing still without attacking brings one back, and starting a turn beside an ordnance wagon brings them all, so each army gets a few of those. A unit that is out can only fight what is beside it, for half damage, and guns cannot fight at all. Ships, and troops in a fort, never run out.',
  },
  {
    id: 'dismount',
    name: 'Dismounted cavalry',
    help: 'Cavalry can dismount after moving. On foot it moves 3 tiles and can take objectives, but hits less hard than infantry, since one man in four holds the horses. Dismounting, or mounting up again, uses the unit\'s action for the turn.',
  },
  { id: 'evalbar', name: 'Eval bar', help: "A bar down the map's left edge shows who is winning and by how much, like a chess engine's. Hover over it to see why." },
  {
    id: 'veterans',
    name: 'Veteran brigades',
    campaign: true,
    help: 'A brigade that fights in more than one battle earns a veteran star each time it comes through a battle after dealing real damage, up to three. The first star adds 5% to the damage it deals, with the second it fires back 10% harder, and with the third it takes 5% less damage. A brigade that is destroyed loses its stars.',
  },
  {
    id: 'attrition',
    name: 'Losses carry over',
    campaign: true,
    help: "Half of what an army lost in its last battle in the same theater is still missing at the next: its units there start weaker, down to 60% at worst. Reinforcements arrive fresh. A costly win can hurt.",
  },
  {
    id: 'generals',
    name: "Generals' careers",
    campaign: true,
    help: "After each battle, generals who fight in more than one are judged on whether their side won and whether their own units gave more than they took. Do well and they are promoted: their units deal 10% more damage. Do badly and they are relieved, losing any famous bonus.",
  },
  {
    id: 'allbattles',
    name: 'Show all campaign battles',
    campaign: true,
    help: "The campaign map shows every battle of the war from the start, with the ones still to come in gray. Off, it shows only the battles already fought and those you can fight next. It can be changed at any time, even during a campaign.",
  },
  {
    id: 'unlocked',
    name: 'Unlock all campaigns',
    campaign: true,
    help: "Every campaign on offer can be begun at once, without finishing the army's earlier ones first. Off, an army's next campaign opens when the one before it is finished. A campaign already begun stays open either way. It can be changed at any time.",
  },
] as const;

export type AdvancedRule = (typeof ADVANCED_RULES)[number]['id'];

const RULE_IDS: readonly string[] = ADVANCED_RULES.map((r) => r.id);
/** What "advanced rules on" meant before each rule could be chosen, for saves and campaigns from then. */
const OLD_ADVANCED: AdvancedRule[] = ['zoc', 'flanking'];

/** The rules in a saved value: a list of ids, or true or false from older saves. Unknown ids are dropped. */
export function ruleList(v: unknown): AdvancedRule[] {
  if (v === true) return [...OLD_ADVANCED];
  if (!Array.isArray(v)) return [];
  return RULE_IDS.filter((id) => v.includes(id)) as AdvancedRule[];
}

/** Rules that battles are meant to be fought by, and are balanced with, though they can be turned off. */
export const STANDARD_RULES: readonly AdvancedRule[] = ['contested', 'reprisal', 'dismount'];

/**
 * Rules that became standard after the game was out, the latest last. Campaigns begun before that are offered them once
 * (ruleNews in src/campaign.ts). When a rule becomes standard, add a line with a new id.
 */
export const RULE_NEWS: readonly { id: string; rules: readonly AdvancedRule[] }[] = [
  { id: '2026-12-23', rules: ['contested', 'reprisal'] },
  { id: '2026-12-24', rules: ['dismount'] },
];

/** Other changes that whoever has played before is told once, in the same box; there is nothing to answer. */
export const GAME_NEWS: readonly { id: string; name: string; text: string }[] = [
  {
    id: 'easy-2026-12-23',
    name: 'The computer has been set to Easy',
    text: 'It is currently being set to Easy as the game is still being balanced. You can choose Normal or Hard under Difficulty in the Options if you wish to make the game more difficult.',
  },
  {
    id: 'random-off-2026-12-24',
    name: 'Random battles are off for now',
    text: 'They are being reworked, and will be back soon. A random battle that you have saved can still be played.',
  },
  {
    id: 'potomac-only-2026-12-25',
    name: 'Only the Army of the Potomac for now',
    text: 'Its three campaigns can be played. The others, the Confederate ones and the whole war are coming soon. A campaign you have begun in one of them is kept. Every battle can still be fought by itself.',
  },
  {
    id: 'targets-2026-12-25',
    name: 'The computer has learned to aim',
    text: 'It chooses its targets better at every level. On Normal and Hard its units also attack together, and it is not so easily baited.',
  },
  {
    id: 'big-heads-2026-12-26',
    name: 'New looks for the armies',
    text: 'The armies now have big heads, so that every unit is easy to see. The original figures and ten more sets, from realistic to comical, are under Army style in the Options.',
  },
  {
    id: 'cartoon-ground-2026-12-26',
    name: 'New looks for the ground',
    text: 'The battlefields are now drawn as a bright cartoon, to go with the big heads. The original ground and thirteen more looks, from realistic to candy, are under Terrain style in the Options.',
  },
];

/** Rules that may be changed between the battles of a campaign. */
export const OPEN_RULES: readonly AdvancedRule[] = ['contested', 'reprisal', 'dismount'];

/** Whether this battle uses one of the rules in the list. In the tutorial, only the standard ones. */
export const hasRule = (state: GameState, rule: AdvancedRule): boolean => (!state.scenario.tutorial || STANDARD_RULES.includes(rule)) && !!state.scenario.advanced?.includes(rule);

/** Rules that only show something, and do not make a battle one with advanced rules. */
export const VIEW_RULES: readonly AdvancedRule[] = ['evalbar'];

/** Settings among the rules that may change at any time: always read from the options, never kept by a campaign. */
export const LOOSE_RULES: readonly AdvancedRule[] = ['allbattles', 'unlocked'];

/** Rules for campaigns only. A single battle ignores them. */
export const CAMPAIGN_RULES: readonly AdvancedRule[] = ADVANCED_RULES.filter((r) => 'campaign' in r).map((r) => r.id);

/** Whether any of these rules change how a battle is fought from the usual. */
export const changesGame = (rules: readonly AdvancedRule[]): boolean => rules.some((r) => !VIEW_RULES.includes(r) && !CAMPAIGN_RULES.includes(r) && !STANDARD_RULES.includes(r));

/** Whether this battle uses any advanced rule that changes the game. */
export const advancedRules = (state: GameState): boolean => !state.scenario.tutorial && changesGame(state.scenario.advanced ?? []);

/**
 * Zones of control (advanced rules): a unit that steps next to an enemy that can
 * fight must stop there. A unit that starts next to one may still move off.
 * These are the tiles where `side`'s units must stop.
 */
export function enemyZone(state: GameState, side: Side): Set<string> {
  const zone = new Set<string>();
  if (!hasRule(state, 'zoc')) return zone;
  for (const e of state.units) {
    if (e.side === side || !fights(e)) continue;
    for (const n of neighbors(state, e.x, e.y)) zone.add(key(n.x, n.y));
  }
  return zone;
}

/** What a step onto the tile `to` next to `from` costs: by the ground, in torrential rain more, and for a ship by the current. Nobody goes into a fire. */
export const stepCost = (state: GameState, type: Unit['type'], from: Point, to: Point): number =>
  shutByFire(state, to) ? Infinity : TERRAIN[terrainAt(state, to.x, to.y)].cost[type] + mire(state, type, terrainAt(state, to.x, to.y)) + against(state, type, from, to);

/** What the current adds to a ship's step from one tile to the next. */
export function against(state: GameState, type: Unit['type'], from: Point, to: Point): number {
  const up = state.scenario.upstream;
  return up && isBoat({ type }) && to.x - from.x === (up === 'west' ? -1 : 1) ? 1 : 0;
}

function fullReach(state: GameState, unit: Unit): Map<string, ReachNode> {
  const move = moveOf(state, unit);
  const all = new Map<string, ReachNode>();
  const start: ReachNode = { x: unit.x, y: unit.y, cost: 0, prev: null };
  all.set(key(unit.x, unit.y), start);
  const frontier: ReachNode[] = [start];
  const zone = enemyZone(state, unit.side);
  while (frontier.length) {
    frontier.sort((a, b) => a.cost - b.cost);
    const cur = frontier.shift()!;
    if (cur !== start && zone.has(key(cur.x, cur.y))) continue; // stopped by the enemy
    for (const n of neighbors(state, cur.x, cur.y)) {
      const c = stepCost(state, unit.type, cur, n);
      if (!isFinite(c) || crabOn(state, n.x, n.y)) continue;
      const occupant = unitAt(state, n.x, n.y);
      if (occupant && occupant.side !== unit.side) continue;
      const nc = cur.cost + c;
      if (nc > move) continue;
      const k = key(n.x, n.y);
      const existing = all.get(k);
      if (existing && existing.cost <= nc) continue;
      const node: ReachNode = { x: n.x, y: n.y, cost: nc, prev: key(cur.x, cur.y) };
      all.set(k, node);
      frontier.push(node);
    }
  }
  return all;
}

/** Guns on high ground reach one tile further. */
export const isHigh = (t: Terrain): boolean => t === 'hill' || t === 'fort';

/** Guns that reach further from high ground. A mortar throws its shells up steeply anyway, and gains nothing. */
export const gainsHeight = (type: UnitType): boolean => UNIT_STATS[type].guns && type !== 'mortar';

/** How far a Signal Corps unit on high ground can see. */
export const SIGNAL_REACH = 4;
/** How much harder guns hit a target a Signal Corps unit of their side can see: it watches the fall of their shot. */
export const SPOTTED_BONUS = 1.15;

/** A Signal Corps unit of `side` on a hill or fort within SIGNAL_REACH of `at`, which can see it. */
export function spotter(state: GameState, side: Side, at: Point): Unit | undefined {
  if (isBlinding(state)) return undefined;
  return state.units.find((s) => s.side === side && s.type === 'signal' && isHigh(terrainAt(state, s.x, s.y)) && manhattan(s, at) <= SIGNAL_REACH);
}

/** A boat with a mortar: it reaches far, but cannot hit a ship under way. */
export const isMortar = (state: GameState, u: { id: string }): boolean => !!state.scenario.mortars?.includes(u.id);
const outOfItsLine = (state: GameState, u: Unit, target: Unit): boolean => isMortar(state, u) && isBoat(target) && !state.scenario.annihilation;

/** Whether this turn is one of the battle's nights. */
export const isNight = (state: GameState, turn = state.turn): boolean => !!state.scenario.nights?.includes(turn);

/** Whether it is too dark or foggy to aim well. */
export const isDark = (state: GameState): boolean => darkness(state) > 0;

/** How much less fire from more than one tile away does in the dark, the fog or the snow, 0-1: by the worst of them. */
export function darkness(state: GameState): number {
  const { dark } = state.scenario;
  return Math.max(dark && state.turn <= dark.until ? dark.cut : isNight(state) ? NIGHT_CUT : 0, hazeNow(state));
}

/** Whether it is raining too hard to keep powder dry. */
export const isStorm = (state: GameState): boolean => wetPowder(state) > 0;

/** What is said of guns that fire over a hill (Scenario.blindFire), if this unit is one of them. */
export const blindFire = (state: GameState, u: { id: string }) => (state.scenario.blindFire?.units.includes(u.id) ? state.scenario.blindFire : undefined);

/** What a shot cannot pass through on its way to something further off. */
export const BLOCKS_FIRE: Terrain[] = ['woods', 'hill', 'house', 'town', 'fort'];

/** Which tiles stop a shot between these two. */
function stopsShot(state: GameState, from: Point, to: Point): (x: number, y: number) => boolean {
  const walls = terrainAt(state, from.x, from.y) === 'fort' || terrainAt(state, to.x, to.y) === 'fort';
  return (x, y) => {
    const t = terrainAt(state, x, y);
    return BLOCKS_FIRE.includes(t) && !(walls && t === 'fort');
  };
}

/** The cover that a shot from one tile to another runs into, on each shortest way there: first what lies nearest the straight line between them. */
export function inTheWay(state: GameState, from: Point, to: Point): Point[] {
  const [dx, dy] = [Math.sign(to.x - from.x), Math.sign(to.y - from.y)];
  const blocks = stopsShot(state, from, to);
  const found = new Map<string, Point>();
  const go = (x: number, y: number) => {
    if (Math.abs(to.x - x) + Math.abs(to.y - y) <= 1) return;
    for (const [nx, ny] of [...(x !== to.x ? [[x + dx, y]] : []), ...(y !== to.y ? [[x, y + dy]] : [])]) {
      if (blocks(nx, ny)) found.set(`${nx},${ny}`, { x: nx, y: ny });
      else go(nx, ny);
    }
  };
  go(from.x, from.y);
  const off = (p: Point) => Math.abs((to.x - from.x) * (p.y - from.y) - (to.y - from.y) * (p.x - from.x));
  return [...found.values()].sort((a, b) => off(a) - off(b) || manhattan(from, a) - manhattan(from, b));
}

/**
 * Whether a shot from one tile can reach another: some shortest way of steps between them is free of cover. The two
 * tiles themselves never block it, so a unit can fire from cover, and at one in cover. The walls of a fort do not
 * block fire from inside it, or at it.
 */
export function clearShot(state: GameState, from: Point, to: Point): boolean {
  const [dx, dy] = [Math.sign(to.x - from.x), Math.sign(to.y - from.y)];
  const blocks = stopsShot(state, from, to);
  const pass = (x: number, y: number): boolean => {
    const left = Math.abs(to.x - x) + Math.abs(to.y - y);
    if (left <= 1) return true;
    return (x !== to.x && !blocks(x + dx, y) && pass(x + dx, y)) || (y !== to.y && !blocks(x, y + dy) && pass(x, y + dy));
  };
  return pass(from.x, from.y);
}

/** Whether nothing stands in the way of this unit's fire. Mortars throw theirs over everything, and so do guns that fire over a hill (Scenario.blindFire). */
export const canFireAt = (state: GameState, unit: Unit, from: Point, to: Point): boolean =>
  state.scenario.fireRules === 0 || unit.type === 'mortar' || isMortar(state, unit) || !!blindFire(state, unit) || clearShot(state, from, to);

/** `blind`: also as far as it can fire without seeing its target. */
export function attackRange(state: GameState, unit: Unit, from: Point, blind = true): { min: number; max: number } {
  const s = UNIT_STATS[unit.type];
  if (state.scenario.unarmed?.includes(unit.id)) return { min: 1, max: 1 };
  if (isHitched(state, unit)) return { min: 1, max: 0 };
  // in torrential rain nobody sees as far
  const less = isHarsh(state) ? 1 : 0;
  if (isMortar(state, unit)) return { ...MORTAR_RANGE, max: MORTAR_RANGE.max - less };
  let max = s.maxRange;
  if (gainsHeight(unit.type) && isHigh(terrainAt(state, from.x, from.y))) max += 1;
  if (hasBonus(state, unit, 'guns')) max += 1;
  if (inCannonade(state, unit)) max += 1;
  // out of ammunition: the bayonet, for those who have one
  if (isOut(state, { ...unit, x: from.x, y: from.y })) return { min: 1, max: s.guns ? 0 : 1 };
  if (blind) max = Math.max(max, blindFire(state, unit)?.range ?? 0);
  return { min: s.minRange, max: max > s.minRange ? max - less : max };
}

/** Can this unit attack at all from `from`, given whether it has moved? */
export function canFireFrom(unit: Unit, from: Point): boolean {
  const s = UNIT_STATS[unit.type];
  if (!s.indirect) return true;
  // Indirect fire: only if the unit has not moved this turn and stays put.
  return !unit.moved && from.x === unit.x && from.y === unit.y;
}

export function targetsFrom(state: GameState, unit: Unit, from: Point): Unit[] {
  // while the giant crab lives, the armies fight it and not each other
  if (!canFireFrom(unit, from) || crabAlive(state) || (usesPowder(state, unit) && !powderLeft(state))) return [];
  const { min, max } = attackRange(state, unit, from);
  return state.units.filter((t) => {
    if (t.side === unit.side || outOfItsLine(state, unit, t)) return false;
    const d = manhattan(from, t);
    return d >= min && d <= max && canFireAt(state, unit, from, t);
  });
}

/** The enemies that this unit could hit from `from` if no cover were in between, and that cover. */
export function blockedShots(state: GameState, unit: Unit, from: Point): { target: Unit; by: Point[] }[] {
  if (!canFireFrom(unit, from) || crabAlive(state) || (usesPowder(state, unit) && !powderLeft(state))) return [];
  const { min, max } = attackRange(state, unit, from);
  return state.units
    .filter((t) => t.side !== unit.side && !outOfItsLine(state, unit, t) && manhattan(from, t) >= min && manhattan(from, t) <= max && !canFireAt(state, unit, from, t))
    .map((target) => ({ target, by: inTheWay(state, from, target) }));
}

/** How much harder a unit in this ground is hit. In replays from before 0.5.6 wire only slowed men down. */
const trapIn = (state: GameState, t: Terrain): number => (t === 'wire' && state.scenario.oldWire ? 0 : trapped(t));

/**
 * Damage in strength points (0-100).
 * damage% = (base + luck) * (attacker HP / 10) * (100 - defenseStars * defender HP) / 100
 */
export function computeDamage(
  state: GameState,
  attacker: Unit,
  attackerHp: number,
  defender: Unit,
  defenderHp: number,
  luck: number,
): number {
  const base = BASE_DAMAGE[attacker.type][defender.type];
  if (base <= 0) return 0;
  const aHp = Math.ceil(attackerHp / 10);
  const dHp = Math.ceil(defenderHp / 10);
  const ground = terrainAt(state, defender.x, defender.y);
  const cover = TERRAIN[ground].defense + (hidesIn(defender, ground) ? 1 : 0);
  const stars = attacker.type === 'mortar' ? Math.max(0, cover - PLUNGING) : cover;
  const lead =
    (hasBonus(state, attacker, 'attack') ? ATTACK_BONUS : 1) *
    (hasBonus(state, defender, 'defend') ? DEFEND_BONUS : 1) *
    (1 - armorOf(state, defender)) *
    ramFactor(state, attacker, defender) *
    (manhattan(attacker, defender) > 1 ? 1 - darkness(state) : 1) *
    (manhattan(attacker, defender) > 1 || attacker.side !== state.active ? 1 - wetPowder(state) : 1) *
    (blindFire(state, attacker) && manhattan(attacker, defender) > attackRange(state, attacker, attacker, false).max ? 1 - blindFire(state, attacker)!.cut : 1) *
    (trapIn(state, terrainAt(state, attacker.x, attacker.y)) ? 1 : 1 + trapIn(state, ground)) *
    difficultyFactor(state, attacker.side, defender.side) *
    flankFactor(state, attacker, defender) *
    veteranFactor(state, attacker, defender) *
    (isOut(state, attacker) ? BAYONET : 1) *
    (manhattan(attacker, defender) === 1 ? 1 + (chargeOf(state, attacker)?.more ?? 0) : 1) *
    careerFactor(state, attacker) *
    (UNIT_STATS[attacker.type].guns && spotter(state, attacker.side, defender) ? SPOTTED_BONUS : 1);
  const raw = (base + luck) * DAMAGE_SCALE * lead * (aHp / 10) * ((100 - stars * dHp) / 100);
  // with no clock to end it, two wrecks must still be able to finish each other
  return Math.max(state.scenario.annihilation ? 1 : 0, Math.floor(raw));
}


/** A ship's extra armor, or the shallow water around her: how much less every hit on her does, 0-1. */
export const armorOf = (state: GameState, u: Unit): number =>
  state.scenario.armor?.[u.id] ?? (state.scenario.flagship?.unit === u.id ? state.scenario.flagship.armor ?? 0 : 0);

/** What a ram's attack on a ship right beside her is multiplied by. */
export const RAM_BONUS = 2;
export const isRam = (state: GameState, u: { id: string }): boolean => !!state.scenario.rams?.includes(u.id);
/** Only on her own turn, for ramming takes a run-up: a ram that fires back does so with what guns she has. */
const ramFactor = (state: GameState, attacker: Unit, defender: Unit): number =>
  isRam(state, attacker) && attacker.side === state.active && isBoat(defender) && manhattan(attacker, defender) === 1 ? RAM_BONUS : 1;

/** Aground or at anchor: she can fire, but not move. */
export const isAground = (state: GameState, u: { id: string }): boolean => !!state.scenario.aground?.includes(u.id);

/** Flanking (advanced rules): extra damage for each other friendly fighting unit next to the defender. */
export const FLANK_BONUS = 0.1;
/** At most this many flankers count. */
export const FLANK_MAX = 3;

/** Units of the attacker's side, other than the attacker, that stand next to the defender. */
export function flankers(state: GameState, attacker: Unit, defender: Unit): Unit[] {
  if (!hasRule(state, 'flanking')) return [];
  return state.units.filter((u) => u.side === attacker.side && u.id !== attacker.id && fights(u) && manhattan(u, defender) === 1);
}

/** What a hit is multiplied by for the attacker's friends around the defender. */
export function flankFactor(state: GameState, attacker: Unit, defender: Unit): number {
  return 1 + FLANK_BONUS * Math.min(FLANK_MAX, flankers(state, attacker, defender).length);
}

/** Places that a unit is down inside of, and is shot into from above. */

/** Sharpshooters are harder to hit among trees and buildings. */
export const HIDING: Terrain[] = ['woods', 'corn', 'house', 'town'];
export const hidesIn = (u: Unit, t: Terrain): boolean => u.type === 'sharpshooter' && HIDING.includes(t);

/** Strength a defender fires back with, blending pre- and post-hit strength. */
function returnFireHp(state: GameState, defender: Unit, before: number, after: number): number {
  return state.scenario.rifles?.includes(defender.id) ? before : after + (before - after) * SIMULTANEOUS_FIRE;
}

export interface Forecast {
  minDamage: number;
  maxDamage: number;
  /** Counter damage assuming the low-luck initial hit. */
  counterMax: number;
  canCounter: boolean;
}

/** Behind these, men can load and fire back at one attacker after another, even under the One reprisal rule. */
const DUG_IN: Terrain[] = ['fort', 'works', 'lane'];
export const dugIn = (state: GameState, u: Point): boolean => DUG_IN.includes(terrainAt(state, u.x, u.y));

/** One reprisal a turn (advanced rules): it has fired back already, and whoever attacks it now gets off free. */
export const spent = (state: GameState, u: Unit): boolean => !!u.replied && hasRule(state, 'reprisal') && !dugIn(state, u) && !isBoat(u) && !standsFirm(state, u);

/** Whether these guns are on the road behind their horses this turn, and cannot fire (Scenario.hitched). */
export function isHitched(state: GameState, u: Pick<Unit, 'id'>): boolean {
  const { hitched } = state.scenario;
  return !!hitched && state.turn >= hitched.from && state.turn <= hitched.until && hitched.units.includes(u.id);
}

/** Whether these guns are part of a great cannonade now (Scenario.cannonade). */
export function inCannonade(state: GameState, u: Pick<Unit, 'side' | 'type'>): boolean {
  const c = state.scenario.cannonade;
  return !!c && c.side === u.side && state.active === u.side && state.turn >= c.from && state.turn <= c.until && (u.type === 'artillery' || u.type === 'horse');
}

/** The guns on land, whose hits can stun. */
export const ARTILLERY: UnitType[] = ['artillery', 'horse', 'mortar'];

/** A hit by artillery has to take this share of the health a unit has left to stun it at all. */
export const STUN_LEAST = 0.2;

/**
 * The chance, 0-1, that a hit by artillery stuns whoever it hits: the share it takes of the health the unit had left, if that is STUN_LEAST or more.
 * Ships do not stun and are not stunned, and nor is a unit that never fires back anyway.
 */
export function stunChance(attacker: Unit, defender: Unit, damage: number, sure = false): number {
  if (!ARTILLERY.includes(attacker.type) || isBoat(defender) || UNIT_STATS[defender.type].indirect || defender.hp <= 0) return 0;
  if (sure && damage > 0) return 1;
  const share = Math.min(1, damage / defender.hp);
  return share >= STUN_LEAST ? share : 0;
}

export function canCounter(state: GameState, _attacker: Unit, attackerPos: Point, defender: Unit): boolean {
  if (chargeOf(state, _attacker) && manhattan(attackerPos, defender) === 1) return false;
  const ds = UNIT_STATS[defender.type];
  if (ds.indirect || defender.stunned || defender.shaken || spent(state, defender) || outOfItsLine(state, defender, _attacker)) return false;
  const { min, max } = attackRange(state, defender, defender, false);
  const d = manhattan(attackerPos, defender);
  return d >= min && d <= max && canFireAt(state, defender, defender, attackerPos);
}

/** Predict an attack as if the attacker stood at `from`. */
export function forecast(state: GameState, attacker: Unit, defender: Unit, from: Point): Forecast {
  const moved = { ...attacker, x: from.x, y: from.y };
  const minDamage = computeDamage(state, moved, attacker.hp, defender, defender.hp, 0);
  const maxDamage = computeDamage(state, moved, attacker.hp, defender, defender.hp, 9);
  const counterOk = canCounter(state, moved, from, defender) && defender.hp - minDamage > 0;
  let counterMax = 0;
  if (counterOk) {
    const left = defender.hp - minDamage;
    counterMax = computeDamage(state, defender, returnFireHp(state, defender, defender.hp, left), moved, attacker.hp, 9);
  }
  return { minDamage, maxDamage, counterMax, canCounter: counterOk };
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

/** Whether a unit still waits for an order this turn. Those on guard, on the march, at work on a line and taking a place need none. */
export const awaitsOrders = (state: GameState, u: Unit): boolean => !state.result && u.side === state.active && !u.acted && !u.guard && !u.march && !u.line && !keepsTaking(state, u);

export function activeUnits(state: GameState): Unit[] {
  return state.units.filter((u) => u.side === state.active && !u.acted);
}

export function moveUnit(state: GameState, unit: Unit, x: number, y: number): void {
  if (unit.x === x && unit.y === y) return;
  unit.x = x;
  unit.y = y;
  unit.moved = true;
  resetAbandonedCaptures(state);
}

/** The chance of a torpedo going off under this unit if it stops at a tile. */
export const mineRisk = (state: GameState, unit: { side: Side; type: string }, at: Point): number =>
  terrainAt(state, at.x, at.y) === 'mines' && isBoat(unit) && state.scenario.torpedoes !== unit.side ? MINE_CHANCE : 0;

/** A ship has stopped among the torpedoes: one may go off under it. Null if none does. A replay of history knows (`fate`). */
export function strikeMine(state: GameState, unit: Unit, fate?: boolean): MineHit | null {
  const risk = mineRisk(state, unit, unit);
  if (!risk || !(fate ?? rand(state) < risk)) return null;
  const damage = fate ? unit.hp : Math.min(unit.hp, MINE_DAMAGE);
  unit.hp -= damage;
  const sunk = unit.hp <= 0;
  recordLoss(state, unit.side, unit.type, damage, sunk);
  state.log.push(sunk ? `${unit.name} strikes a torpedo and sinks!` : `${unit.name} strikes a torpedo!`);
  if (sunk) state.units = state.units.filter((u) => u !== unit);
  checkVictory(state);
  return { damage, sunk };
}

/** Bullets cut down the corn where somebody was hit. Returns where it fell. */
function trample(state: GameState, hits: Point[]): Point[] {
  const cut = hits.filter((p) => terrainAt(state, p.x, p.y) === 'corn');
  for (const { x, y } of cut) {
    setTerrain(state, { x, y }, 'stubble');
    (state.works ??= []).push({ x, y, terrain: 'stubble', was: 'corn' });
  }
  if (cut.length) state.log.push('The corn is cut down as if with a knife.');
  return cut;
}

export function attack(state: GameState, attacker: Unit, defender: Unit, outright = false): AttackResult {
  const luck = Math.floor(rand(state) * 10);
  const before = defender.hp;
  const at = { x: defender.x, y: defender.y };
  if (usesPowder(state, attacker)) state.shotsFired = (state.shotsFired ?? 0) + 1;
  const damage = outright ? defender.hp : Math.min(defender.hp, computeDamage(state, attacker, attacker.hp, defender, defender.hp, luck));
  const stun = state.scenario.fireRules === 0 ? 0 : stunChance(attacker, defender, damage, inCannonade(state, attacker));
  defender.hp -= damage;
  state.dealt[attacker.id] = (state.dealt[attacker.id] ?? 0) + damage;
  recordLoss(state, defender.side, defender.type, damage, defender.hp <= 0);
  let counter = 0;
  if (defender.hp > 0 && canCounter(state, attacker, attacker, defender)) {
    const cluck = Math.floor(rand(state) * 10);
    counter = Math.min(attacker.hp, computeDamage(state, defender, returnFireHp(state, defender, before, defender.hp), attacker, attacker.hp, cluck));
    attacker.hp -= counter;
    defender.replied = true;
    state.dealt[defender.id] = (state.dealt[defender.id] ?? 0) + counter;
    recordLoss(state, attacker.side, attacker.type, counter, attacker.hp <= 0);
  }
  // after it has fired back at the guns themselves: the volleys count as fired together
  const stunned = stun > 0 && defender.hp > 0 && !defender.shaken && rand(state) < stun;
  if (stunned) defender.shaken = true;
  const result: AttackResult = {
    attackerId: attacker.id,
    defenderId: defender.id,
    damage,
    counter,
    defenderDestroyed: defender.hp <= 0,
    attackerDestroyed: attacker.hp <= 0,
    ...(stunned ? { stunned } : {}),
  };
  state.log.push(
    `${attacker.name} attacks ${defender.name}: -${damage}${counter ? `, counter -${counter}` : ''}${stunned ? ', stunned' : ''}`,
  );
  attacker.acted = true;
  attacker.moved = true;
  attacker.fired = true;
  const cut = trample(state, [...(damage ? [at] : []), ...(counter ? [{ x: attacker.x, y: attacker.y }] : [])]);
  if (cut.length) result.cut = cut;
  result.lit = hotShot(state, attacker, at) ?? catchFire(state, attacker, at) ?? undefined;
  spendVolley(state, attacker); // the last one can start a fire too
  state.units = state.units.filter((u) => u.hp > 0);
  resetAbandonedCaptures(state);
  checkVictory(state);
  return result;
}

export function canCapture(state: GameState, unit: Unit): boolean {
  if (!UNIT_STATS[unit.type].canCapture || crabAlive(state)) return false;
  const obj = objectiveAt(state, unit.x, unit.y);
  return !!obj && obj.owner !== unit.side && obj.capturedBy === unit.side;
}

/** Whether a unit goes on taking the place it stands on by itself. */
export const keepsTaking = (state: GameState, u: Unit): boolean => !!u.taking && canCapture(state, u);

export function capture(state: GameState, unit: Unit, outright = false): { done: boolean; left: number } {
  const obj = objectiveAt(state, unit.x, unit.y);
  if (!obj || !canCapture(state, unit)) return { done: false, left: obj?.capturePoints ?? 0 };
  obj.capturePoints -= outright ? obj.capturePoints : displayHp(unit);
  unit.acted = true;
  unit.moved = true;
  let done = false;
  if (obj.capturePoints <= 0) {
    obj.capturePoints = 0;
    obj.owner = unit.side;
    done = true;
    state.log.push(`${unit.name} seizes ${obj.name}!`);
    if (holdsAll(state) === unit.side && !state.scenario.tutorial) state.log.push(`The ${unit.side === 'union' ? 'Confederates have' : 'Union has'} one turn to win it back.`);
  } else {
    state.log.push(`${unit.name} is taking ${obj.name} (${obj.capturePoints} left)`);
  }
  checkVictory(state);
  return { done, left: obj.capturePoints };
}

export function wait(_state: GameState, unit: Unit): void {
  unit.acted = true;
  unit.moved = true;
}

/** Points an objective gets back each turn with nobody on it, under the rule Contested ground. */
export const DRIFT = 2;

/** Contested ground: at the end of its owner's turn, an objective wins back some of what the enemy has taken of it. */
function winBack(state: GameState): void {
  if (!hasRule(state, 'contested') || crabAlive(state)) return;
  for (const o of state.objectives) {
    if (o.owner !== state.active || o.owner === o.capturedBy || o.capturePoints >= CAPTURE_POINTS) continue;
    const u = unitAt(state, o.x, o.y);
    if (u && u.side !== o.owner) continue;
    const by = u && fights(u) ? Math.max(DRIFT, displayHp(u)) : DRIFT;
    o.capturePoints = Math.min(CAPTURE_POINTS, o.capturePoints + by);
    const now = o.capturePoints === CAPTURE_POINTS ? 'safe again' : `${o.capturePoints} of ${CAPTURE_POINTS}`;
    state.log.push(u ? `${o.name} won back by ${u.name} (${now})` : `${o.name} recovers (${now})`);
  }
}

/** Whether this place has been taken by the side that wants it. */
export const hasFallen = (state: GameState, o: Objective): boolean => o.owner === o.capturedBy && o.owner !== state.scenario.objectives.find((q) => q.id === o.id)?.owner;

/** The side that holds every place it needs, and wins unless the other wins one back by the end of its next turn. */
export function holdsAll(state: GameState): Side | null {
  for (const side of ['union', 'confederate'] as Side[]) {
    const wanted = state.objectives.filter((o) => o.capturedBy === side);
    const held = wanted.filter((o) => hasFallen(state, o)).length;
    if (held && (held === wanted.length || !state.scenario.needsAll?.includes(side))) return side;
  }
  return null;
}

/** The end of the battle by a place that has fallen, if a side holds all it needs. */
function placeFell(state: GameState): void {
  const winner = holdsAll(state);
  if (!winner) return;
  const names = state.objectives.filter((o) => o.capturedBy === winner && hasFallen(state, o)).map((o) => o.name);
  state.result = { winner, reason: 'objective', detail: `${names.join(' and ')} ${names.length > 1 ? 'have' : 'has'} fallen.` };
}

/**
 * As the active side's turn ends: a place it has lost is its own again if a unit of its that can fight stands there. If the
 * other side still holds all it needs after that, the counterattack has failed and the battle is over.
 */
function counterattack(state: GameState): void {
  if (crabAlive(state)) return;
  for (const o of state.objectives) {
    if (o.capturedBy === state.active || !hasFallen(state, o)) continue;
    const u = unitAt(state, o.x, o.y);
    if (!u || u.side !== state.active || !fights(u)) continue;
    o.owner = state.active;
    o.capturePoints = hasRule(state, 'contested') ? Math.min(CAPTURE_POINTS, displayHp(u)) : CAPTURE_POINTS;
    state.log.push(`${u.name} wins back ${o.name}!`);
  }
  if (holdsAll(state) === otherSide(state.active)) placeFell(state);
}

function resetAbandonedCaptures(state: GameState): void {
  if (hasRule(state, 'contested')) return; // it has to be won back
  for (const o of state.objectives) {
    if (o.owner === o.capturedBy) continue;
    const u = unitAt(state, o.x, o.y);
    if (!u || u.side !== o.capturedBy) o.capturePoints = CAPTURE_POINTS;
  }
}

/** Nearest free, passable tile to (x,y) for an arriving unit. */
function freeTileNear(state: GameState, x: number, y: number, type: Unit['type']): Point | null {
  for (let r = 0; r < state.scenario.width + state.scenario.height; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) !== r) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (!inBounds(state, nx, ny)) continue;
        if (!isFinite(TERRAIN[terrainAt(state, nx, ny)].cost[type])) continue;
        if (unitAt(state, nx, ny) || crabOn(state, nx, ny) || ablazeAt(state, { x: nx, y: ny })) continue;
        return { x: nx, y: ny };
      }
    }
  }
  return null;
}

/** Who wins if the battle lasts to its last turn, as it stands, and how many turns are left, this one included. Null for a battle without a last turn, and for a lesson. */
export function holdOut(state: GameState): { winner: Side; left: number; of: number } | null {
  const sc = state.scenario;
  if (sc.tutorial || sc.annihilation || !Number.isFinite(sc.turnLimit)) return null;
  // the turns that the giant crab took do not count
  const left = sc.turnLimit + (state.crabTurns ?? 0) - state.turn + 1;
  return { winner: (sc.contest && contestHolder(state)) || sc.turnLimitWinner, left: Math.max(0, Math.min(sc.turnLimit, left)), of: sc.turnLimit };
}

export interface TurnStartInfo {
  arrived: Unit[];
  events: ScenarioEvent[];
  /** Units of the side whose turn ended that a fire hurt. */
  scorched?: Scorched[];
  /** Tiles that a fire has spread to. */
  spread?: Point[];
  /** What is said of the weather, if it has changed, or of a river that has fallen. */
  weather?: string;
}

/** The river is low enough to wade in places. What engineers have bridged stays as it is. */
function riverFalls(state: GameState, falls: NonNullable<Scenario['falls']>) {
  for (const p of falls.tiles) {
    const was = terrainAt(state, p.x, p.y);
    if (was !== 'water' && was !== 'river') continue;
    setTerrain(state, p, falls.to);
    (state.works ??= []).push({ x: p.x, y: p.y, terrain: falls.to, was });
  }
  state.log.push(falls.text);
}

/** End the active side's turn and start the next one. */
export function endTurn(state: GameState): TurnStartInfo {
  if (state.result) return { arrived: [], events: [] };
  const sc = state.scenario;
  blazeSpreads(state);
  const scorched = scorch(state);
  if (blazing(state).length || scorched.some((s) => s.destroyed)) {
    checkVictory(state);
    if (state.result) return { arrived: [], events: [], scorched };
  }
  winBack(state);
  counterattack(state);
  if (state.result) return { arrived: [], events: [], scorched };
  const next = otherSide(state.active);
  let weather: string | undefined;
  if (next === sc.firstSide) {
    // the turns the giant crab held the battle up do not count
    if (crabAlive(state)) state.crabTurns = (state.crabTurns ?? 0) + 1;
    else if (state.turn >= sc.turnLimit + (state.crabTurns ?? 0)) {
      placeFell(state); // night leaves no time for a counterattack
      state.result ??= {
        winner: sc.turnLimitWinner,
        reason: 'turnLimit',
        detail: sc.exit && !sc.nightfall ? `${sc.clock ? 'Time ran out' : 'Night fell'} before ${sc.exit.what.replace(/^The /, 'the ')} could get away.` : sc.nightfall ?? (sc.protect ? (sc.protect.wagons ? 'The wagons got through.' : 'The civilians are safe.') : `The day ends with the field in ${sc.turnLimitWinner === 'union' ? 'Union' : 'Confederate'} hands.`),
        ...(sc.contest ? atNightfall(state) : {}),
      };
      return { arrived: [], events: [] };
    }
    state.turn += 1;
    weather = turnWeather(state);
    if (sc.falls?.turn === state.turn) {
      riverFalls(state, sc.falls);
      weather = sc.falls.text;
    }
  }
  state.active = next;
  for (const u of state.units) {
    delete u.replied;
    delete u.shaken;
    if (u.side === next) {
      // the stunned sit this turn out
      u.moved = !!u.stunned;
      u.acted = !!u.stunned;
      resupply(state, u);
      delete u.fired;
    } else delete u.stunned;
  }
  const arrived: Unit[] = [];
  if (state.ferried === undefined && sc.reinforcements.some((r) => r.ferry && r.side === next && ferryReady(state, r))) state.ferried = state.turn;
  for (const r of sc.reinforcements) {
    if (dueTurn(state, r) !== state.turn || r.side !== next) continue;
    for (const spec of r.units) {
      if (getUnit(state, spec.id)) continue;
      const spot = freeTileNear(state, spec.x, spec.y, spec.type);
      if (!spot) continue;
      const u = makeUnit({ ...spec, x: spot.x, y: spot.y });
      state.units.push(u);
      if (inLine(u, sc)) state.fielded[u.side] += u.hp;
      arrived.push(u);
    }
  }
  blazeTurn(state);
  const spread = burnDown(state);
  checkVictory(state);
  const events = state.result ? [] : fireEvents(state, 'turnStart');
  return { arrived, events, scorched, spread, ...(weather ? { weather } : {}) };
}

// ---------------------------------------------------------------------------
// Victory and scripted events
// ---------------------------------------------------------------------------

/** Kinds of unit that cannot fight and do not count toward an army's strength. */
const NONCOMBATANTS = ['civilian', 'wagon', 'ambulance', 'ordnance'];

/** Civilians and supply wagons: what some battles are about keeping safe, or getting away. */
export const inCare = (u: { type: string }): boolean => u.type === 'civilian' || u.type === 'wagon';

/** Soldiers with rifles, as against civilians, wagons and ambulances. */
export const fights = (u: { type: string }): boolean => !NONCOMBATANTS.includes(u.type);

/**
 * Units that count toward an army's strength, and so toward whether it breaks: its fighting men, but not engineers
 * or signal corps, who are too few to hold a line, and whose safety behind it should not keep an army from breaking.
 * Boats only count in a battle of ships.
 */
export const inLine = (u: { type: string }, sc: { naval?: boolean }): boolean =>
  fights(u) && !['engineer', 'signal'].includes(u.type) && (!!sc.naval || !isBoat(u));

export const isBoat = (u: { type: string }): boolean => u.type === 'ironclad' || u.type === 'gunboat';

export function strength(state: GameState, side: Side): number {
  return state.units.filter((u) => u.side === side && inLine(u, state.scenario)).reduce((s, u) => s + u.hp, 0);
}

/** What a side has left, those who got away included, and what that is a share of. */
export function armyLeft(state: GameState, side: Side): { left: number; of: number } {
  const away = state.away?.[side] ?? 0;
  return { left: strength(state, side) + away, of: state.fielded[side] + away };
}

/** The share of its army that a side has left, 0-1. A unit getting away does not change it. */
export function shareLeft(state: GameState, side: Side): number {
  const { left, of } = armyLeft(state, side);
  return of ? left / of : 0;
}

/** That share in percent, as it is shown everywhere: always rounded down, so that nobody reads 72% and misses the star for 72%, or 20% with an army that has broken. */
export const wholePercent = (share: number): number => Math.floor(share * 100 + 1e-6);

/** Whose the contested place is: whoever stands on it, or failing that has more strength within 2 tiles of it. */
export function contestHolder(state: GameState): Side | null {
  const c = state.scenario.contest;
  if (!c) return null;
  const on = unitAt(state, c.x, c.y);
  if (on && fights(on)) return on.side;
  const near = (s: Side) => state.units.filter((u) => u.side === s && fights(u) && manhattan(u, c) <= 2).reduce((n, u) => n + u.hp, 0);
  const u = near('union');
  const k = near('confederate');
  return u > k ? 'union' : k > u ? 'confederate' : null;
}

/** The result at nightfall in a battle for a contested place. */
function atNightfall(state: GameState): { winner: Side; detail: string } {
  const c = state.scenario.contest!;
  const holder = contestHolder(state);
  const winner = holder ?? state.scenario.turnLimitWinner;
  const when = state.scenario.clock ? 'the end' : 'nightfall';
  return { winner, detail: holder ? `${c.name} is in ${holder === 'union' ? 'Union' : 'Confederate'} hands at ${when}.` : `Neither side holds ${c.name.replace(/^The /, 'the ')} at ${when}.` };
}

/** Whether the ferry is at its landing, and not on the way over or back. */
export const raftIn = (state: GameState): boolean => {
  const { raft } = state.scenario;
  const last = state.raftTrip;
  return !!raft && (!last || state.turn >= last.turn + raft.every || (state.turn === last.turn && last.took < raft.carries));
};
/** What is still to be bridged before anybody can get on the ferry: nothing once its own tile is, whichever way that was reached. */
export const landingLeft = (state: GameState): Point[] => {
  const wet = (p: Point) => !isFinite(TERRAIN[terrainAt(state, p.x, p.y)].cost.infantry);
  const { raft } = state.scenario;
  return raft && wet(raft.at) ? raft.landing.filter(wet) : [];
};
/** The water still to be bridged, for the ferry and at the place meant for a bridge: outlined on the map. */
export const toBridge = (state: GameState): Point[] => [...landingLeft(state), ...(state.scenario.bridgeSite ?? []).filter((p) => !isFinite(TERRAIN[terrainAt(state, p.x, p.y)].cost.infantry))];
const onRaft = (state: GameState, u: Unit): boolean => {
  const at = state.scenario.raft?.at;
  return !!at && u.x === at.x && u.y === at.y && raftIn(state) && u.type !== 'engineer';
};

/** Whether a unit standing where it is leaves the map now. */
export function leavesMap(state: GameState, u: Unit): boolean {
  const e = state.scenario.exit;
  if (e && u.side === e.side && u.type !== 'ordnance' && onRaft(state, u)) return true;
  return !!e && u.side === e.side && u.x === e.x && (!e.rows || (u.y >= e.rows[0] && u.y <= e.rows[1])) && (!e.civilians || inCare(u)) && u.type !== 'ordnance';
}

/** Whether a unit counts toward getting away, wherever it stands. */
export const mayLeave = (state: GameState, u: Unit): boolean => {
  const e = state.scenario.exit;
  return !!e && u.side === e.side && (!e.civilians || inCare(u)) && (!e.units || e.units.includes(u.id)) && u.type !== 'ordnance' && !state.scenario.aground?.includes(u.id);
};

/** Whether the objective is about this unit: it has to get away, or be kept safe. It gets a star on the map. */
export const isKeyUnit = (state: GameState, u: Unit): boolean => {
  const { annihilation, flagship, protect } = state.scenario;
  return mayLeave(state, u) || (!annihilation && flagship?.unit === u.id) || (protect?.side === u.side && inCare(u));
};

/** How many have got away of those that count. */
export const awayCount = (state: GameState): number => {
  const only = state.scenario.exit?.units;
  return only ? state.escaped.filter((id) => only.includes(id)).length : state.escaped.length;
};

/** Takes a unit off the map by the way off, counting it as got away. */
export function escape(state: GameState, u: Unit): void {
  if (onRaft(state, u)) state.raftTrip = { turn: state.turn, took: state.raftTrip?.turn === state.turn ? state.raftTrip.took + 1 : 1 };
  state.units = state.units.filter((v) => v !== u);
  state.escaped.push(u.id);
  // no longer on the field, but not lost to the army either
  if (inLine(u, state.scenario)) {
    state.fielded[u.side] = Math.max(0, state.fielded[u.side] - u.hp);
    if (!state.scenario.oldAway) state.away = { ...state.away, [u.side]: (state.away?.[u.side] ?? 0) + u.hp };
  }
  state.log.push(state.scenario.exit?.did ? `${u.name} ${state.scenario.exit.did}.` : `${u.name} gets away.`);
  checkVictory(state);
}

/** How many of a side's civilians or wagons have been scattered or taken. */
export function scattered(state: GameState, side: Side): number {
  const sc = state.scenario;
  const all = [...sc.units, ...sc.reinforcements.filter((r) => dueTurn(state, r) <= state.turn).flatMap((r) => r.units)].filter((u) => u.side === side && inCare(u));
  return all.filter((u) => !state.units.some((v) => v.id === u.id) && !state.escaped.includes(u.id)).length;
}

/** Whether a boat is where these men need it, to cover their crossing. */
const ferryReady = (state: GameState, r: Reinforcement): boolean => {
  const [x0, y0, x1, y1] = r.ferry!.area;
  return state.units.some((u) => u.side === r.side && isBoat(u) && u.x >= x0 && u.x <= x1 && u.y >= y0 && u.y <= y1);
};

/** The turn reinforcements arrive on: never (Infinity), as things stand, for men still waiting for a boat. */
export const dueTurn = (state: GameState, r: Reinforcement): number =>
  !r.ferry ? r.turn : state.ferried === undefined ? Infinity : Math.max(r.turn, state.ferried + r.ferry.wait);

export function pendingReinforcements(state: GameState, side: Side): boolean {
  const sideStartedThisTurn = side === state.scenario.firstSide || state.active === side;
  return state.scenario.reinforcements.some(
    (r) => r.side === side && (dueTurn(state, r) > state.turn || (dueTurn(state, r) === state.turn && !sideStartedThisTurn)),
  );
}

/** Men on their way to a stretch of the map's edge. */
export interface Arrival {
  side: Side;
  edge: Edge;
  /** Middle of the stretch: a column for north and south, a row for east and west. */
  along: number;
  /** Turns until they arrive; 0 is later in this same turn. */
  turns: number;
  units: UnitSpec[];
}

/** How many turns ahead reinforcements are announced. */
const ARRIVAL_NOTICE = 5;

/** Which edge of the map a coming unit is nearest to, or the one its scenario says it comes from. */
export function reinforcementEdge(sc: Scenario, r: Reinforcement, u: UnitSpec): Edge {
  if (r.from) return r.from;
  const d: [Edge, number][] = [['west', u.x], ['east', sc.width - 1 - u.x], ['north', u.y], ['south', sc.height - 1 - u.y]];
  return d.reduce((a, b) => (b[1] < a[1] ? b : a))[0];
}

/** The next reinforcements at each place, soonest first. Later ones near the same spot wait until those are in. */
export function comingArrivals(state: GameState): Arrival[] {
  const sc = state.scenario;
  const out: Arrival[] = [];
  for (const r of [...sc.reinforcements].sort((a, b) => a.turn - b.turn || (a.ferry?.wait ?? 0) - (b.ferry?.wait ?? 0))) {
    const turns = dueTurn(state, r) - state.turn;
    const here = turns < 0 || (turns === 0 && (r.side === sc.firstSide || r.side === state.active));
    if (here || turns > ARRIVAL_NOTICE) continue;
    for (const edge of ['north', 'south', 'east', 'west'] as Edge[]) {
      const at = (u: UnitSpec) => (edge === 'north' || edge === 'south' ? u.x : u.y);
      const units = r.units.filter((u) => reinforcementEdge(sc, r, u) === edge).sort((a, b) => at(a) - at(b));
      const groups: UnitSpec[][] = [];
      for (const u of units) {
        const last = groups.at(-1);
        if (last && at(u) - at(last.at(-1)!) <= 3) last.push(u);
        else groups.push([u]);
      }
      for (const g of groups) {
        const along = Math.round(g.reduce((n, u) => n + at(u), 0) / g.length);
        const known = out.some((a) => a.side === r.side && a.edge === edge && a.turns < turns && Math.abs(a.along - along) <= 3);
        if (!known) out.push({ side: r.side, edge, along, turns, units: g });
      }
    }
  }
  return out;
}

/** Coming units on the tiles where they would appear if they arrived right now. */
export function previewArrival(state: GameState, specs: UnitSpec[]): Unit[] {
  const ghosts: Unit[] = [];
  for (const spec of specs) {
    const spot = freeTileNear({ ...state, units: [...state.units, ...ghosts] }, spec.x, spec.y, spec.type);
    if (spot) ghosts.push(makeUnit({ ...spec, ...spot }));
  }
  return ghosts;
}

/** Whether a side can be routed yet; some armies cannot before all of their men are up. */
export function canRout(state: GameState, side: Side): boolean {
  return !(state.scenario.noRoutWhileWaiting?.includes(side) && pendingReinforcements(state, side));
}

export function checkVictory(state: GameState): void {
  if (state.result) return;
  const sc = state.scenario;
  if (sc.tutorial) return; // the lesson ends when its last step is done
  if (crabAlive(state)) return; // the war waits while the giant crab lives
  if (sc.exit) {
    const { side, need } = sc.exit;
    if (awayCount(state) >= need) {
      state.result = { winner: side, reason: 'objective', detail: `${sc.exit.what} ${sc.exit.did ?? 'got away'}.` };
      return;
    }
    // civilians, or a few named units: lost once too few are left to make it
    if ((sc.exit.civilians || sc.exit.units) && awayCount(state) + state.units.filter((u) => mayLeave(state, u)).length < need && !pendingReinforcements(state, side)) {
      state.result = { winner: otherSide(side), reason: 'objective', detail: `Too many of ${sc.exit.what.replace(/^The /, 'the ')} were ${sc.exit.units ? 'lost' : 'scattered'}.` };
      return;
    }
  }
  if (sc.protect && scattered(state, sc.protect.side) >= sc.protect.lose) {
    state.result = { winner: otherSide(sc.protect.side), reason: 'objective', detail: sc.protect.wagons ? 'The wagons have been taken.' : 'The civilians have been scattered.' };
    return;
  }
  if (sc.flagship && !sc.annihilation && !getUnit(state, sc.flagship.unit)) {
    state.result = { winner: otherSide(sc.flagship.side), reason: 'objective', detail: sc.flagship.lost };
    return;
  }
  if (sc.barracks && !sc.annihilation && blazing(state).length >= sc.barracks.lose) {
    state.result = { winner: otherSide(sc.barracks.side), reason: 'objective', detail: sc.barracks.lost };
    return;
  }
  for (const side of ['union', 'confederate'] as Side[]) {
    const left = strength(state, side);
    // wiped out: that is the end, whoever was still on the way, but not for a side that has yet to come at all
    if (left <= 0 && (state.fielded[side] > 0 || !pendingReinforcements(state, side))) {
      state.result = {
        winner: otherSide(side),
        reason: 'annihilation',
        detail: `The ${side === 'union' ? 'Union' : 'Confederate'} army has been destroyed.`,
      };
      return;
    }
    const army = armyLeft(state, side);
    if (canRout(state, side) && army.left < sc.routThreshold[side] * army.of) {
      state.result = {
        winner: otherSide(side),
        reason: 'rout',
        detail: sc.broken?.[side] ?? `The ${side === 'union' ? 'Union' : 'Confederate'} army breaks and flees the field.`,
      };
      return;
    }
  }
}

/** What is said at the end of a battle that `winner` has won. */
export function endingOf(state: GameState, winner: Side): DialogLine[] {
  const words = state.scenario.outro[winner];
  return typeof words === 'function' ? words(state) : words;
}

/** Fire every not-yet-fired event for this trigger whose condition holds. */
export function fireEvents(state: GameState, trigger: GameEventTrigger, ctx?: ActionContext): ScenarioEvent[] {
  const fired: ScenarioEvent[] = [];
  for (const ev of state.scenario.events) {
    if (ev.trigger !== trigger || state.firedEvents.has(ev.id)) continue;
    let ok = false;
    try {
      ok = ev.when(state, ctx);
    } catch {
      ok = false;
    }
    if (ok) {
      state.firedEvents.add(ev.id);
      fired.push(ev);
    }
  }
  return fired;
}
