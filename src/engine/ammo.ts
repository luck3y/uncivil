// Ammunition (an advanced rule, off by default). A unit carries a few volleys, and each attack uses one; firing back does
// not. A turn of standing still without attacking brings one back, and starting a turn beside an ordnance wagon brings them all. A unit that is
// out has only the bayonet: it fights what is right beside it, at half strength, and guns cannot fight at all.
//
// Real infantry went in with 40 to 60 rounds a man, which could be shot away within the hour, and a division's ordnance
// wagons waited a little behind the line with boxes of 1,000.

import type { GameState, Point, Scenario, Side, Terrain, Unit, UnitSpec, UnitType } from './types';
import { TERRAIN } from './data';

/** Attacks a unit can make before it runs out. The kinds that are missing here never do: ships carry their own magazine. */
export const VOLLEYS: Partial<Record<UnitType, number>> = { infantry: 4, cavalry: 4, dismounted: 4, sharpshooter: 4, engineer: 4, artillery: 3, horse: 3 };

/** What a unit without ammunition does to an enemy beside it, as a share of the usual. */
export const BAYONET = 0.5;

const usesRule = (sc: Scenario): boolean => !sc.tutorial && !!sc.advanced?.includes('ammo');

/** The volleys a unit has left, or null if it does not count them. A fort has a magazine of its own. */
export function volleysLeft(state: GameState, u: Unit): number | null {
  const full = VOLLEYS[u.type];
  if (full === undefined || !usesRule(state.scenario) || state.terrain[u.y]?.[u.x] === 'fort') return null;
  return u.volleys ?? full;
}

/** Whether this unit has nothing left to fight with but rocks this turn, because the battle's story says so. */
export function throwsRocks(state: GameState, u: Pick<Unit, 'id'>): boolean {
  const { rocks } = state.scenario;
  return !!rocks && state.turn >= rocks.from && state.turn <= rocks.until && rocks.units.includes(u.id);
}

export const isOut = (state: GameState, u: Unit): boolean => throwsRocks(state, u) || volleysLeft(state, u) === 0;

/** An attack uses up a volley. */
export function spendVolley(state: GameState, u: Unit): void {
  const left = volleysLeft(state, u);
  if (left) u.volleys = left - 1;
}

const near = (a: Point, b: Point) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/** Whether a friendly ordnance wagon stands beside this tile. */
export const besideOrdnance = (state: GameState, side: Side, at: Point): boolean => state.units.some((w) => w.type === 'ordnance' && w.side === side && near(w, at) === 1);

/** At the start of its side's turn, before it is forgotten whether it attacked (`fired`): what the unit gets back. */
export function resupply(state: GameState, u: Unit): void {
  const full = VOLLEYS[u.type];
  if (full === undefined || !usesRule(state.scenario)) return;
  const still = u.stood?.x === u.x && u.stood.y === u.y && !u.fired;
  u.stood = { x: u.x, y: u.y };
  if (u.volleys === undefined) return;
  if (besideOrdnance(state, u.side, u) || state.terrain[u.y]?.[u.x] === 'fort') delete u.volleys;
  else if (still) u.volleys += 1;
  if (u.volleys !== undefined && u.volleys >= full) delete u.volleys;
}

// --- where the wagons stand ---------------------------------------------------

/** Fewer men than this on foot, horse or at the guns bring no wagon. One wagon goes with about so many units, three at most. */
const TOO_FEW = 4;
const PER_WAGON = 8;
const MOST = 3;

/**
 * The battle with ordnance wagons behind both armies, if it is fought by the rule. They are placed here and not in each
 * scenario, so that the battle is as it was without it: behind the middle of each part of the line, on ground the wagon
 * could reach that part from. A large body of reinforcements brings its own.
 */
export function withOrdnance(sc: Scenario, terrain: Terrain[][]): Scenario {
  if (!usesRule(sc)) return sc;
  const spec = (side: Side, n: number, at: Point): UnitSpec => ({ id: `${side[0]}_ordnance${n}`, side, type: 'ordnance', name: 'Ordnance Wagons', leader: 'Ammunition for the line', x: at.x, y: at.y });
  const men = (units: readonly UnitSpec[], side: Side) => units.filter((u) => u.side === side && VOLLEYS[u.type] !== undefined && terrain[u.y]?.[u.x] !== undefined);
  const units = [...sc.units];
  const reinforcements = sc.reinforcements.map((r) => ({ ...r, units: [...r.units] }));
  for (const side of ['union', 'confederate'] as const) {
    const mine = men(sc.units, side);
    const foes = men(sc.units, side === 'union' ? 'confederate' : 'union');
    let made = 0;
    if (mine.length >= TOO_FEW && foes.length) {
      const wagons = Math.min(MOST, Math.ceil(mine.length / PER_WAGON));
      const [c, f] = [middle(mine), middle(foes)];
      const d = Math.hypot(c.x - f.x, c.y - f.y) || 1;
      const back = { x: (c.x - f.x) / d, y: (c.y - f.y) / d };
      // along the line, from one end to the other
      const along = (u: Point) => u.x * -back.y + u.y * back.x;
      const line = [...mine].sort((a, b) => along(a) - along(b) || a.id.localeCompare(b.id));
      for (let i = 0; i < wagons; i++) {
        const part = line.slice(Math.floor((i * line.length) / wagons), Math.floor(((i + 1) * line.length) / wagons));
        const m = middle(part);
        const at = spot(sc, terrain, units, part, foes, { x: m.x + back.x * 2, y: m.y + back.y * 2 });
        if (at) units.push(spec(side, ++made, at));
      }
    }
    for (const r of reinforcements)
      if (r.side === side && made < MOST && !r.ferry && men(r.units, side).length >= TOO_FEW + 1) r.units.push(spec(side, ++made, r.units[0]));
  }
  return { ...sc, units, reinforcements };
}

const middle = (us: readonly Point[]): Point => ({ x: us.reduce((s, u) => s + u.x, 0) / us.length, y: us.reduce((s, u) => s + u.y, 0) / us.length });

/** The free tile nearest to `want` from which a wagon can drive to these units, off the objectives and clear of the enemy. */
function spot(sc: Scenario, terrain: Terrain[][], all: readonly UnitSpec[], part: readonly UnitSpec[], foes: readonly UnitSpec[], want: Point): Point | null {
  const cost = (x: number, y: number) => TERRAIN[terrain[y]?.[x]]?.cost.ordnance ?? Infinity;
  const seen = new Set<string>();
  const open: Point[] = part.filter((u) => isFinite(cost(u.x, u.y))).map((u) => ({ x: u.x, y: u.y }));
  for (const p of open) seen.add(`${p.x},${p.y}`);
  let best: { at: Point; off: number } | null = null;
  for (let p = open.shift(); p; p = open.shift()) {
    const at = p;
    const free = !all.some((u) => u.x === at.x && u.y === at.y) && !sc.objectives.some((o) => o.x === at.x && o.y === at.y) && !foes.some((e) => near(e, at) <= 3);
    const leaves = sc.exit && at.x === sc.exit.x;
    const off = Math.hypot(at.x - want.x, at.y - want.y);
    if (free && !leaves && (!best || off < best.off)) best = { at, off };
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = { x: at.x + dx, y: at.y + dy };
      if (seen.has(`${n.x},${n.y}`) || !isFinite(cost(n.x, n.y))) continue;
      seen.add(`${n.x},${n.y}`);
      open.push(n);
    }
  }
  return best && best.off <= 6 ? best.at : null;
}
