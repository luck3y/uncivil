// Campaign progress, remembered in the browser when storage is available.

import { own } from './profiles';
import { commanderOf } from './engine/bonus';
import { dueTurn, fights, ruleList, type AdvancedRule } from './engine/rules';
import type { Career, GameState, Scenario, Side, Unit, UnitSpec, WinReason } from './engine/types';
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
  /** Generals' careers: each commander's standing, -4 to 4, by character id. */
  merit: Record<string, number>;
  /** Commanders whose standing changed in the battle fought last. */
  careerNews: CareerNews[];
  /** The veterans and careers as they were before the battle fought last, for when it is fought again. */
  before?: { battle: string; veterans: Record<string, number>; merit: Record<string, number> };
}

export interface CareerNews {
  id: string;
  name: string;
  side: Side;
  /** Their standing now; null when back to neither. */
  career: Career | null;
  battle: string;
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

/** Generals' careers: the standing from which a commander is promoted, or relieved, and the most either way. */
export const PROMOTED_AT = 3;
export const MERIT_MAX = 4;

const KEY = 'uncivil.campaign';
const other = (s: Side): Side => (s === 'union' ? 'confederate' : 'union');
const isSide = (s: unknown): s is Side => s === 'union' || s === 'confederate';
let campaign: Campaign | null = null;

try {
  campaign = load(JSON.parse(localStorage.getItem(own(KEY)) ?? 'null'));
} catch {
  /* storage unavailable or damaged: no campaign */
}

/** Stars, or standings, out of a save: whole numbers from `min` to `max`, without anything damaged. */
function tallies(saved: unknown, min: number, max: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, n] of Object.entries(saved ?? {})) if (typeof n === 'number' && Number.isFinite(n)) out[k] = Math.max(min, Math.min(max, Math.round(n)));
  return out;
}

function load(c: (Partial<Campaign> & { won?: Record<string, boolean> }) | null): Campaign | null {
  if (!c || !(c.side === null || isSide(c.side))) return null;
  const results: Record<string, BattleRecord> = {};
  for (const [id, r] of Object.entries(c.results ?? {})) if (isSide(r?.winner)) results[id] = r;
  // older versions saved only whether the player won
  if (c.side && !c.results) for (const [id, won] of Object.entries(c.won ?? {})) results[id] = { winner: won ? c.side : other(c.side) };
  const stars = (saved: unknown) => Object.fromEntries(Object.entries(tallies(saved, 0, MAX_STARS)).filter(([, n]) => n > 0));
  const veterans = stars(c.veterans);
  const veteranNews = Array.isArray(c.veteranNews) ? c.veteranNews.filter((v) => typeof v?.lineage === 'string' && typeof v.stars === 'number') : [];
  const order = Array.isArray(c.order) ? c.order.filter((id) => typeof id === 'string' && !!results[id]) : [];
  const merit = tallies(c.merit, -MERIT_MAX, MERIT_MAX);
  const before = typeof c.before?.battle === 'string' && results[c.before.battle] ? { battle: c.before.battle, veterans: stars(c.before.veterans), merit: tallies(c.before.merit, -MERIT_MAX, MERIT_MAX) } : undefined;
  const careerNews = Array.isArray(c.careerNews) ? c.careerNews.filter((v) => typeof v?.id === 'string' && typeof v.name === 'string' && isSide(v.side)) : [];
  return { side: c.side, results, annihilation: c.annihilation === true, advanced: ruleList(c.advanced), veterans, veteranNews, order, merit, careerNews, before };
}

