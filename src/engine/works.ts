// Engineers' work: laying bridges, burning them, digging earthworks, and setting and clearing spiked logs. And the ambulances', tending the wounded,
// and the cavalry's, getting off their horses and on again. The engineers' is a turn's work for those who have not moved, on a tile next to them
// (or, for earthworks, the tile they stand on). The changes are kept in
// state.works, so a saved battle can put them back on the map.

import { blazing, fireNear } from './blaze';
import { crabAlive } from './crab';
import { ablazeAt } from './wildfire';
import { recordLoss } from './casualties';
import { AID_SHARE, AID_STRENGTH, BLAST_DAMAGE, BLAST_EDGE_DAMAGE, BLAST_REACH, TERRAIN } from './data';
import { checkVictory, fights, hasRule, inBounds, isBoat, key, manhattan, neighbors, terrainAt, unitAt } from './rules';
import type { GameState, Point, Side, Terrain, Unit, Work } from './types';

export type WorkKind = 'bridge' | 'burn' | 'dig' | 'mine' | 'tend' | 'douse' | 'dismount' | 'mount' | 'spike' | 'clear';

/** Water a bridge can be laid over. */
const BRIDGEABLE: Terrain[] = ['river', 'water'];
/** Open ground, trees or a road that earthworks can be dug across. */
const DIGGABLE: Terrain[] = ['plain', 'woods', 'corn', 'stubble', 'road'];
/** Open ground that spiked logs can be set on. */
const SPIKABLE: Terrain[] = ['plain', 'road'];

export const WORK_LABEL: Record<WorkKind, string> = { bridge: 'Lay bridge', burn: 'Burn bridge', dig: 'Dig in', mine: 'Fire mine', tend: 'Tend wounded', douse: 'Put out fire', dismount: 'Dismount', mount: 'Mount up', spike: 'Spiked Logs', clear: 'Clear logs' };

export const WORK_HELP: Record<WorkKind, string> = {
  bridge: 'Lay a pontoon bridge on the creek or deep water next to the engineers. Anyone can cross it from next turn. Wide water takes a bridge a tile at a time: drag over all of it, and they build it by themselves.',
  burn: 'Burn the bridge next to the engineers, so no one can cross there. It cannot have anyone on it.',
  dig: 'Dig earthworks here or next door, in fields, woods or across a road: 3 stars of cover, like a sunken road. Friends can be standing there.',
  mine: 'Light the fuse. The enemy on top of the mine is all but wiped out, those beside it are hurt, and all within 3 tiles are stunned: they cannot fire back, or do anything on their next turn. It leaves a deep crater, which is a bad place to stop.',
  tend: `Bring wounded men of a unit beside the ambulance back to the ranks: up to ${AID_STRENGTH / 10} health, never more than it started with. It must not have attacked this turn, and it rests until the next. An ambulance has supplies for ${Math.round(AID_SHARE * 100)}% of the health its army has brought to the field.`,
  douse: 'Put out a fire in the barracks, here or next door. Infantry and engineers can do it after moving. If too much burns at once, the fire reaches the powder magazine.',
  spike: 'Set logs with sharpened stakes on a free tile of field or road next door. Men on foot push through slowly and are hit 20% harder there, and horses, guns and wagons cannot cross: not the enemy\'s, and not yours.',
  clear: 'Clear away spiked logs next door, or where the engineers stand, whoever set them. The ground is as it was before.',
  dismount: 'Dismount and fight on foot from next turn: 3 tiles a turn, and able to take objectives, but with weaker hits than infantry. The unit is done for this turn.',
  mount: 'Back on the horses: from next turn the unit rides as cavalry again, and can no longer take objectives. It is done for this turn.',
};

/** Whether this unit can work this turn from `from`: engineers who have not moved and stay put. */
export function canWorkFrom(state: GameState, u: Unit, from: Point): boolean {
  return u.type === 'engineer' && !u.moved && !u.acted && from.x === u.x && from.y === u.y && !crabAlive(state);
}

