// A simple, readable computer opponent.
// For each unit it scores every reachable tile (and every attack possible from
// it) and takes the best. Standing orders from the scenario (attack / hold /
// defend) shape where units want to be.

import { crabTarget, type UnitAction } from './actions';
import { crabAlive, crabDamage, crabDistance, crabsInReach, crabTiles, liveCrabs, nearestCrab } from './crab';
import { CAPTURE_POINTS, TERRAIN, UNIT_STATS } from './data';
import { EASY_GUESSWORK, getDifficulty } from './difficulty';
import {
  attackRange,
  canFireFrom,
  fights,
  canCapture,
  forecast,
  isHigh,
  key,
  manhattan,
  neighbors,
  objectiveAt,
  reachableTiles,
  strength,
  targetsFrom,
  terrainAt,
} from './rules';
import type { AIOrder, GameState, Point, Side, Unit, UnitType } from './types';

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
      const c = TERRAIN[terrainAt(state, n.x, n.y)].cost[type];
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
    (q) => q.owner === side && q.capturePoints < CAPTURE_POINTS && state.units.some((e) => e.side !== side && e.x === q.x && e.y === q.y),
  );
  if (taking) return taking;
  const line = state.scenario.routThreshold[side];
  if (LAST_STAND_ROUT && line > 0 && strength(state, side) < (line + LAST_STAND_MARGIN) * state.fielded[side]) return true;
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
    if (o.untilTurn !== undefined && state.turn >= o.untilTurn) return { kind: 'attack' };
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

function enemiesOf(state: GameState, side: Side): Unit[] {
  return state.units.filter((u) => u.side !== side);
}

