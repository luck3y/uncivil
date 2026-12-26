// A simple, readable computer opponent.
// For each unit it scores every reachable tile (and every attack possible from
// it) and takes the best. Standing orders from the scenario (attack / hold /
// defend) shape where units want to be.

import { standsFirm } from './bonus';
import { crabTarget, performAction, type UnitAction } from './actions';
import { crabAlive, crabDamage, crabDistance, crabsInReach, crabTiles, liveCrabs, nearestCrab } from './crab';
import { CAPTURE_POINTS, TERRAIN, UNIT_STATS } from './data';
import {
  hasFallen,
  attackRange,
  canFireAt,
  gainsHeight,
  isMortar,
  against,
  canFireFrom,
  displayHp,
  fights,
  dugIn,
  hasRule,
  canCapture,
  forecast,
  isHigh,
  key,
  manhattan,
  mineRisk,
  neighbors,
  objectiveAt,
  reachableTiles,
  SIGNAL_REACH,
  armyLeft,
  targetsFrom,
  terrainAt,
  toBridge,
  isBoat,
  blindFire,
  pendingReinforcements,
  mayLeave,
} from './rules';
import { besideOrdnance, volleysLeft, VOLLEYS } from './ammo';
import { planOf, scout, tellsPlans } from './plans';
import type { AIOrder, GameState, Point, Side, Terrain, Unit, UnitPlan, UnitType } from './types';
import { attackWorth, chasing, decides, exposure, isSharp, MATE, outlook, relief, strikes, together, whim } from './targets';
import { ablazeAt } from './wildfire';
import { aidFor, aidLeft, mineReady, workTiles } from './works';

// --- distance fields --------------------------------------------------------

const fieldCache = new WeakMap<object, Map<string, Map<string, number>>>();

/** Movement-cost distance from every tile to the nearest goal, ignoring units. */
export function distanceField(state: GameState, type: UnitType, goals: Point[]): Map<string, number> {
  let perMap = fieldCache.get(state.terrain);
  if (!perMap) {
    perMap = new Map();
    fieldCache.set(state.terrain, perMap);
  }
  const cacheKey = type + '|' + goals.map((g) => key(g.x, g.y)).sort().join(';');
  const cached = perMap.get(cacheKey);
  if (cached) return cached;

  const dist = new Map<string, number>();
  const frontier: { x: number; y: number; d: number }[] = [];
  for (const g of goals) {
    dist.set(key(g.x, g.y), 0);
    frontier.push({ ...g, d: 0 });
  }
  while (frontier.length) {
    frontier.sort((a, b) => a.d - b.d);
    const cur = frontier.shift()!;
    for (const n of neighbors(state, cur.x, cur.y)) {
      // cost of stepping *from* n onto cur, approximated by cur's own cost
      const c = TERRAIN[terrainAt(state, n.x, n.y)].cost[type] + against(state, type, n, cur);
      if (!isFinite(c)) continue;
      const nd = cur.d + c;
      const k = key(n.x, n.y);
      if ((dist.get(k) ?? Infinity) <= nd) continue;
      dist.set(k, nd);
      frontier.push({ x: n.x, y: n.y, d: nd });
    }
  }
  perMap.set(cacheKey, dist);
  return dist;
}

/** What each star of cover given up is worth to a unit holding a post. */
export let COVER_KEPT = 2.5;
export const setCoverKept = (v: number) => { COVER_KEPT = v; };
/** How far a unit holding a post will go to help defend one of its side's objectives. */
export let RALLY_RANGE = 5;
export const setRallyRange = (v: number) => { RALLY_RANGE = v; };
/** How close the enemy must come to an objective before its reserves move: 0 is standing on it. */
export let RESERVE_ALARM = 0;
export const setReserveAlarm = (v: number) => { RESERVE_ALARM = v; };

/** Units holding posts give them up when their side is about to lose. Off for testing the old behaviour. */
export let LAST_STAND = true;
export const setLastStand = (v: boolean) => { LAST_STAND = v; };
/** How far above its breaking point an army is "close to breaking", as a share of the strength it fielded. */
export const LAST_STAND_MARGIN = 0.1;
export let LAST_STAND_ROUT = true;
export const setLastStandRout = (v: boolean) => { LAST_STAND_ROUT = v; };

// --- orders -----------------------------------------------------------------

/**
 * A side about to lose: an enemy unit is part way through taking one of its objectives, or its army is close to
 * breaking. Returns the objective to save, true for an army near its breaking point, or null.
 */
function aboutToLose(state: GameState, side: Side): { x: number; y: number } | true | null {
  const taking = state.objectives.find(
    (q) => q.capturedBy !== side && (hasFallen(state, q) || (q.capturePoints < CAPTURE_POINTS && state.units.some((e) => e.side !== side && e.x === q.x && e.y === q.y))),
  );
  if (taking) return taking;
  const line = state.scenario.routThreshold[side];
  const { left, of } = armyLeft(state, side);
  if (LAST_STAND_ROUT && line > 0 && left < (line + LAST_STAND_MARGIN) * of) return true;
  return null;
}

function effectiveOrder(state: GameState, u: Unit): AIOrder {
  const o = u.order;
  const last = state.scenario.annihilation;
  if (last && state.turn > last.ordersEnd) return { kind: 'attack' };
  if (o.kind === 'attack' && o.halt && state.turn >= o.halt.from && (o.halt.until === undefined || state.turn < o.halt.until)) {
    if (!u.haltedAt) u.haltedAt = { x: u.x, y: u.y };
    return { kind: 'defend', x: u.haltedAt.x, y: u.haltedAt.y, radius: 1 };
  }
  if (o.kind === 'hold' || o.kind === 'defend') {
    // holding a post is for a battle still in the balance: about to lose, everyone joins in
    const losing = LAST_STAND ? aboutToLose(state, u.side) : null;
    if (losing === true) return { kind: 'attack' };
    if (losing) return { kind: 'defend', x: losing.x, y: losing.y, radius: 1 };
    if (o.reserveFor) {
      const obj = state.objectives.find((q) => q.id === o.reserveFor);
      if (obj && obj.owner === u.side && state.units.some((e) => e.side !== u.side && manhattan(e, obj) <= (o.alarm ?? RESERVE_ALARM))) {
        return { kind: 'defend', x: obj.x, y: obj.y, radius: 1 };
      }
    }
    const then = o.kind === 'defend' ? o.then : undefined;
    // nobody leaves the line for a way out that is not there yet
    if (o.untilTurn !== undefined && state.turn >= o.untilTurn && !(then?.kind === 'exit' && !wayOut(state, u) && !nextOver(state, u))) return then ?? { kind: 'attack' };
    if (o.hunt) {
      const prey = state.units.filter((e) => o.hunt!.includes(e.id));
      if (prey.length) {
        const near = prey.reduce((a, b) => (manhattan(u, b) < manhattan(u, a) ? b : a));
        return { kind: 'defend', x: near.x, y: near.y, radius: 1 };
      }
    }
    if (o.untilGone && !state.units.some((x) => o.untilGone!.includes(x.id))) return { kind: 'attack' };
  }
  return o;
}