/** Strength an ambulance could bring back in the whole battle: it grows as its side's reinforcements arrive. In whole health, as the player counts. */
export const aidTotal = (state: GameState, u: Unit): number => Math.round((AID_SHARE * state.fielded[u.side]) / 10) * 10;

/** Strength an ambulance still has supplies for. */
export const aidLeft = (state: GameState, u: Unit): number => Math.max(0, aidTotal(state, u) - (u.tended ?? 0));

/** Strength this unit would get back if the ambulance `u` tended it now; 0 if it cannot be tended. */
export const aidFor = (state: GameState, u: Unit, v: Unit): number =>
  fights(v) && !isBoat(v) && !v.fired && !v.stunned ? Math.max(0, Math.min(state.scenario.oldAid ? 10 : AID_STRENGTH, aidLeft(state, u), (v.start ?? 100) - v.hp)) : 0;

/** The units an ambulance could tend from `from`: it can move first, unlike engineers. */
function patients(state: GameState, u: Unit, from: Point): Point[] {
  if (u.type !== 'ambulance' || u.acted || !aidLeft(state, u) || crabAlive(state)) return [];
  return neighbors(state, from.x, from.y).filter((p) => {
    const v = unitAt(state, p.x, p.y);
    return !!v && v.side === u.side && aidFor(state, u, v) > 0;
  });
}

/** Whether this unit could get off its horses, or on them, at `at`: after moving too, and only where it can be both. */
const canChange = (state: GameState, u: Unit, at: Point, from: 'cavalry' | 'dismounted'): boolean =>
  u.type === from && !u.acted && hasRule(state, 'dismount') && !crabAlive(state) && (['cavalry', 'dismounted'] as const).every((t) => isFinite(TERRAIN[terrainAt(state, at.x, at.y)].cost[t]));

/** Whether this is infantry that can dig itself in without engineers (Scenario.allDig): it has to stay where it is, like them. */
const digsItself = (state: GameState, u: Unit, from: Point): boolean =>
  u.type === 'infantry' && state.turn >= (state.scenario.allDig ?? Infinity) && !u.moved && !u.acted && from.x === u.x && from.y === u.y && !crabAlive(state);

/** The tiles this unit could do this kind of work on from `from`. */
export function workTiles(state: GameState, u: Unit, from: Point, kind: WorkKind): Point[] {
  if (kind === 'tend') return patients(state, u, from);
  if (kind === 'dismount' || kind === 'mount') return canChange(state, u, from, kind === 'mount' ? 'dismounted' : 'cavalry') ? [from] : [];
  if (kind === 'douse') return crabAlive(state) ? [] : fireNear(state, u, from);
  if (kind === 'dig' && digsItself(state, u, from)) return worksHere(state, u, from, 'dig', from) ? [{ x: from.x, y: from.y }] : [];
  if (!canWorkFrom(state, u, from)) return [];
  if (kind !== 'mine' && kind !== 'bridge' && kind !== 'burn') return groundWork(state, u, from, kind).filter((p) => !ablazeAt(state, p));
  const around = neighbors(state, from.x, from.y);
  if (kind === 'bridge') return around.filter((p) => worksHere(state, u, from, kind, p)); // from dry land or a bridge, out over the water
  if (kind === 'mine') return mineReady(state, u.side) && from.x === state.scenario.mine!.from.x && from.y === state.scenario.mine!.from.y ? [from] : [];
  if (kind === 'burn') return around.filter((p) => terrainAt(state, p.x, p.y) === 'bridge' && !unitAt(state, p.x, p.y));
  return [];
}

/** Where engineers could set or clear logs, or dig. */
function groundWork(state: GameState, u: Unit, from: Point, kind: WorkKind): Point[] {
  const around = neighbors(state, from.x, from.y);
  if (kind === 'spike') return around.filter((p) => worksHere(state, u, from, kind, p));
  if (kind === 'clear') return [from, ...around].filter((p) => terrainAt(state, p.x, p.y) === 'spikes' && (unitAt(state, p.x, p.y)?.side ?? u.side) === u.side);
  return [from, ...around].filter((p) => worksHere(state, u, from, 'dig', p));
}