/** Where this unit is trying to get to. */
function goalsFor(state: GameState, u: Unit, order: AIOrder): Point[] {
  if (order.kind === 'hold') return [u.home];
  if (order.kind === 'defend') return [{ x: order.x, y: order.y }];
  const exit = state.scenario.exit;
  if (order.kind === 'exit' && exit) return Array.from({ length: state.scenario.height }, (_, y) => ({ x: exit.x, y }));
  // Attack: go for capturable objectives if this side can win by capture,
  // otherwise toward the enemy army.
  const objs = state.objectives.filter((o) => o.capturedBy === u.side && o.owner !== u.side);
  if (objs.length && u.type === 'infantry') return objs.map((o) => ({ x: o.x, y: o.y }));
  const enemies = enemiesOf(state, u.side);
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
    const reach = (s.indirect ? 0 : s.move) + s.maxRange + (s.guns && isHigh(terrainAt(state, e.x, e.y)) ? 1 : 0);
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

export function planUnit(state: GameState, u: Unit): UnitAction {
  if (crabAlive(state)) return planVsCrab(state, u);
  const order = effectiveOrder(state, u);
  const stats = UNIT_STATS[u.type];
  const goals = goalsFor(state, u, order);
  const field = distanceField(state, u.type, goals);
  const here = field.get(key(u.x, u.y)) ?? 99;
  const reach = reachableTiles(state, u);

  const anchor: Point | null = order.kind === 'hold' ? u.home : order.kind === 'defend' ? { x: order.x, y: order.y } : null;
  const radius = 'radius' in order ? order.radius : 0;
  const enemies = enemiesOf(state, u.side);
  const engaged = anchor ? enemies.some((e) => manhattan(e, anchor) <= radius + 2) : true;

  let best: Candidate = { action: { unitId: u.id, to: { x: u.x, y: u.y }, then: 'wait' }, score: -Infinity };
  // on Easy, against a human, every choice is weighed with some guesswork
  const guess = getDifficulty() === 'easy' && state.computer === u.side ? () => Math.random() * EASY_GUESSWORK : () => 0;
  // A unit holding a post in a trench keeps to it: leaving for worse ground costs dearly,
  // unless the enemy is standing on one of the side's objectives and has to be thrown off.
  const inTrench = terrainAt(state, u.x, u.y) === 'fort';
  const coverHere = TERRAIN[terrainAt(state, u.x, u.y)].defense;
  const objectiveTaken = state.objectives.some(
    (o) => o.owner === u.side && o.capturedBy !== u.side && enemies.some((e) => e.x === o.x && e.y === o.y),
  );
  // When the enemy reaches one of the side's objectives, units holding trenches close by go to its help.
  const rally = anchor && inTrench
    ? state.objectives.find(
        (o) =>
          o.owner === u.side &&
          o.capturedBy !== u.side &&
          manhattan(u, o) <= RALLY_RANGE &&
          enemies.some((e) => manhattan(e, o) <= 1),
      )
    : undefined;
  const holding = inTrench && anchor !== null && manhattan(u, anchor) <= radius && !objectiveTaken && !rally;

  for (const node of reach.values()) {
    const tile = { x: node.x, y: node.y };
    const stars = TERRAIN[terrainAt(state, tile.x, tile.y)].defense;
    let pos = stars * 0.6;
    if (holding && stars < coverHere) pos -= (coverHere - stars) * COVER_KEPT;

    if (anchor) {
      const off = rally ? Math.min(manhattan(tile, anchor), Math.max(0, manhattan(tile, rally) - 1)) : manhattan(tile, anchor);
      if (off > radius + (engaged ? 1 : 0)) pos -= (off - radius) * 4;
      if (rally) pos += (manhattan(u, rally) - manhattan(tile, rally)) * 0.8;
      // Defend orders march toward the point first.
      if (order.kind === 'defend') pos += ((field.get(key(u.x, u.y)) ?? 99) - (field.get(key(tile.x, tile.y)) ?? 99)) * 0.8;
    } else {
      const d = field.get(key(tile.x, tile.y)) ?? 99;
      // the way off counts for far more than a fight
      pos += (here - d) * (order.kind === 'exit' ? (fights(u) ? 4 : 2.5) : 1.5);
    }

    if (stats.maxRange > 1) {
      // Guns and sharpshooters stay out of reach of enemy infantry and want targets next turn.
      const adjEnemies = enemies.filter((e) => !UNIT_STATS[e.type].indirect && manhattan(e, tile) <= UNIT_STATS[e.type].move).length;
      pos -= adjEnemies * 2.5;
      const inRange = enemies.some((e) => {
        const d = manhattan(e, tile);
        return d >= stats.minRange && d <= stats.maxRange + (stats.guns && isHigh(terrainAt(state, tile.x, tile.y)) ? 1 : 0);
      });
      if (inRange) pos += 2;
    } else {
      // civilians keep well away from danger
      pos -= threatAt(state, u, tile) * (fights(u) ? 0.4 : 3) * (1 - stars / 4);
    }

    // Defenders: sit on threatened objectives so they cannot be captured.
    const obj = objectiveAt(state, tile.x, tile.y);
    if (obj && obj.owner === u.side && obj.capturedBy !== u.side && !stats.guns) {
      const threat = enemies.some((e) => manhattan(e, obj) <= 8);
      if (threat) pos += 14;
    }

    // Capturing
    const moved = { ...u, x: tile.x, y: tile.y };
    if (obj && canCapture(state, moved)) {
      const continuing = tile.x === u.x && tile.y === u.y && obj.capturePoints < 20;
      const s = pos + (continuing ? 60 : 40) + guess();
      if (s > best.score) best = { action: { unitId: u.id, to: tile, then: 'capture' }, score: s };
    }

    // Attacks from this tile
    const probe = { ...u, x: tile.x, y: tile.y, moved: u.moved || tile.x !== u.x || tile.y !== u.y };
    const targets = targetsFrom(state, probe, tile);
    let bestAttack = -Infinity;
    let bestTarget: Unit | null = null;
    for (const t of targets) {
      const f = forecast(state, u, t, tile);
      const avg = (f.minDamage + f.maxDamage) / 2;
      const tv = UNIT_STATS[t.type].value;
      let s = (avg / 100) * tv * 1.6 - (f.counterMax / 100) * stats.value * 1.1;
      if (avg >= t.hp) s += tv * 0.8;
      // Prefer finishing off weakened units and hitting guns.
      if (UNIT_STATS[t.type].guns) s += 1.5;
      // civilians the other side must protect are what this battle is about
      if (!fights(t) && (state.scenario.protect?.side === t.side || (state.scenario.exit?.civilians && state.scenario.exit.side === t.side))) s += 12;
      // and so is anyone trying to get away
      if (state.scenario.exit && !state.scenario.exit.civilians && state.scenario.exit.side === t.side) s += 4;
      // Anyone capturing one of our objectives must be driven off.
      const tObj = objectiveAt(state, t.x, t.y);
      if (tObj && tObj.owner === u.side && tObj.capturedBy === t.side) s += 12;
      // Hold-order units only strike things that came close to their post.
      if (anchor && !engaged) s -= 5;
      if (s > bestAttack) {
        bestAttack = s;
        bestTarget = t;
      }
    }
    if (bestTarget) {
      const s = pos + bestAttack + 1 + guess();
      if (s > best.score) best = { action: { unitId: u.id, to: tile, then: 'attack', targetId: bestTarget.id }, score: s };
    }

    const waiting = pos + guess();
    if (waiting > best.score) best = { action: { unitId: u.id, to: tile, then: 'wait' }, score: waiting };
  }
  return best.action;
}

/** Pick the next unit to act (or null when the side is done). */
export function nextAIAction(state: GameState): UnitAction | null {
  const mine = state.units.filter((u) => u.side === state.active && !u.acted);
  if (!mine.length) return null;
  const enemies = enemiesOf(state, state.active);
  const crabs = crabAlive(state);
  const nearestEnemy = (u: Unit) => (crabs ? nearestCrab(state, u) : enemies.reduce((m, e) => Math.min(m, manhattan(u, e)), 99));
  // Guns fire first (before friends block lines or targets move), then units
  // nearest the fight, so the front line acts before the reserves.
  mine.sort((a, b) => {
    const ga = UNIT_STATS[a.type].indirect ? 0 : 1;
    const gb = UNIT_STATS[b.type].indirect ? 0 : 1;
    if (ga !== gb) return ga - gb;
    return nearestEnemy(a) - nearestEnemy(b);
  });
  return planUnit(state, mine[0]);
}