const waysOut = new WeakMap<GameState['terrain'], Map<string, number>>();
/** Whether men on foot can walk from here to the way off the map, as the ground is now. */
function wayOut(state: GameState, from: Point): boolean {
  let field = waysOut.get(state.terrain);
  if (!field) waysOut.set(state.terrain, (field = distanceField(state, 'infantry', goalsFor(state, state.units[0], { kind: 'exit' }))));
  return field.has(key(from.x, from.y));
}

/** Whether this unit is one of those that should be at the ferry now, two loads of it: of those that count and may go, the nearest. */
function nextOver(state: GameState, u: Unit): boolean {
  const { raft, exit } = state.scenario;
  if (!raft || !isFinite(TERRAIN[terrainAt(state, raft.at.x, raft.at.y)].cost.infantry) || !mayLeave(state, u) || u.type === 'engineer') return false;
  const due = (v: Unit) => v.order.kind === 'exit' || (v.order.kind === 'defend' && v.order.then?.kind === 'exit' && state.turn >= (v.order.untilTurn ?? Infinity));
  const queue = state.units.filter((v) => v.side === exit!.side && v.type !== 'engineer' && mayLeave(state, v) && due(v)).sort((a, b) => manhattan(a, raft.at) - manhattan(b, raft.at));
  return queue.indexOf(u) >= 0 && queue.indexOf(u) < raft.carries * 2;
}

/** What the crew nearest to the ferry does: builds its landing out from the bank, and then keeps out of the way. */
function planLanding(state: GameState, u: Unit): { action?: UnitAction; goto?: Point } | null {
  const { raft, exit } = state.scenario;
  if (!raft || u.side !== exit?.side || wayOut(state, u)) return null;
  const crews = state.units.filter((v) => v.side === u.side && v.type === 'engineer').sort((a, b) => manhattan(a.home, raft.at) - manhattan(b.home, raft.at));
  if (crews[0] !== u) return null;
  const dry = (p: Point) => isFinite(TERRAIN[terrainAt(state, p.x, p.y)].cost.engineer);
  if (dry(raft.at)) {
    // off the landing and the way onto it
    let aside = u.home;
    for (let y = 0; y < state.scenario.height; y++)
      for (let x = 0; x < state.scenario.width; x++) {
        const p = { x, y };
        if (dry(p) && raft.landing.every((q) => manhattan(p, q) >= 2) && (aside === u.home || manhattan(p, u.home) < manhattan(aside, u.home))) aside = p;
      }
    return { goto: aside };
  }
  // the tile nearest to the ferry that can be stood on, best straight in from it, and the next one out from there
  const far = (p: Point) => manhattan(p, raft.at) + (p.x === raft.at.x || p.y === raft.at.y ? 0 : 3);
  const reach = reachableTiles(state, u);
  const spots = [...reach.keys()].map((k) => k.split(',').map(Number)).map(([x, y]) => ({ x, y })).concat({ x: u.x, y: u.y }).sort((a, b) => far(a) - far(b));
  for (const at of spots.slice(0, 3)) {
    const next = workTiles(state, u, at, 'bridge').filter((p) => manhattan(p, raft.at) < manhattan(at, raft.at))[0];
    if (next) return { action: { unitId: u.id, to: at, then: 'work', work: 'bridge', at: next } };
  }
  return { goto: spots[0] };
}

function enemiesOf(state: GameState, side: Side): Unit[] {
  return state.units.filter((u) => u.side !== side);
}

/** Where this unit is trying to get to. */
function goalsFor(state: GameState, u: Unit, order: AIOrder): Point[] {
  if (order.kind === 'hold') return [u.home];
  if (order.kind === 'defend') return [{ x: order.x, y: order.y }];
  const exit = state.scenario.exit;
  if (order.kind === 'exit' && exit) {
    if (u !== state.units[0] && !wayOut(state, u) && nextOver(state, u)) return [state.scenario.raft!.at];
    const [from, to] = exit.rows ?? [0, state.scenario.height - 1];
    return Array.from({ length: to - from + 1 }, (_, i) => ({ x: exit.x, y: from + i }));
  }
  // Attack: go for capturable objectives if this side can win by capture,
  // otherwise toward the enemy army.
  const objs = state.objectives.filter((o) => o.capturedBy === u.side && o.owner !== u.side);
  if (objs.length && UNIT_STATS[u.type].canCapture) return objs.map((o) => ({ x: o.x, y: o.y }));
  const enemies = enemiesOf(state, u.side);
  if (u.type === 'cavalry' && hasRule(state, 'dismount')) {
    // riders make for one that nobody is guarding, to get down there
    const open = objs.filter((o) => !state.units.some((v) => (v.side === u.side ? v !== u && UNIT_STATS[v.type].canCapture : fights(v)) && manhattan(v, o) <= 2));
    if (open.length) return open.map((o) => ({ x: o.x, y: o.y }));
  }
  // a ship makes for the one ship whose loss would win the battle
  const prize = !state.scenario.annihilation && isBoat(u) && enemies.find((e) => e.id === state.scenario.flagship?.unit);
  if (prize) return [{ x: prize.x, y: prize.y }];
  if (objs.length && enemies.length) {
    // Non-infantry attackers escort: head for enemies near the objective.
    const near = [...enemies].sort((a, b) => manhattan(a, objs[0]) - manhattan(b, objs[0])).slice(0, 4);
    return near.map((e) => ({ x: e.x, y: e.y }));
  }
  if (enemies.length) return enemies.map((e) => ({ x: e.x, y: e.y }));
  return [u.home];
}

// --- scoring ----------------------------------------------------------------

function threatAt(state: GameState, u: Unit, p: Point): number {
  // Rough count of enemy strength that could hit this tile next turn.
  let t = 0;
  for (const e of enemiesOf(state, u.side)) {
    const s = UNIT_STATS[e.type];
    const d = manhattan(e, p);
    const reach = (s.indirect ? 0 : s.move) + (state.scenario.unarmed?.includes(e.id) ? 1 : s.maxRange) + (gainsHeight(e.type) && isHigh(terrainAt(state, e.x, e.y)) ? 1 : 0);
    if (d <= reach) t += e.hp / 100;
  }
  return t;
}

interface Candidate {
  action: UnitAction;
  score: number;
}