/** Work that can be ordered along a line (line.ts). */
export type LineWork = 'dig' | 'spike' | 'bridge';
const GROUND: Record<LineWork, Terrain[]> = { dig: DIGGABLE, spike: SPIKABLE, bridge: BRIDGEABLE };

/** Whether `p` can be dug, have logs set on it or be bridged, whoever is there. Nobody bridges a harbor under fire. */
export const couldWork = (state: GameState, kind: LineWork, p: Point): boolean => GROUND[kind].includes(terrainAt(state, p.x, p.y)) && !(kind === 'bridge' && state.scenario.barracks);

/** Whether engineers could dig, set logs or lay a bridge at `p` now, were they at `from`: logs and bridges need the place free, and trenches need it free of the enemy. */
export function worksHere(state: GameState, u: Unit, from: Point, kind: LineWork, p: Point): boolean {
  if (!couldWork(state, kind, p) || ablazeAt(state, p)) return false;
  const other = p.x === from.x && p.y === from.y ? u : unitAt(state, p.x, p.y);
  if (other?.id === u.id && (p.x !== from.x || p.y !== from.y)) return true; // where they stand now, once they have left
  return !other || (kind === 'dig' && other.side === u.side);
}

/** Whether a side's mine has yet to go off. */
export const mineReady = (state: GameState, side: Side): boolean => state.scenario.mine?.side === side && !state.works?.some((w) => w.terrain === 'crater');

/** The mine goes off: the pit, and what it does to everyone near. Returns the first tile's change, with who was hurt. */
function fireMine(state: GameState, u: Unit): Work {
  const { crater, side } = state.scenario.mine!;
  const pits: Work[] = crater.map((p) => ({ x: p.x, y: p.y, terrain: 'crater', was: terrainAt(state, p.x, p.y) }));
  for (const w of pits) setTerrain(state, w, 'crater');
  (state.works ??= []).push(...pits);
  u.acted = true;
  u.moved = true;
  state.log.push(`${u.name} fires the mine!`);
  const blast: NonNullable<Work['blast']> = [];
  for (const v of state.units) {
    const near = Math.min(...crater.map((p) => manhattan(p, v)));
    if (near <= BLAST_REACH && v.side !== side) v.stunned = true;
    const damage = Math.min(v.hp, near === 0 ? BLAST_DAMAGE : near === 1 ? BLAST_EDGE_DAMAGE : 0);
    if (!damage) continue;
    v.hp -= damage;
    if (v.side !== side) state.dealt[u.id] = (state.dealt[u.id] ?? 0) + damage;
    recordLoss(state, v.side, v.type, damage, v.hp <= 0);
    blast.push({ id: v.id, x: v.x, y: v.y, damage, destroyed: v.hp <= 0 });
  }
  state.units = state.units.filter((v) => v.hp > 0);
  checkVictory(state);
  return { ...pits[0], blast };
}

/** Every kind of work the unit could do from `from`, with its tiles. */
export function workOptions(state: GameState, u: Unit, from: Point): { kind: WorkKind; tiles: Point[] }[] {
  return (['douse', 'tend', 'mine', 'bridge', 'burn', 'dig', 'spike', 'clear', 'dismount', 'mount'] as WorkKind[]).map((kind) => ({ kind, tiles: workTiles(state, u, from, kind) })).filter((o) => o.tiles.length);
}

/** What a burned bridge leaves: deep water if it was laid on it or stands in it, else a creek. */
function underBridge(state: GameState, at: Point): Terrain {
  const laid = state.works?.filter((w) => w.x === at.x && w.y === at.y && w.terrain === 'bridge').pop();
  if (laid) return laid.was;
  const wide = neighbors(state, at.x, at.y).filter((p) => terrainAt(state, p.x, p.y) === 'water').length;
  return wide ? 'water' : 'river';
}

/** What was there before the spiked logs: fields, if they were on the map from the start. */
export const underLogs = (state: GameState, at: Point): Terrain => state.works?.filter((w) => w.x === at.x && w.y === at.y && w.terrain === 'spikes').pop()?.was ?? 'plain';

