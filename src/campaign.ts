// Campaign progress, remembered in the browser when storage is available.

import { fights, ruleList, type AdvancedRule } from './engine/rules';
import type { GameState, Scenario, Side, UnitSpec, WinReason } from './engine/types';
import { lineageOf, MAX_STARS, STAR_DAMAGE } from './engine/veterans';
import { BATTLES } from './scenario/index';
import { getHistorical } from './ui/settings';

/** How a battle ended. Campaigns saved by older versions only know the winner. */
export interface BattleRecord {
  winner: Side;
  reason?: WinReason;
  /** The game's one-line account of the end, e.g. "Cemetery Hill has fallen." */
  detail?: string;
  turn?: number;
  /** Share of each army still standing, 0-1. */
  left?: Record<Side, number>;
}

export interface Campaign {
  /** The player's side, or null when the computer plays both. */
  side: Side | null;
  /** Results by battle id. The latest attempt counts. */
  results: Record<string, BattleRecord>;
  /** Every battle is fought until one army is destroyed. */
  annihilation: boolean;
  /** The advanced rules every battle of the campaign uses. */
  advanced: AdvancedRule[];
  /** Veteran brigades: stars earned, by lineage (veterans.ts). */
  veterans: Record<string, number>;
  /** What changed for the veterans in the battle fought last. */
  veteranNews: VeteranNews[];
  /** Battle ids in the order they were last fought, the latest at the end. */
  order: string[];
}

export interface VeteranNews {
  /** Lineage, e.g. "union:Iron Brigade". */
  lineage: string;
  /** Stars now; 0 when the brigade was destroyed and lost the ones it had. */
  stars: number;
}

/** Campaign points for each battle. */
export const WIN_POINTS = 3;
export const LOSS_POINTS = 1;

const KEY = 'uncivil.campaign';
const other = (s: Side): Side => (s === 'union' ? 'confederate' : 'union');
const isSide = (s: unknown): s is Side => s === 'union' || s === 'confederate';
let campaign: Campaign | null = null;