/** While giant crabs live, every unit goes for them, the weakest first: guns and sharpshooters from a distance, the rest close up. */
function planVsCrab(state: GameState, u: Unit): UnitAction {
  const stats = UNIT_STATS[u.type];
  const ring = liveCrabs(state).flatMap((c) => crabTiles(c).flatMap((t) => neighbors(state, t.x, t.y)).filter((p) => crabDistance(c, p) === 1));
  const field = distanceField(state, u.type, ring);
  const here = field.get(key(u.x, u.y)) ?? 99;
  const keepOff = stats.minRange > 1 || !fights(u);
  let best: { action: UnitAction; score: number } = { action: { unitId: u.id, to: { x: u.x, y: u.y }, then: 'wait' }, score: -Infinity };
  for (const node of reachableTiles(state, u).values()) {
    const tile = { x: node.x, y: node.y };
    const d = nearestCrab(state, tile);
    let pos = TERRAIN[terrainAt(state, tile.x, tile.y)].defense * 0.3 + (here - (field.get(key(tile.x, tile.y)) ?? 99)) * 1.5;
    if (keepOff && d <= 1) pos -= 8; // it strikes whatever stands next to it
    if (keepOff && d > 1) pos += 2 - Math.max(0, d - stats.maxRange) * 0.5;
    if (state.fires?.some((f) => f.x === tile.x && f.y === tile.y)) pos -= 12; // flames from its breath: stay out
    const probe = { ...u, x: tile.x, y: tile.y, moved: u.moved || tile.x !== u.x || tile.y !== u.y };
    const target = crabsInReach(state, probe, tile, attackRange(state, probe, tile), canFireFrom(probe, tile))[0];
    if (target) {
      const s = pos + 10 + crabDamage(u) / 8 - (d === 1 ? 1.5 : 0) + (1000 - target.hp) / 400; // finish off a hurt one
      if (s > best.score) best = { action: { unitId: u.id, to: tile, then: 'attack', targetId: crabTarget(target.id) }, score: s };
    }
    if (pos > best.score) best = { action: { unitId: u.id, to: tile, then: 'wait' }, score: pos };
  }
  return best.action;
}

// --- engineers ----------------------------------------------------------------