/** Change one tile. The terrain grid is replaced, not changed in place, so anything cached by it is worked out again. */
export function setTerrain(state: GameState, at: Point, t: Terrain): void {
  state.terrain = state.terrain.map((row, y) => (y === at.y ? row.map((c, x) => (x === at.x ? t : c)) : row));
}

/** An ambulance sees to a unit's wounded. The ground stays as it is, so this is not kept in state.works. */
function tend(state: GameState, u: Unit, v: Unit, ground: Terrain): Work {
  const healed = aidFor(state, u, v);
  v.hp += healed;
  // it rests for the turn, or a tended unit could go straight back into the fight
  v.acted = v.moved = true;
  u.acted = u.moved = true;
  u.tended = (u.tended ?? 0) + healed;
  state.log.push(`${u.name} tends ${v.name}: +${healed}`);
  return { x: v.x, y: v.y, terrain: ground, was: ground, healed };
}

/** Do the work, if it can be done. Returns the change, or null. */
export function doWork(state: GameState, u: Unit, kind: WorkKind, at: Point): Work | null {
  if (!inBounds(state, at.x, at.y) || !workTiles(state, u, { x: u.x, y: u.y }, kind).some((p) => p.x === at.x && p.y === at.y)) return null;
  if (kind === 'mine') return fireMine(state, u);
  const was = terrainAt(state, at.x, at.y);
  if (kind === 'dismount' || kind === 'mount') {
    u.type = kind === 'mount' ? 'cavalry' : 'dismounted';
    u.acted = u.moved = true;
    state.log.push(`${u.name} ${kind === 'mount' ? 'mounts up' : 'dismounts'}.`);
    return { x: at.x, y: at.y, terrain: was, was };
  }
  if (kind === 'douse') {
    // the ground stays as it is, so this is not kept in state.works
    state.blaze = blazing(state).filter((b) => b.x !== at.x || b.y !== at.y);
    u.acted = u.moved = true;
    state.log.push(`${u.name} puts out a fire.`);
    return { x: at.x, y: at.y, terrain: was, was };
  }
  if (kind === 'tend') return tend(state, u, unitAt(state, at.x, at.y)!, was);
  const work: Work =
    kind === 'bridge'
      ? { x: at.x, y: at.y, terrain: 'bridge', was, eastWest: at.y === u.y }
      : kind === 'burn'
        ? { x: at.x, y: at.y, terrain: underBridge(state, at), was }
        : { x: at.x, y: at.y, terrain: kind === 'spike' ? 'spikes' : kind === 'clear' ? underLogs(state, at) : 'works', was };
  setTerrain(state, at, work.terrain);
  (state.works ??= []).push(work);
  u.acted = true;
  u.moved = true;
  state.log.push(
    kind === 'bridge' ? `${u.name} lays a bridge.` : kind === 'burn' ? `${u.name} burns the bridge!` : kind === 'spike' ? `${u.name} sets spiked logs.` : kind === 'clear' ? `${u.name} clears the spiked logs.` : `${u.name} digs earthworks.`,
  );
  return work;
}

/** Put saved work back on a freshly made map. */
export function restoreWorks(state: GameState, works: Work[] | undefined): void {
  state.works = works?.map((w) => ({ ...w })) ?? [];
  for (const w of state.works) setTerrain(state, w, w.terrain);
}

/** Whether a bridge here was laid in the battle, and which way it runs. */
export function laidBridge(state: GameState, x: number, y: number): Work | undefined {
  return state.works?.filter((w) => w.x === x && w.y === y).pop()?.terrain === 'bridge'
    ? state.works.filter((w) => w.x === x && w.y === y).pop()
    : undefined;
}

/** A short stamp of the changes so far, so a picture of the map can be redrawn when it changes. */
export const worksStamp = (state: GameState): string =>
  state.works?.length ? `-w${[...state.works.map((w) => `${w.x},${w.y},${w.terrain}`).join()].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)}` : '';

/** Keys of tiles changed in the battle. */
export const workedTiles = (state: GameState): Set<string> => new Set((state.works ?? []).map((w) => key(w.x, w.y)));