try {
  campaign = load(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
} catch {
  /* storage unavailable or damaged: no campaign */
}

function load(c: (Partial<Campaign> & { won?: Record<string, boolean> }) | null): Campaign | null {
  if (!c || !(c.side === null || isSide(c.side))) return null;
  const results: Record<string, BattleRecord> = {};
  for (const [id, r] of Object.entries(c.results ?? {})) if (isSide(r?.winner)) results[id] = r;
  // older versions saved only whether the player won
  if (c.side && !c.results) for (const [id, won] of Object.entries(c.won ?? {})) results[id] = { winner: won ? c.side : other(c.side) };
  const veterans: Record<string, number> = {};
  for (const [k, n] of Object.entries(c.veterans ?? {})) if (typeof n === 'number' && n > 0) veterans[k] = Math.min(MAX_STARS, Math.round(n));
  const veteranNews = Array.isArray(c.veteranNews) ? c.veteranNews.filter((v) => typeof v?.lineage === 'string' && typeof v.stars === 'number') : [];
  const order = Array.isArray(c.order) ? c.order.filter((id) => typeof id === 'string' && !!results[id]) : [];
  return { side: c.side, results, annihilation: c.annihilation === true, advanced: ruleList(c.advanced), veterans, veteranNews, order };
}

function save() {
  try {
    if (campaign) localStorage.setItem(KEY, JSON.stringify(campaign));
    else localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export const getCampaign = (): Campaign | null => campaign;

/** The campaign as it is saved, for a save file. */
export const savedCampaign = (): unknown => (campaign ? JSON.parse(JSON.stringify(campaign)) : null);

/** Put in place a campaign from a save file, or none. Anything damaged is dropped, as when loading. */
export function replaceCampaign(saved: unknown) {
  try {
    campaign = load(saved as Parameters<typeof load>[0]);
  } catch {
    campaign = null;
  }
  save();
}

export function startCampaign(side: Side | null, annihilation: boolean, advanced: AdvancedRule[] = []) {
  campaign = { side, results: {}, annihilation, advanced, veterans: {}, veteranNews: [], order: [] };
  save();
}

export function endCampaign() {
  campaign = null;
  save();
}

/** Whether the campaign uses one of the campaign rules. */
export const campaignRule = (c: Campaign, rule: AdvancedRule): boolean => c.advanced.includes(rule);

/** Note how a battle of the campaign ended, and what it did to the veterans. `state` is the battle as it ended. */
export function recordBattle(id: string, result: BattleRecord, state?: GameState) {
  if (!campaign) return;
  campaign.results[id] = result;
  campaign.order = [...campaign.order.filter((b) => b !== id), id];
  if (state && campaignRule(campaign, 'veterans')) campaign.veteranNews = updateVeterans(campaign, state);
  save();
}

/** The lineages of every unit that fought in a battle: there from the start, or arrived by its end. */
function lineagesIn(scenario: Scenario, byTurn = Infinity): Set<string> {
  const specs = [...scenario.units, ...scenario.reinforcements.filter((r) => r.turn <= byTurn).flatMap((r) => r.units)];
  return new Set(specs.map((u) => lineageOf({ side: u.side, name: u.name, type: u.type })).filter((k): k is string => !!k));
}

/** Lineages that fight in more than one battle: the only ones whose stars can ever count. */
const RECURRING: Set<string> = (() => {
  const count = new Map<string, number>();
  for (const b of BATTLES) if (!b.tutorial) for (const k of lineagesIn(b)) count.set(k, (count.get(k) ?? 0) + 1);
  return new Set([...count].filter(([, n]) => n > 1).map(([k]) => k));
})();

/**
 * A star for each brigade that came through the battle after taking STAR_DAMAGE off the enemy, and none left
 * for one destroyed. Returns what changed.
 */
function updateVeterans(c: Campaign, state: GameState): VeteranNews[] {
  const news: VeteranNews[] = [];
  const dealt = new Map<string, number>();
  for (const u of state.units) {
    const k = lineageOf(u);
    if (k) dealt.set(k, (dealt.get(k) ?? 0) + (u.dealt ?? 0));
  }
  const away = state.scenario.units.concat(state.scenario.reinforcements.flatMap((r) => r.units)).filter((u) => state.escaped.includes(u.id));
  for (const u of away) {
    const k = lineageOf({ side: u.side, name: u.name, type: u.type });
    if (k && !dealt.has(k)) dealt.set(k, 0);
  }
  for (const k of lineagesIn(state.scenario, state.turn)) {
    if (!RECURRING.has(k)) continue;
    const had = c.veterans[k] ?? 0;
    const done = dealt.get(k);
    if (done === undefined) {
      if (had) news.push({ lineage: k, stars: 0 });
      delete c.veterans[k];
    } else if (done >= STAR_DAMAGE && had < MAX_STARS) {
      c.veterans[k] = had + 1;
      news.push({ lineage: k, stars: had + 1 });
    }
  }
  return news;
}

/** The veterans that fight in a battle, with their stars. */
export function veteransIn(c: Campaign, battle: Scenario): Record<string, number> {
  if (!campaignRule(c, 'veterans')) return {};
  const out: Record<string, number> = {};
  for (const k of lineagesIn(battle)) if (c.veterans[k]) out[k] = c.veterans[k];
  return out;
}

/** The next battle not yet fought, or null when they all have been. */
export const nextBattle = (c: Campaign): Scenario | null => BATTLES.find((b) => !c.results[b.id]) ?? null;

export type Theater = 'East' | 'West';

/** The battles fought in the West, between the Appalachians and the Mississippi and beyond. The rest are in the East. */
const WEST = new Set([
  'wilsons-creek-1861',
  'fort-donelson-1862',
  'shiloh-1862',
  'perryville-1862',
  'stones-river-1862',
  'champion-hill-1863',
  'chickamauga-1863',
  'chattanooga-1863',
  'atlanta-1864',
  'franklin-1864',
  'nashville-1864',
]);

export const theaterOf = (b: Scenario): Theater => (WEST.has(b.id) ? 'West' : 'East');

/**
 * The battles that may be fought next, in date order: with Choose your next battle, the next in each theater;
 * otherwise just the next. Empty when every battle has been fought.
 */
export function openBattles(c: Campaign): Scenario[] {
  if (!campaignRule(c, 'choose')) {
    const next = nextBattle(c);
    return next ? [next] : [];
  }
  const open = (['East', 'West'] as Theater[]).map((t) => BATTLES.find((b) => theaterOf(b) === t && !c.results[b.id])).filter((b): b is Scenario => !!b);
  return open.sort((a, b) => BATTLES.indexOf(a) - BATTLES.indexOf(b));
}

/** Losses carry over: the share of an army's losses still missing at its next battle, and the least it starts with. */
export const WEAR = 0.5;
export const MIN_READY = 0.6;

/**
 * With Losses carry over: the strength each army starts a battle with, as a share of full, after the battle
 * before it in the same theater, and that battle. Null without the rule or a battle before it.
 */
export function readiness(c: Campaign, battle: Scenario): { ready: Record<Side, number>; after: Scenario } | null {
  if (!campaignRule(c, 'attrition')) return null;
  const at = BATTLES.findIndex((b) => b.id === battle.id); // by id: a battle being fought is a copy
  const after = BATTLES.slice(0, Math.max(0, at))
    .reverse()
    .find((b) => theaterOf(b) === theaterOf(battle) && c.results[b.id]?.left);
  const left = after && c.results[after.id].left;
  if (!after || !left) return null;
  const ready = (s: Side) => Math.max(MIN_READY, 1 - WEAR * (1 - left[s]));
  return { ready: { union: ready('union'), confederate: ready('confederate') }, after };
}

/** The battle as a campaign fights it: with Losses carry over, the units there at the start are worn down. */
export function wornScenario(c: Campaign, battle: Scenario): Scenario {
  const worn = readiness(c, battle);
  if (!worn) return battle;
  const units = battle.units.map((u) => (fights(u) ? { ...u, hp: Math.max(10, Math.round((u.hp ?? 100) * worn.ready[u.side])) } : u));
  return { ...battle, units };
}

/** The battle fought last, or for campaigns saved before the order was kept, the one before `next` by date. */
export function lastFought(c: Campaign, next: Scenario): Scenario | null {
  const id = c.order.at(-1);
  const last = id ? BATTLES.find((b) => b.id === id) : BATTLES[BATTLES.indexOf(next) - 1];
  return last && c.results[last.id] ? last : null;
}

export const victories = (c: Campaign, side: Side): number => BATTLES.filter((b) => c.results[b.id]?.winner === side).length;

export const pointsFor = (r: BattleRecord, side: Side): number => (r.winner === side ? WIN_POINTS : LOSS_POINTS);

export interface Standing {
  points: Record<Side, number>;
  /** Average share of the army left after each battle, if every result has it. */
  left: Record<Side, number> | null;
  /** Ahead on points or, if level, with more of its army left. Null for a draw. */
  winner: Side | null;
  tieBroken: boolean;
}

export function standing(c: Campaign): Standing {
  const results = BATTLES.map((b) => c.results[b.id]).filter((r) => !!r);
  const points = { union: 0, confederate: 0 };
  const sum = { union: 0, confederate: 0 };
  for (const side of ['union', 'confederate'] as Side[])
    for (const r of results) {
      points[side] += pointsFor(r, side);
      sum[side] += r.left?.[side] ?? 0;
    }
  const n = results.length;
  const left = n && results.every((r) => r.left) ? { union: sum.union / n, confederate: sum.confederate / n } : null;
  const ahead = (v: Record<Side, number>): Side | null => (v.union > v.confederate ? 'union' : v.confederate > v.union ? 'confederate' : null);
  const onPoints = ahead(points);
  const winner = onPoints ?? (left && ahead(left));
  return { points, left, winner, tieBroken: !onPoints && !!winner };
}

/** The extra unit that a side brings to `battle` for winning the one before it. A historical replay has none. */
export function campaignEdge(c: Campaign, battle: Scenario): { side: Side; text: string; unit: UnitSpec } | null {
  const before = BATTLES[BATTLES.findIndex((b) => b.id === battle.id) - 1];
  const side = before && c.results[before.id]?.winner;
  if (!side || !battle.edge) return null;
  if (c.side ? c.side !== side : getHistorical()) return null;
  return { side, ...battle.edge[side] };
}