const DIRS: Point[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
const isWater = (t: Terrain) => t === 'river' || t === 'water';
/** How many tiles of movement a crossing must save the army before engineers bother bridging it. */
const BRIDGE_WORTH = 4;
/** How far away the way off the map counts as, where nobody can get to it yet. */
const CUT_OFF = 60;
/** The widest water engineers will start across, and the widest when their army has no other way out. */
const WIDEST = 4;
const WIDEST_CUT_OFF = 6;

/**
 * What a bridge from bank tile `b` out over the water in direction `d` saves the infantry on their way to the goal,
 * in tiles of movement, by the far bank it reaches; 0 if none. `cutOff`: how far it counts as where there is no way there at all.
 */
function crossingGain(state: GameState, inf: Map<string, number>, b: Point, d: Point, cutOff?: number): number {
  const from = inf.get(key(b.x, b.y)) ?? cutOff;
  if (from === undefined) return 0;
  for (let k = 1; k <= (cutOff ? WIDEST_CUT_OFF : WIDEST) + 1; k++) {
    const x = b.x + d.x * k;
    const y = b.y + d.y * k;
    if (x < 0 || y < 0 || x >= state.scenario.width || y >= state.scenario.height) return 0;
    const t = terrainAt(state, x, y);
    if (k === 1 && !isWater(t)) return 0;
    if (isWater(t)) continue;
    const far = inf.get(key(x, y));
    if (far === undefined || !isFinite(TERRAIN[t].cost.infantry)) return 0;
    return from - (far + k);
  }
  return 0;
}

/** Whether the side has fighting men near this bank who have yet to cross: no one needs a bridge to an empty shore. */
function wanted(state: GameState, inf: Map<string, number>, side: Side, b: Point): boolean {
  const here = inf.get(key(b.x, b.y)) ?? 99;
  return state.units.some((f) => f.side === side && f.type !== 'engineer' && fights(f) && manhattan(f, b) <= 6 && (inf.get(key(f.x, f.y)) ?? 99) >= here - 2);
}

/** Banks (or bridges part way over) worth bridging from, by what each saves. */
function crossings(state: GameState, inf: Map<string, number>, side: Side, cutOff?: number): { at: Point; gain: number }[] {
  const out: { at: Point; gain: number }[] = [];
  for (let y = 0; y < state.scenario.height; y++)
    for (let x = 0; x < state.scenario.width; x++) {
      if (!isFinite(TERRAIN[terrainAt(state, x, y)].cost.infantry) || !wanted(state, inf, side, { x, y })) continue;
      const gain = Math.max(...DIRS.map((d) => crossingGain(state, inf, { x, y }, d, cutOff)));
      if (gain >= BRIDGE_WORTH) out.push({ at: { x, y }, gain });
    }
  return out;
}

/** How near an enemy has to be for engineers to set logs before him: about two turns' march. */
const LOGS_WITHIN = 9;

/**
 * Where engineers should set logs: next to them, on ground that one of the enemy has to cross to get at a unit that is
 * holding its place, before as many of those as can be. Not behind others who would meet him first, as inside a fort,
 * nor where anyone of their own side near by is still to go forward, nor across a road that reinforcements will want,
 * nor with the enemy already upon it.
 */
function logsBefore(state: GameState, u: Unit, enemies: Unit[]): Point | null {
  const friends = state.units.filter((v) => v.side === u.side && v.id !== u.id && fights(v) && !isBoat(v));
  const holds = (v: Unit) => ['hold', 'defend'].includes(effectiveOrder(state, v).kind);
  let best: { p: Point; score: number } | null = null;
  for (const p of workTiles(state, u, { x: u.x, y: u.y }, 'spike')) {
    if (objectiveAt(state, p.x, p.y) || enemies.some((e) => manhattan(e, p) < 2)) continue;
    if (terrainAt(state, p.x, p.y) === 'road' && pendingReinforcements(state, u.side)) continue;
    const around = friends.filter((v) => manhattan(v, p) <= 3);
    if (!around.every(holds)) continue;
    for (const e of enemies) {
      const far = manhattan(e, p);
      if (far > LOGS_WITHIN || around.some((v) => manhattan(e, v) < far)) continue;
      // in front of the engineers themselves, the logs cover whoever stands in line with them; elsewhere only those behind
      const front = manhattan(e, u) > far;
      const behind = around.filter((v) => manhattan(v, p) <= 2 && (front || manhattan(e, v) > far)).length;
      const score = behind * 3 - far;
      if (behind && (!best || score > best.score)) best = { p, score };
    }
  }
  return best?.p ?? null;
}

/**
 * Engineers' work, if any is worth doing where they stand: a bridge on the way to the goal, a bridge burned before
 * an enemy who would use it, or earthworks and logs near the enemy for a unit holding its ground. Otherwise, perhaps a bank
 * to go and bridge from.
 */
function planEngineer(state: GameState, u: Unit, order: AIOrder): { action?: UnitAction; goto?: Point } {
  const here = { x: u.x, y: u.y };
  const work = (kind: 'bridge' | 'burn' | 'dig' | 'clear' | 'spike', at: Point): UnitAction => ({ unitId: u.id, to: here, then: 'work', work: kind, at });
  const enemies = enemiesOf(state, u.side).filter(fights);
  const near = enemies.reduce((m, e) => Math.min(m, manhattan(e, u)), 99);
  if (order.kind === 'attack' || (order.kind === 'exit' && !wayOut(state, here))) {
    // an army with no way out at all wants one more than anything
    const cutOff = order.kind === 'exit' ? CUT_OFF : undefined;
    // logs in the way of the army's horses and guns
    const logs = workTiles(state, u, here, 'clear')[0];
    if (logs) return { action: work('clear', logs) };
    const spots = workTiles(state, u, here, 'bridge');
    // a bridge that is meant to be built: each crew works on the one it started beside. With a way off the map to get to, the army's needs decide.
    if (!state.scenario.exit) {
      const left = toBridge(state).sort((a, b) => manhattan(a, u.home) - manhattan(b, u.home));
      const next = left.find((p) => spots.some((q) => q.x === p.x && q.y === p.y));
      if (next && next.y === left[0].y) return { action: work('bridge', next) };
      const from = left[0] && neighbors(state, left[0].x, left[0].y).filter((p) => isFinite(TERRAIN[terrainAt(state, p.x, p.y)].cost.engineer)).sort((a, b) => manhattan(a, u.home) - manhattan(b, u.home))[0];
      if (from) return { goto: from };
    }
    const inf = distanceField(state, 'infantry', goalsFor(state, { ...u, type: 'infantry' }, order));
    // the ferry's landing is not theirs to build on
    const clear = (p: Point) => !state.scenario.raft || state.scenario.exit?.side !== u.side || manhattan(p, state.scenario.raft.at) > 2;
    const best = spots
      .filter(clear)
      .map((p) => ({ p, gain: crossingGain(state, inf, here, { x: p.x - u.x, y: p.y - u.y }, cutOff) }))
      .sort((a, b) => b.gain - a.gain)[0];
    if (best && best.gain >= BRIDGE_WORTH && wanted(state, inf, u.side, here)) return { action: work('bridge', best.p) };
    const site = crossings(state, inf, u.side, cutOff)
      .filter((c) => clear(c.at) && !enemies.some((e) => manhattan(e, c.at) <= 1))
      .sort((a, b) => b.gain - manhattan(u, b.at) * 0.5 - (a.gain - manhattan(u, a.at) * 0.5))[0];
    // nothing to bridge: keep behind the army, not at its head
    return { goto: site ? site.at : u.home };
  }
  if (order.kind === 'hold' || order.kind === 'defend') {
    const anchor = order.kind === 'hold' ? u.home : { x: order.x, y: order.y };
    for (const b of workTiles(state, u, here, 'burn')) {
      const before = distanceField(state, 'infantry', [anchor]);
      const after = distanceField({ ...state, terrain: state.terrain.map((row, y) => (y === b.y ? row.map((t, x) => (x === b.x ? 'river' : t)) : row)) }, 'infantry', [anchor]);
      const longer = (v: Unit) => (after.get(key(v.x, v.y)) ?? 99) - (before.get(key(v.x, v.y)) ?? 99);
      // burned before an enemy close by who would need it, stranding none of the side's own men
      const stopsEnemy = enemies.some((e) => manhattan(e, b) <= 8 && longer(e) >= BRIDGE_WORTH);
      const strands = state.units.some((f) => f.side === u.side && fights(f) && longer(f) >= BRIDGE_WORTH);
      if (stopsEnemy && !strands) return { action: work('burn', b) };
    }
    if (near <= 7) {
      // dig in where friends stand without good cover first, then where the engineers stand
      const spots = workTiles(state, u, here, 'dig');
      const friend = spots.find((p) => {
        const f = state.units.find((v) => v.x === p.x && v.y === p.y && v.id !== u.id);
        return f && fights(f);
      });
      // then out along the line, next to friends
      // never out in front, where the enemy would have the use of it
      const besideFriend = (p: Point) =>
        state.units.some((v) => v.side === u.side && v.id !== u.id && fights(v) && manhattan(v, p) === 1) && !enemies.some((e) => manhattan(e, p) <= 2);
      const spot = friend ?? spots.find((p) => p.x === u.x && p.y === u.y);
      if (spot) return { action: work('dig', spot) };
      // with the line dug in: logs before it, then more earthworks beside it
      const beside = spots.find(besideFriend);
      const logs = logsBefore(state, u, enemies);
      if (logs) return { action: work('spike', logs) };
      if (beside) return { action: work('dig', beside) };
    } else {
      const logs = logsBefore(state, u, enemies);
      if (logs) return { action: work('spike', logs) };
    }
  }
  return {};
}

// --- signal corps --------------------------------------------------------------

/**
 * The hill or fort a Signal Corps unit should stand on: free, overlooking the enemy where its side's guns can reach,
 * near at hand, and out of the enemy's way. Null with no guns to spot for.
 */
function signalPost(state: GameState, u: Unit): Point | null {
  const guns = state.units.filter((g) => g.side === u.side && UNIT_STATS[g.type].guns);
  if (!guns.length) return null;
  const enemies = enemiesOf(state, u.side).filter(fights);
  let best: { p: Point; score: number } | null = null;
  for (let y = 0; y < state.scenario.height; y++)
    for (let x = 0; x < state.scenario.width; x++) {
      if (!isHigh(terrainAt(state, x, y))) continue;
      const other = state.units.find((v) => v.x === x && v.y === y);
      if (other && other.id !== u.id) continue;
      const p = { x, y };
      // guns close enough to fire into what it sees, and enemies it can see
      const covered = guns.filter((g) => manhattan(g, p) <= SIGNAL_REACH + 3).length;
      if (!covered) continue;
      const seen = enemies.filter((e) => manhattan(e, p) <= SIGNAL_REACH).length;
      const near = enemies.reduce((m, e) => Math.min(m, manhattan(e, p)), 99);
      const score = Math.min(covered, 4) * 2 + Math.min(seen, 4) * 1.5 - manhattan(u, p) * 0.4 - (near <= 2 ? (3 - near) * 5 : 0);
      if (!best || score > best.score) best = { p, score };
    }
  return best?.p ?? null;
}

// --- ambulances -----------------------------------------------------------------

/**
 * An ambulance keeps close behind the fighting: it tends the unit most in need that it can reach and that did not
 * attack this turn, weighed against the danger of going there. Otherwise it makes for wounded units, and with its
 * supplies used up it goes back to where it started. It never stops within the enemy's reach without two units
 * of its own near it that are as close to them, or it is taken.
 */
function planAmbulance(state: GameState, u: Unit): UnitAction {
  const enemies = enemiesOf(state, u.side).filter(fights);
  const closest = (p: Point) => enemies.reduce((m, e) => Math.min(m, manhattan(e, p)), 99);
  const friends = state.units.filter((v) => v.side === u.side && fights(v));
  const exposed = (p: Point) => threatAt(state, u, p) > 0 && friends.filter((v) => manhattan(v, p) <= 2 && closest(v) <= closest(p)).length < 2;
  const danger = (p: Point) => 1.6 * threatAt(state, u, p) * (1 - TERRAIN[terrainAt(state, p.x, p.y)].defense / 5) + (closest(p) <= 1 ? 6 : 0) + (exposed(p) ? 4 : 0);
  const hurt = aidLeft(state, u) ? state.units.filter((v) => v.side === u.side && fights(v) && !isBoat(v) && (v.start ?? 100) - v.hp >= 10) : [];
  const field = distanceField(state, u.type, hurt.length ? hurt.map((v) => ({ x: v.x, y: v.y })) : [u.home]);
  let best: Candidate = { action: { unitId: u.id, to: { x: u.x, y: u.y }, then: 'wait' }, score: -Infinity };
  for (const node of reachableTiles(state, u).values()) {
    const to = { x: node.x, y: node.y };
    const pos = -danger(to) - (field.get(key(to.x, to.y)) ?? 99) * 0.5 - (objectiveAt(state, to.x, to.y) ? 5 : 0);
    if (pos > best.score) best = { action: { unitId: u.id, to, then: 'wait' }, score: pos };
    for (const at of workTiles(state, u, to, 'tend')) {
      const v = state.units.find((w) => w.x === at.x && w.y === at.y)!;
      // a unit near breaking point gains the most from a few more men
      const score = pos + (aidFor(state, u, v) / 10) * (4 + (100 - v.hp) / 50) * (UNIT_STATS[v.type].value / 10);
      if (score > best.score) best = { action: { unitId: u.id, to, then: 'work', work: 'tend', at }, score };
    }
  }
  return best.action;
}

/**
 * Ordnance wagons go last, to where the most volleys are wanted beside them when the next turn starts, weighed against
 * the danger. With nobody running short they keep a little behind the units nearest the enemy.
 */
function planOrdnance(state: GameState, u: Unit): UnitAction {
  const enemies = enemiesOf(state, u.side).filter(fights);
  const closest = (p: Point) => enemies.reduce((m, e) => Math.min(m, manhattan(e, p)), 99);
  const danger = (p: Point) => 1.6 * threatAt(state, u, p) * (1 - TERRAIN[terrainAt(state, p.x, p.y)].defense / 5) + (closest(p) <= 1 ? 6 : 0);
  const mine = state.units.filter((v) => v.side === u.side && VOLLEYS[v.type] !== undefined);
  // no use where another wagon already stands
  const wants = (v: Unit) => {
    const left = volleysLeft(state, v);
    const other = state.units.some((w) => w.id !== u.id && w.type === 'ordnance' && w.side === u.side && manhattan(w, v) === 1);
    return left === null || other ? 0 : VOLLEYS[v.type]! - left;
  };
  const short = mine.filter((v) => wants(v) >= 2);
  const front = Math.min(...mine.map(closest));
  const goals = short.length ? short : mine.filter((v) => closest(v) <= front + 3);
  const field = distanceField(state, u.type, goals.length ? goals.map((v) => ({ x: v.x, y: v.y })) : [u.home]);
  let best: Candidate = { action: { unitId: u.id, to: { x: u.x, y: u.y }, then: 'wait' }, score: -Infinity };
  for (const node of reachableTiles(state, u).values()) {
    const to = { x: node.x, y: node.y };
    const off = field.get(key(to.x, to.y)) ?? 99;
    const served = mine.reduce((n, v) => n + (manhattan(v, to) === 1 ? wants(v) : 0), 0);
    const score = served * 1.5 - danger(to) - Math.max(0, off - (short.length ? 1 : 2)) * 0.5 - (objectiveAt(state, to.x, to.y) ? 5 : 0);
    if (score > best.score) best = { action: { unitId: u.id, to, then: 'wait' }, score };
  }
  return best.action;
}

/** Men on foot in a burning fort put a fire out if they can get to one, from the best cover there is. */
function fightFire(state: GameState, u: Unit): UnitAction | null {
  if (!state.blaze?.length) return null;
  let best: { action: UnitAction; stars: number } | null = null;
  for (const n of reachableTiles(state, u).values()) {
    const to = { x: n.x, y: n.y };
    const [at] = workTiles(state, u, to, 'douse');
    const stars = TERRAIN[terrainAt(state, to.x, to.y)].defense;
    if (at && (!best || stars > best.stars)) best = { action: { unitId: u.id, to, then: 'work', work: 'douse', at }, stars };
  }
  return best && best.action;
}

/**
 * The best thing for a unit to do now. It can be told to stay off a tile, to make way there. Otherwise it keeps to a
 * plan the enemy has seen (Scouts' report) if it still can, in the best way there is.
 */
export function planUnit(state: GameState, u: Unit, keepOff?: Point): UnitAction {
  const plan = keepOff ? undefined : planOf(state, u);
  const free = () => bestAction(state, u, keepOff)!;
  if (!plan) return free();
  if (plan.kind === 'move') {
    // a unit on the march still turns on an enemy who has come within its reach
    const now = free();
    return now.then === 'attack' || now.then === 'capture' ? now : bestAction(state, u, undefined, plan) ?? now;
  }
  return bestAction(state, u, undefined, plan) ?? free();
}

/**
 * Dismounted cavalry: whether this unit should get down at an objective that no infantry is near enough to take, or back
 * on its horses once there is nothing left to do on foot.
 */
function changeHorses(state: GameState, u: Unit): UnitAction | null {
  if (!hasRule(state, 'dismount') || (u.type !== 'cavalry' && u.type !== 'dismounted')) return null;
  const enemies = enemiesOf(state, u.side).filter(fights);
  const near = (p: Point) => enemies.reduce((m, e) => Math.min(m, manhattan(e, p)), 99);
  const wanted = state.objectives.filter((o) => o.owner !== u.side && o.capturedBy === u.side);
  if (u.type === 'dismounted') {
    const mine = objectiveAt(state, u.x, u.y);
    const busy = near(u) <= 2 || wanted.some((o) => manhattan(o, u) <= UNIT_STATS.dismounted.move) || (!!mine && near(u) <= 6);
    return !busy && workTiles(state, u, u, 'mount').length ? { unitId: u.id, to: { x: u.x, y: u.y }, then: 'work', work: 'mount', at: { x: u.x, y: u.y } } : null;
  }
  const order = effectiveOrder(state, u);
  if (order.kind === 'exit') return null;
  const post = order.kind === 'hold' ? u.home : order.kind === 'defend' ? order : null;
  const reach = reachableTiles(state, u);
  for (const o of wanted) {
    const holder = state.units.find((v) => v.x === o.x && v.y === o.y);
    if ((holder && holder !== u) || !reach.has(key(o.x, o.y))) continue;
    if (post && manhattan(post, o) > ('radius' in order ? order.radius : 0) + 1) continue;
    // infantry that can start on it this turn is better, and quicker
    if (state.units.some((v) => v.side === u.side && !v.acted && UNIT_STATS[v.type].canCapture && manhattan(v, o) <= UNIT_STATS[v.type].move && reachableTiles(state, v).has(key(o.x, o.y)))) continue;
    // not if they would be shot off it before they could start
    if (threatAt(state, u, o) * 100 > u.hp * 3 || !workTiles(state, u, o, 'dismount').length) continue;
    return { unitId: u.id, to: { x: o.x, y: o.y }, then: 'work', work: 'dismount', at: { x: o.x, y: o.y } };
  }
  return null;
}

/** How much a unit minds what the enemy could do to it next turn, on its way to take an objective and holding a post. */
const MINDS_TAKING = 0.4;
const MINDS_HOLDING = 0.5;

/** The best action, or the best that carries out `plan`: null if none does any more. */
function bestAction(state: GameState, u: Unit, keepOff?: Point, plan?: UnitPlan): UnitAction | null {
  if (crabAlive(state)) return planVsCrab(state, u);
  const leaving = u.order.kind === 'exit' || (u.order.kind === 'defend' && effectiveOrder(state, u).kind === 'exit');
  if (u.type === 'ambulance' && !(leaving && (wayOut(state, u) || nextOver(state, u)))) return planAmbulance(state, u);
  if (u.type === 'ordnance') return planOrdnance(state, u);
  const flames = fightFire(state, u);
  if (flames) return flames;
  const change = keepOff || plan ? null : changeHorses(state, u);
  if (change) return change;
  const order = effectiveOrder(state, u);
  const mortar = isMortar(state, u) ? attackRange(state, u, u) : null;
  const stats = state.scenario.unarmed?.includes(u.id) ? { ...UNIT_STATS[u.type], maxRange: 1 } : mortar ? { ...UNIT_STATS[u.type], minRange: mortar.min, maxRange: mortar.max } : UNIT_STATS[u.type];
  let goals = goalsFor(state, u, order);
  if (u.type === 'engineer') {
    const task = (order.kind === 'exit' && planLanding(state, u)) || planEngineer(state, u, order);
    if (task.action) return task.action;
    if (task.goto) goals = [task.goto];
  }
  if (stats.maxRange > 0 && goals.every((g) => !isFinite(TERRAIN[terrainAt(state, g.x, g.y)].cost[u.type]))) {
    // boats can't go where their targets stand: they make for the water within range of them
    const near: Point[] = [];
    for (let y = 0; y < state.scenario.height; y++)
      for (let x = 0; x < state.scenario.width; x++)
        if (isFinite(TERRAIN[terrainAt(state, x, y)].cost[u.type]) && goals.some((g) => manhattan(g, { x, y }) <= stats.maxRange && canFireAt(state, u, { x, y }, g))) near.push({ x, y });
    if (near.length) goals = near;
  }
  if (u.type === 'signal') {
    const post = signalPost(state, u);
    if (post && post.x === u.x && post.y === u.y) return { unitId: u.id, to: post, then: 'wait' };
    goals = [post ?? u.home];
  }
  const field = distanceField(state, u.type, goals);
  const here = field.get(key(u.x, u.y)) ?? 99;
  const reach = reachableTiles(state, u);

  const anchor: Point | null = order.kind === 'hold' ? u.home : order.kind === 'defend' ? { x: order.x, y: order.y } : null;
  const radius = 'radius' in order ? order.radius : 0;
  const enemies = enemiesOf(state, u.side);
  const engaged = anchor ? enemies.some((e) => manhattan(e, anchor) <= radius + 2) : true;

  // under the Ammunition rule, one that is running out wants to be beside a wagon when its next turn starts
  const volleys = volleysLeft(state, u);
  const thirst = volleys === null || volleys > 2 ? 0 : [7, 3, 1][volleys];

  // a fight to the end that has gone on far too long: stop minding what it costs
  const last = state.scenario.annihilation;
  const overdue = !!last && state.turn > last.ordersEnd * 3;
  let best: Candidate = { action: { unitId: u.id, to: { x: u.x, y: u.y }, then: 'wait' }, score: -Infinity };
  // A unit holding a post in a trench keeps to it: leaving for worse ground costs dearly,
  // unless the enemy is standing on one of the side's objectives and has to be thrown off.
  const inTrench = terrainAt(state, u.x, u.y) === 'fort' || terrainAt(state, u.x, u.y) === 'works';
  const coverHere = TERRAIN[terrainAt(state, u.x, u.y)].defense;
  const objectiveTaken = state.objectives.some(
    (o) => o.capturedBy !== u.side && (hasFallen(state, o) || enemies.some((e) => e.x === o.x && e.y === o.y)),
  );
  // When the enemy reaches one of the side's objectives, units holding trenches close by go to its help.
  const rally = anchor && inTrench
    ? state.objectives.find(
        (o) =>
          o.capturedBy !== u.side &&
          manhattan(u, o) <= RALLY_RANGE &&
          enemies.some((e) => manhattan(e, o) <= 1),
      )
    : undefined;
  const holding = inTrench && anchor !== null && manhattan(u, anchor) <= radius && !objectiveTaken && !rally;

  const view = outlook(state, u);
  // On Normal and Hard it minds what the enemy could do to it next turn, unless the battle is about to be lost anyway.
  const sharp = isSharp(state);
  const lateIn = state.scenario.turnLimitWinner !== u.side && state.scenario.turnLimit - state.turn < 3 && !last;
  // What wins the battle comes before a good trade: whoever has a place to take or a post to keep minds the danger less.
  const wanted = order.kind === 'attack' ? state.objectives.filter((o) => o.capturedBy === u.side && o.owner !== u.side) : [];
  const minds = !sharp || overdue ? 0 : chasing(state, u.side) && !anchor ? 0 : lateIn ? 0.3 : wanted.length ? MINDS_TAKING : anchor ? MINDS_HOLDING : 0.7;
  const deciding = state.objectives.filter((o) => decides(state, o));
  for (const node of reach.values()) {
    const tile = { x: node.x, y: node.y };
    if (keepOff && tile.x === keepOff.x && tile.y === keepOff.y) continue;
    if (plan && plan.kind !== 'attack' && (tile.x !== plan.to.x || tile.y !== plan.to.y)) continue;
    const stars = TERRAIN[terrainAt(state, tile.x, tile.y)].defense;
    let pos = stars * 0.6;
    // a torpedo can cost a ship most of its strength
    if (tile.x !== u.x || tile.y !== u.y) pos -= mineRisk(state, u, tile) * stats.value * 0.7;
    if (terrainAt(state, tile.x, tile.y) === 'crater') pos -= 3; // a trap
    if (ablazeAt(state, tile)) pos -= 8; // get out of the fire
    if (thirst && besideOrdnance(state, u.side, tile)) pos += thirst;
    if (holding && stars < coverHere) pos -= (coverHere - stars) * COVER_KEPT;

    if (anchor) {
      const off = rally ? Math.min(manhattan(tile, anchor), Math.max(0, manhattan(tile, rally) - 1)) : manhattan(tile, anchor);
      if (off > radius + (engaged ? 1 : 0)) pos -= (off - radius) * 4;
      if (rally) pos += (manhattan(u, rally) - manhattan(tile, rally)) * 0.8;
      // Defend orders march toward the point first.
      if (order.kind === 'defend') pos += ((field.get(key(u.x, u.y)) ?? 99) - (field.get(key(tile.x, tile.y)) ?? 99)) * 0.8;
    } else {
      const d = field.get(key(tile.x, tile.y)) ?? 99;
      // the way off counts for far more than a fight, and so may an objective
      const press = order.kind === 'attack' && order.press && u.type === 'infantry' && state.objectives.some((o) => o.capturedBy === u.side && o.owner !== u.side) ? order.press : 1.5;
      pos += (here - d) * (order.kind === 'exit' ? (fights(u) ? 4 : 2.5) : press);
    }

    if (stats.maxRange > 1) {
      // Guns and sharpshooters stay out of reach of enemy infantry and want targets next turn.
      const adjEnemies = enemies.filter((e) => !UNIT_STATS[e.type].indirect && manhattan(e, tile) <= UNIT_STATS[e.type].move).length;
      pos -= adjEnemies * 2.5;
      const inRange = enemies.some((e) => {
        const d = manhattan(e, tile);
        return d >= stats.minRange && d <= Math.max(blindFire(state, u)?.range ?? 0, stats.maxRange + (gainsHeight(u.type) && isHigh(terrainAt(state, tile.x, tile.y)) ? 1 : 0)) && canFireAt(state, u, tile, e);
      });
      if (inRange) pos += 2;
      // two batteries side by side cannot hit each other, and would stand there for good
      if (overdue && enemies.some((e) => manhattan(e, tile) < stats.minRange)) pos -= 20;
    } else if (sharp && u.type !== 'engineer' && u.type !== 'signal' && fights(u)) {
      if (!deciding.some((o) => o.x === tile.x && o.y === tile.y)) pos -= minds * exposure(view, tile);
    } else {
      // civilians keep well away from danger
      // civilians, and engineers, who are too few to fight a line of battle
      pos -= threatAt(state, u, tile) * (u.type === 'engineer' ? 2 : u.type === 'signal' || !fights(u) ? 3 : 0.4) * (1 - stars / 4);
    }

    // Defenders: sit on threatened objectives so they cannot be captured.
    const obj = objectiveAt(state, tile.x, tile.y);
    if (obj && obj.capturedBy !== u.side && hasFallen(state, obj) && fights(u)) pos += 60; // the last chance to win it back
    else if (obj && obj.capturedBy === u.side && hasFallen(state, obj) && !stats.guns) pos += deciding.includes(obj) ? 40 : 14; // taken, and to be kept
    else if (obj && obj.owner === u.side && obj.capturedBy !== u.side && !stats.guns) {
      // or to win back what has been taken of them, under Contested ground
      const threat = obj.capturePoints < CAPTURE_POINTS || enemies.some((e) => manhattan(e, obj) <= 8);
      if (threat) pos += deciding.includes(obj) ? 40 : 14;
    }

    // Capturing
    const moved = { ...u, x: tile.x, y: tile.y };
    if (obj && plan?.kind !== 'attack' && canCapture(state, moved)) {
      const continuing = tile.x === u.x && tile.y === u.y && obj.capturePoints < 20;
      const s = pos + (continuing ? 60 : 40);
      if (s > best.score) best = { action: { unitId: u.id, to: tile, then: 'capture' }, score: s };
    }

    // Attacks from this tile
    const probe = { ...u, x: tile.x, y: tile.y, moved: u.moved || tile.x !== u.x || tile.y !== u.y };
    const targets = targetsFrom(state, probe, tile);
    let bestAttack = -Infinity;
    let bestTarget: Unit | null = null;
    for (const t of targets) {
      if (plan?.kind === 'attack' && t.id !== plan.targetId) continue;
      const on = objectiveAt(state, t.x, t.y);
      const { worth, damage } = attackWorth(view, t, tile, overdue || (!!on && deciding.includes(on)));
      let s = worth;
      if (sharp) s += together(view, t, damage) + whim(state, u, t) + (stats.maxRange > 1 ? 0 : minds * relief(view, t, tile, damage));
      // civilians the other side must protect are what this battle is about
      if (!fights(t) && (state.scenario.protect?.side === t.side || (state.scenario.exit?.civilians && state.scenario.exit.side === t.side))) s += 12;
      // and so is anyone trying to get away
      if (state.scenario.exit && !state.scenario.exit.civilians && state.scenario.exit.side === t.side && (!state.scenario.exit.units || state.scenario.exit.units.includes(t.id))) s += 4;
      // Anyone capturing one of our objectives must be driven off.
      if (on && deciding.includes(on)) s += MATE;
      const tObj = on;
      if (tObj && tObj.capturedBy === t.side) s += hasFallen(state, tObj) ? 40 : tObj.owner === u.side ? 12 : 0;
      // and in some battles, anyone holding one of theirs, if this unit is attacking
      if (state.scenario.assault && tObj && !anchor && tObj.capturedBy === u.side && tObj.owner !== u.side) s += state.scenario.assault;
      // Hold-order units only strike things that came close to their post, but for guns that are there to fire over a hill.
      if (anchor && !engaged && !blindFire(state, u)) s -= 5;
      if (s > bestAttack) {
        bestAttack = s;
        bestTarget = t;
      }
    }
    if (bestTarget) {
      const s = pos + bestAttack + 1;
      if (s > best.score) best = { action: { unitId: u.id, to: tile, then: 'attack', targetId: bestTarget.id }, score: s };
    }

    if (plan?.kind === 'attack') continue;
    const waiting = pos;
    if (waiting > best.score) best = { action: { unitId: u.id, to: tile, then: 'wait' }, score: waiting };
  }
  return plan && best.score === -Infinity ? null : best.action;
}

/** How many more points a turn another unit must take for a tired one to make way for it. */
const RELIEF = 3;

/** The strongest unit still to act that would go and take this objective now, if any. */
function bestCapturer(state: GameState, o: Point, atLeast = 0): UnitAction | null {
  const able = state.units
    .filter((v) => v.side === state.active && !v.acted && UNIT_STATS[v.type].canCapture && displayHp(v) >= atLeast && manhattan(v, o) <= UNIT_STATS[v.type].move)
    .sort((a, b) => b.hp - a.hp);
  for (const v of able) {
    const plan = planUnit(state, v);
    if (plan.then === 'capture' && plan.to.x === o.x && plan.to.y === o.y) return plan;
  }
  return null;
}

/**
 * Under Contested ground what has been taken stays taken, so an objective is best worked at by the strongest unit
 * there is: the first to go to an open one is the strongest that would, and a much weaker one already on it, that
 * can't finish the work this turn, makes way.
 */
function changePlaces(state: GameState): UnitAction | null {
  for (const o of state.objectives) {
    if (o.owner === state.active || o.capturedBy !== state.active) continue;
    const u = state.units.find((v) => v.x === o.x && v.y === o.y);
    if (!u) {
      const first = bestCapturer(state, o);
      if (first) return first;
      continue;
    }
    if (u.side !== state.active || u.acted || !canCapture(state, u) || displayHp(u) >= o.capturePoints) continue;
    if (!bestCapturer({ ...state, units: state.units.filter((v) => v !== u) }, o, displayHp(u) + RELIEF)) continue;
    const aside = planUnit(state, u, o);
    if (aside.to.x !== o.x || aside.to.y !== o.y) return aside; // it may have nowhere to go
  }
  return null;
}

/** The mine goes off before anyone else does anything, if the engineers are at it. */
function fireTheMine(state: GameState, units: Unit[]): UnitAction | null {
  if (!state.scenario.mine || !mineReady(state, state.active)) return null;
  const u = units.find((v) => workTiles(state, v, v, 'mine').length);
  return u ? { unitId: u.id, to: { x: u.x, y: u.y }, then: 'work', work: 'mine', at: { x: u.x, y: u.y } } : null;
}

/**
 * Under the One reprisal rule the first to attack a unit takes its fire for all the others. If more than one would
 * attack the same unit, whoever loses least by it goes first: best of all someone it cannot fire back at, who weakens it.
 */
function opener(state: GameState, plan: UnitAction, mine: Unit[]): UnitAction | null {
  if (plan.then !== 'attack') return null;
  const target = state.units.find((e) => e.id === plan.targetId);
  if (!target || target.replied || dugIn(state, target) || standsFirm(state, target)) return null;
  const price = (a: UnitAction): number => {
    const u = state.units.find((v) => v.id === a.unitId)!;
    const loss = forecast(state, u, target, a.to).counterMax;
    // the worn out are better kept for the free shots
    return loss ? loss + (loss >= u.hp ? 50 : 0) + (100 - u.hp) * 0.15 : 0;
  };
  let best = { plan, price: price(plan) };
  for (const u of mine) {
    if (!best.price) break;
    if (u.id === plan.unitId || !fights(u) || manhattan(u, target) > UNIT_STATS[u.type].move + UNIT_STATS[u.type].maxRange) continue;
    const other = planUnit(state, u);
    if (other.then !== 'attack' || other.targetId !== target.id) continue;
    const p = price(other);
    if (p < best.price) best = { plan: other, price: p };
  }
  return best.plan;
}

/** A blow that is sure to destroy its target is best struck by the least of those who would strike it: the others are free for somebody else. */
function finisher(state: GameState, plan: UnitAction, mine: Unit[]): UnitAction | null {
  if (plan.then !== 'attack') return null;
  const target = state.units.find((e) => e.id === plan.targetId);
  const first = mine.find((v) => v.id === plan.unitId)!;
  const kills = (a: UnitAction, u: Unit) => forecast(state, u, target!, a.to).minDamage >= target!.hp;
  if (!target || !kills(plan, first)) return null;
  const worth = (u: Unit) => UNIT_STATS[u.type].value * u.hp;
  for (const u of mine.filter((v) => worth(v) < worth(first) && fights(v) && strikes(state, v).has(key(target.x, target.y))).sort((a, b) => worth(a) - worth(b))) {
    const other = planUnit(state, u);
    if (other.then === 'attack' && other.targetId === target.id && kills(other, u)) return other;
  }
  return null;
}

/** Infantry that can dig, and means to stay and shoot at nobody, digs in when the enemy is near. */
const digsNow = (state: GameState, u: Unit, plan: UnitAction, enemy: number): boolean =>
  u.type === 'infantry' && plan.then === 'wait' && plan.to.x === u.x && plan.to.y === u.y && enemy <= 7 && workTiles(state, u, u, 'dig').length > 0;

/** Pick the next unit to act (or null when the side is done). */
export function nextAIAction(state: GameState): UnitAction | null {
  const mine = state.units.filter((u) => u.side === state.active && !u.acted);
  if (!mine.length) return null;
  const fuse = fireTheMine(state, mine);
  if (fuse) return fuse;
  const enemies = enemiesOf(state, state.active);
  const crabs = crabAlive(state);
  const change = !crabs && hasRule(state, 'contested') && changePlaces(state);
  if (change) return change;
  const nearestEnemy = (u: Unit) => (crabs ? nearestCrab(state, u) : enemies.reduce((m, e) => Math.min(m, manhattan(u, e)), 99));
  // Guns fire first (before friends block lines or targets move), then units
  // nearest the fight, so the front line acts before the reserves. Ambulances go last: by then it is known who has
  // not attacked, and tending them costs nothing.
  mine.sort((a, b) => {
    const rank = (u: Unit) => (u.type === 'ambulance' || u.type === 'ordnance' ? 2 : UNIT_STATS[u.type].indirect ? 0 : 1);
    const ga = rank(a);
    const gb = rank(b);
    if (ga !== gb) return ga - gb;
    return nearestEnemy(a) - nearestEnemy(b);
  });
  const plan = planUnit(state, mine[0]);
  if (!crabs && digsNow(state, mine[0], plan, nearestEnemy(mine[0]))) return { unitId: mine[0].id, to: { ...plan.to }, then: 'work', work: 'dig', at: { ...plan.to } };
  if (crabs) return plan;
  return (isSharp(state) && finisher(state, plan, mine)) || (hasRule(state, 'reprisal') && opener(state, plan, mine)) || plan;
}

/**
 * Scouts' report: settle what the side that is waiting will do on its next turn, by playing it out on a copy as things
 * stand now, and show the active side what its scouts can see. Units that mean to stay about where they are have no plan.
 */
export function settlePlans(state: GameState): void {
  delete state.plans;
  const side: Side = state.active === 'union' ? 'confederate' : 'union';
  if (!hasRule(state, 'scouts') || crabAlive(state) || state.result) return;
  const { scenario, ...rest } = state;
  // other luck than the real turn will have, or the plans would know how the shots fall
  const copy: GameState = { ...structuredClone(rest), scenario, active: side, rngState: (state.rngState ^ 0x5bd1e995) >>> 0 };
  for (const u of copy.units) {
    delete u.replied;
    if (u.side !== side) continue;
    u.moved = u.acted = !!u.stunned;
    delete u.fired;
  }
  const list: UnitPlan[] = [];
  for (let i = 0; i < 200 && !copy.result; i++) {
    const a = nextAIAction(copy);
    if (!a) break;
    const u = copy.units.find((v) => v.id === a.unitId)!;
    const kind = a.then === 'attack' ? 'attack' : a.then === 'capture' ? 'capture' : a.then === 'wait' && manhattan(u, a.to) >= 2 ? 'move' : null;
    if (kind && tellsPlans(u)) list.push({ unitId: u.id, kind, to: { ...a.to }, ...(kind === 'attack' ? { targetId: a.targetId } : {}) });
    if (!performAction(copy, a).ok) break;
  }
  state.plans = { turn: state.turn, side, list };
  scout(state);
}