function save() {
  try {
    if (campaign) localStorage.setItem(own(KEY), JSON.stringify(campaign));
    else localStorage.removeItem(own(KEY));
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

/** Take up the campaign of whoever is playing now. */
export function reloadCampaign() {
  let saved: unknown = null;
  try {
    saved = JSON.parse(localStorage.getItem(own(KEY)) ?? 'null');
  } catch {
    /* damaged: no campaign */
  }
  replaceCampaign(saved);
}

export function startCampaign(side: Side | null, annihilation: boolean, advanced: AdvancedRule[] = []) {
  campaign = { side, results: {}, annihilation, advanced, veterans: {}, veteranNews: [], order: [], merit: {}, careerNews: [] };
  save();
}

export function endCampaign() {
  campaign = null;
  save();
}

/** Whether the campaign uses one of the campaign rules. */
export const campaignRule = (c: Campaign, rule: AdvancedRule): boolean => c.advanced.includes(rule);

/**
 * Note how a battle of the campaign ended, and what it did to the veterans and the generals. `state` is the battle
 * as it ended. The battle fought last can be fought again as if the first time had not happened. An older one fought
 * again only changes its result: its brigades and generals have been through other battles since.
 */
export function recordBattle(id: string, result: BattleRecord, state?: GameState) {
  if (!campaign) return;
  const again = !!campaign.results[id];
  campaign.results[id] = result;
  if (again && campaign.order.at(-1) !== id) return save();
  if (again && campaign.before?.battle === id) {
    campaign.veterans = { ...campaign.before.veterans };
    campaign.merit = { ...campaign.before.merit };
  } else if (again) return save(); // a campaign from before this was kept: what it did can't be undone, so it isn't done twice
  else campaign.before = { battle: id, veterans: { ...campaign.veterans }, merit: { ...campaign.merit } };
  if (!again) campaign.order = [...campaign.order, id];
  if (state && campaignRule(campaign, 'veterans')) campaign.veteranNews = updateVeterans(campaign, state);
  if (state && campaignRule(campaign, 'generals')) campaign.careerNews = updateCareers(campaign, state);
  save();
}

/** The lineages of every unit that fought in a battle: there from the start, or arrived by its end. */
function lineagesIn(scenario: Scenario, state?: GameState): Set<string> {
  const specs = [...scenario.units, ...scenario.reinforcements.filter((r) => !state || dueTurn(state, r) <= state.turn).flatMap((r) => r.units)];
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
    if (k) dealt.set(k, (dealt.get(k) ?? 0) + (state.dealt[u.id] ?? 0));
  }
  const away = state.scenario.units.concat(state.scenario.reinforcements.flatMap((r) => r.units)).filter((u) => state.escaped.includes(u.id));
  for (const u of away) {
    const k = lineageOf({ side: u.side, name: u.name, type: u.type });
    if (k) dealt.set(k, (dealt.get(k) ?? 0) + (state.dealt[u.id] ?? 0));
  }
  for (const k of lineagesIn(state.scenario, state)) {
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

/** Commanders who lead in more than one battle: the only ones a career can follow. */
const CAREERS: Set<string> = (() => {
  const count = new Map<string, number>();
  for (const b of BATTLES) if (!b.tutorial) for (const ch of b.characters) if (ch.side !== 'neutral') count.set(ch.id, (count.get(ch.id) ?? 0) + 1);
  return new Set([...count].filter(([, n]) => n > 1).map(([k]) => k));
})();

export const careerOf = (merit: number): Career | null => (merit >= PROMOTED_AT ? 'promoted' : merit <= -PROMOTED_AT ? 'relieved' : null);

/**
 * Judge every commander with a career who led units in the battle: a point up if their side won, down if it
 * lost, and another up if their units took more off the enemy than they lost, down if not. Returns whose
 * standing changed.
 */
function updateCareers(c: Campaign, state: GameState): CareerNews[] {
  const sc = state.scenario;
  const specs = [...sc.units, ...sc.reinforcements.filter((r) => dueTurn(state, r) <= state.turn).flatMap((r) => r.units)];
  const tally = new Map<string, { ch: Scenario['characters'][number]; net: number }>();
  for (const spec of specs) {
    if (!fights(spec)) continue;
    const ch = commanderOf(state, { ...spec, hp: spec.hp ?? 100 } as Unit);
    if (!ch || ch.side === 'neutral' || !CAREERS.has(ch.id)) continue;
    const now = state.units.find((u) => u.id === spec.id);
    const end = now ? now.hp : state.escaped.includes(spec.id) ? (spec.hp ?? 100) : 0;
    const t = tally.get(ch.id) ?? { ch, net: 0 };
    t.net += (state.dealt[spec.id] ?? 0) - ((spec.hp ?? 100) - end);
    tally.set(ch.id, t);
  }
  const news: CareerNews[] = [];
  for (const { ch, net } of tally.values()) {
    const side = ch.side as Side;
    const had = c.merit[ch.id] ?? 0;
    const merit = Math.max(-MERIT_MAX, Math.min(MERIT_MAX, had + (state.result?.winner === side ? 1 : -1) + (net >= 0 ? 1 : -1)));
    c.merit[ch.id] = merit;
    if (careerOf(merit) !== careerOf(had)) news.push({ id: ch.id, name: ch.name, side, career: careerOf(merit), battle: sc.title });
  }
  return news;
}

/** The commanders in a battle who have been promoted or relieved. */
export function careersIn(c: Campaign, battle: Scenario): Record<string, Career> {
  if (!campaignRule(c, 'generals')) return {};
  const out: Record<string, Career> = {};
  for (const ch of battle.characters) {
    const career = careerOf(c.merit[ch.id] ?? 0);
    if (career) out[ch.id] = career;
  }
  return out;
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
  'fort-henry-1862',
  'fort-donelson-1862',
  'pea-ridge-1862',
  'glorieta-1862',
  'island-10-1862',
  'shiloh-1862',
  'new-orleans-1862',
  'plum-point-1862',
  'memphis-1862',
  'iuka-1862',
  'corinth-1862',
  'perryville-1862',
  'stones-river-1862',
  'galveston-1863',
  'champion-hill-1863',
  'vicksburg-1863',
  'port-hudson-1863',
  'chickamauga-1863',
  'chattanooga-1863',
  'fort-sanders-1863',
  'kennesaw-1864',
  'atlanta-1864',
  'mobile-bay-1864',
  'franklin-1864',
  'nashville-1864',
  'bentonville-1865',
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

/**
 * The battle whose winner is rewarded in `battle`: the one before it by date or, with Choose your next battle, the one
 * fought just before it.
 */
function rewardedFor(c: Campaign, battle: Scenario): Scenario | undefined {
  const byDate = BATTLES[BATTLES.findIndex((b) => b.id === battle.id) - 1];
  if (!campaignRule(c, 'choose')) return byDate;
  const at = c.order.indexOf(battle.id);
  const id = (at < 0 ? c.order : c.order.slice(0, at)).at(-1);
  return id ? BATTLES.find((b) => b.id === id) : at < 0 ? byDate : undefined;
}

/** With Choose your next battle, the calendar can jump: a line that says so when `next` is not the next by date. */
export function calendarNote(c: Campaign, next: Scenario): string {
  const at = BATTLES.indexOf(next);
  const there = theaterOf(next);
  const other: Theater = there === 'East' ? 'West' : 'East';
  if (BATTLES.some((b, i) => i > at && c.results[b.id])) return `The calendar goes back to ${next.date}, in the ${there}, where the war has some catching up to do.`;
  if (BATTLES.some((b, i) => i < at && !c.results[b.id])) return `The calendar moves on to ${next.date}, in the ${there}. The ${other} can catch up later.`;
  return '';
}

/** The extra unit that a side brings to `battle` for winning the one before it. A historical replay has none. */
export function campaignEdge(c: Campaign, battle: Scenario): { side: Side; text: string; unit: UnitSpec } | null {
  const before = rewardedFor(c, battle);
  const side = before && c.results[before.id]?.winner;
  if (!side || !battle.edge) return null;
  if (c.side ? c.side !== side : getHistorical()) return null;
  const edge = battle.edge[side];
  // its text tells of the battle before by date: after another, a plainer one
  const written = BATTLES[BATTLES.findIndex((b) => b.id === battle.id) - 1] === before;
  return { side, unit: edge.unit, text: written ? edge.text : `Your win at ${before.title} means that more men can be spared: ${edge.unit.name} joins you here.` };
}
