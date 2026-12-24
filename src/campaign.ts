// Campaign progress, remembered in the browser when storage is available.

import { hasPlayed, own } from './profiles';
import { commanderOf } from './engine/bonus';
import { dueTurn, fights, GAME_NEWS, RULE_NEWS, ruleList, type AdvancedRule } from './engine/rules';
import type { Career, GameState, Scenario, Side, Unit, UnitSpec, WinReason } from './engine/types';
import { lineageOf, MAX_STARS, STAR_DAMAGE } from './engine/veterans';
import { BATTLES } from './scenario/index';
import { battlesIn, planOf, PLANS, WAR, WAR_ORDER, whenFought } from './scenario/campaigns';
import { getAdvanced, getHistorical } from './ui/settings';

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
  /** Which campaign it is: a plan's id (scenario/campaigns.ts). */
  plan: string;
  /** The player's side, or null when the computer plays both. */
  side: Side | null;
  /** Results by battle id. The latest attempt counts. */
  results: Record<string, BattleRecord>;
  /** Every battle is fought until one army is destroyed. */
  annihilation: boolean;
  /** The advanced rules every battle of the campaign uses. */
  advanced: AdvancedRule[];
  /** Rules the player turned off during the campaign. */
  turnedOff?: AdvancedRule[];
  /** The latest of RULE_NEWS that was out when it began, or that the player has answered. */
  news?: string;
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
/** Every campaign begun, by plan, the one being played, and the plans that have been finished at least once. The whole war is there with the side led in it too, as "war:union". */
let all: Record<string, Campaign> = {};
let current = WAR;
let done: string[] = [];
/** Whose whole war is being fought, if any, and whether the player leads that side or watches. The war itself is that side's campaigns. */
export interface March {
  side: Side;
  lead: boolean;
}
let march: March | null = null;

/** Stars, or standings, out of a save: whole numbers from `min` to `max`, without anything damaged. */
function tallies(saved: unknown, min: number, max: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, n] of Object.entries(saved ?? {})) if (typeof n === 'number' && Number.isFinite(n)) out[k] = Math.max(min, Math.min(max, Math.round(n)));
  return out;
}

type Saved = { current?: unknown; done?: unknown; march?: unknown; all?: Record<string, Parameters<typeof load>[0]> };

/** The campaigns in a save. Before there were several, it was one campaign through the whole war. */
export function readCampaigns(saved: unknown): { all: Record<string, Campaign>; current: string; done: string[]; march: March | null } {
  const s = (saved && typeof saved === 'object' ? saved : {}) as Saved;
  const from = s.all && typeof s.all === 'object' ? s.all : { [WAR]: saved as Parameters<typeof load>[0] };
  const out: Record<string, Campaign> = {};
  for (const { id } of PLANS) {
    const c = load(from[id] ?? null, id);
    if (c) out[id] = c;
  }
  const finished = Array.isArray(s.done) ? s.done : [];
  const m = s.march as Partial<March> | null | undefined;
  return { march: m && typeof m === 'object' && isSide(m.side) ? { side: m.side, lead: m.lead !== false } : null, all: out, current: typeof s.current === 'string' ? planOf(s.current).id : WAR, done: [...PLANS.map((p) => p.id).filter((id) => finished.includes(id) || (out[id] && !nextBattle(out[id]))), ...(['union', 'confederate'] as Side[]).filter((s) => finished.includes(`${WAR}:${s}`) || (out[WAR]?.side === s && !nextBattle(out[WAR]))).map((s) => `${WAR}:${s}`)] };
}

function loadAll(saved: unknown) {
  ({ all, current, done, march } = readCampaigns(saved));
}

function load(c: (Partial<Campaign> & { won?: Record<string, boolean> }) | null, plan: string): Campaign | null {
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
  return { plan, side: c.side, results, annihilation: c.annihilation === true, advanced: ruleList(c.advanced), turnedOff: ruleList(c.turnedOff), news: typeof c.news === 'string' ? c.news : undefined, veterans, veteranNews, order, merit, careerNews, before };
}

const saving = () => ({ current, done, all, ...(march ? { march } : {}) });

function save() {
  try {
    if (Object.keys(all).length || done.length) localStorage.setItem(own(KEY), JSON.stringify(saving()));
    else localStorage.removeItem(own(KEY));
  } catch {
    /* ignore */
  }
}

/** The campaign being played, or null. */
export const getCampaign = (): Campaign | null => all[current] ?? null;
export const campaignOf = (plan: string): Campaign | null => all[plan] ?? null;
export const campaigns = (): Campaign[] => PLANS.map((p) => all[p.id]).filter((c) => !!c);

/** Go over to another campaign. The one left stays as it is. */
export function chooseCampaign(plan: string) {
  current = planOf(plan).id;
  save();
}

/** The campaign that must be finished before this one opens, or null when it is open. One begun stays open, and Unlock all campaigns opens them all. */
export function lockedBy(plan: string): string | null {
  const { after } = planOf(plan);
  return after && !all[plan] && !done.includes(after) && !getAdvanced().includes('unlocked') ? after : null;
}

/** Whether every battle of a campaign has been fought at least once, leading `side`. */
export const finishedAs = (plan: string, side: Side): boolean => (plan === WAR ? done.includes(`${WAR}:${side}`) || WAR_ORDER[side].every((id) => done.includes(id)) : planOf(plan).side === side && done.includes(plan));

/** The side whose campaigns a campaign belongs with. The whole war goes with the side led in it. */
export const planSide = (c: Campaign | null): Side => (c && (planOf(c.plan).side ?? c.side)) || 'union';

/** The next campaign in a side's story that has not been finished, among those that are open. */
export const nextPlan = (side: Side): string | null => PLANS.find((p) => p.side === side && !p.aside && !done.includes(p.id) && !lockedBy(p.id))?.id ?? null;

/** The whole war being fought, if there is one. */
export const marching = (): March | null => march;

/** Fight the whole war as `side`, or watch it being fought. */
export function takeUpWar(side: Side, lead: boolean) {
  march = { side, lead };
  save();
}

/** Whether a campaign is part of the whole war being fought. */
export const inMarch = (plan: string): boolean => !!march && planOf(plan).side === march.side;

/** The campaign that a side's whole war has come to, and its number in it: the first that is not finished. Null when they all are. */
export function warStep(side: Side): { plan: string; at: number } | null {
  const i = WAR_ORDER[side].findIndex((id) => !all[id] || nextBattle(all[id]));
  return i < 0 ? null : { plan: WAR_ORDER[side][i], at: i + 1 };
}

/** All of a side's campaigns so far as if they were one, to show the war and to count its points. Null when none has been begun. */
export function warSoFar(side: Side): Campaign | null {
  const parts = WAR_ORDER[side].map((id) => all[id]).filter((c) => !!c);
  if (!parts.length) return null;
  return {
    plan: WAR,
    side: march?.side === side && !march.lead ? null : side,
    results: Object.assign({}, ...parts.map((c) => c.results)) as Campaign['results'],
    order: parts.flatMap((c) => c.order),
    annihilation: false,
    advanced: [],
    veterans: {},
    veteranNews: [],
    merit: {},
    careerNews: [],
  };
}

/** Forget all of a side's campaigns, to fight its whole war afresh. Medals, and what they have opened, are kept. */
export function restartWar(side: Side) {
  for (const id of WAR_ORDER[side]) delete all[id];
  if (march?.side === side) march = null;
  save();
}

/** The battles of a campaign, by date. */
export const battlesOf = (c: Campaign): Scenario[] => battlesIn(c.plan);

/** The campaigns as they are saved, for a save file. */
export const savedCampaign = (): unknown => (Object.keys(all).length || done.length ? JSON.parse(JSON.stringify(saving())) : null);

/** Put in place the campaigns from a save file, or none. Anything damaged is dropped, as when loading. */
export function replaceCampaign(saved: unknown) {
  try {
    loadAll(saved);
  } catch {
    all = {};
    done = [];
    march = null;
    current = WAR;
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

/** Another tab has saved the campaigns: take them up here, or this tab's next save would undo what was done there. */
export function campaignSavedElsewhere(key: string | null, saved: string | null) {
  if (key !== own(KEY)) return;
  try {
    loadAll(JSON.parse(saved ?? 'null'));
  } catch {
    /* damaged: go on with what is here */
  }
}

export function startCampaign(plan: string, side: Side | null, annihilation: boolean, advanced: AdvancedRule[] = []) {
  current = plan;
  all[plan] = { plan, side, results: {}, annihilation, advanced, news: RULE_NEWS.at(-1)?.id, veterans: {}, veteranNews: [], order: [], merit: {}, careerNews: [] };
  save();
}

/** Turn a rule on or off for the campaign being played, from its next battle on. */
export function setCampaignRule(rule: AdvancedRule, on: boolean) {
  const c = getCampaign();
  if (!c) return;
  c.advanced = ruleList(on ? [...c.advanced, rule] : c.advanced.filter((r) => r !== rule));
  c.turnedOff = ruleList(on ? c.turnedOff?.filter((r) => r !== rule) : [...(c.turnedOff ?? []), rule]);
  save();
}

const TOLD_KEY = 'uncivil.told';

/** Which of RULE_NEWS and GAME_NEWS whoever is playing has been told about. */
function told(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(own(TOLD_KEY)) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/** The rules made standard since a campaign began that it goes without, though nobody turned them off. */
function missing(c: Campaign, seen: string[]): AdvancedRule[] {
  const from = RULE_NEWS.findIndex((n) => n.id === c.news) + 1;
  const rules = RULE_NEWS.slice(from).filter((n) => !seen.includes(n.id)).flatMap((n) => n.rules);
  return rules.filter((r) => !c.advanced.includes(r) && !c.turnedOff?.includes(r));
}

const underWay = () => campaigns().filter((c) => nextBattle(c));

/** Everything there is to tell has been told. */
function allTold() {
  try {
    localStorage.setItem(own(TOLD_KEY), JSON.stringify([...RULE_NEWS, ...GAME_NEWS].map((n) => n.id)));
  } catch {
    /* ignore */
  }
}

/**
 * Rules to suggest for campaigns under way, the names of those campaigns, and other changes to tell about. Null when
 * there is nothing to tell, or it has been told. To someone who has never played, nothing is a change.
 */
export function ruleNews(): { rules: AdvancedRule[]; names: string[]; changes: { name: string; text: string }[] } | null {
  if (!hasPlayed()) {
    allTold();
    return null;
  }
  const seen = told();
  const changes = GAME_NEWS.filter((n) => !seen.includes(n.id));
  const behind = underWay().filter((c) => missing(c, seen).length);
  return behind.length || changes.length ? { rules: ruleList(behind.flatMap((c) => missing(c, seen))), names: behind.map((c) => planOf(c.plan).name), changes } : null;
}

/** The player's answer to that: turn the rules on in those campaigns, or not. It is not asked again. */
export function answerRuleNews(on: boolean) {
  const seen = told();
  for (const c of underWay()) if (on) c.advanced = ruleList([...c.advanced, ...missing(c, seen)]);
  for (const c of campaigns()) c.news = RULE_NEWS.at(-1)?.id;
  save();
  allTold();
}

/** Forget the campaign being played. */
export function endCampaign() {
  delete all[current];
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
  const campaign = getCampaign();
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
  if (!nextBattle(campaign)) done = [...new Set([...done, campaign.plan, ...(campaign.plan === WAR && campaign.side ? [`${WAR}:${campaign.side}`] : [])])];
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
export const nextBattle = (c: Campaign): Scenario | null => battlesOf(c).find((b) => !c.results[b.id]) ?? null;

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
  'jonesborough-1864',
  'prairie-grove-1862',
  'westport-1864',
  'resaca-1864',
  'franklin-1864',
  'nashville-1864',
  'bentonville-1865',
]);

export const theaterOf = (b: Scenario): Theater => (WEST.has(b.id) ? 'West' : 'East');

/**
 * The battles that may be fought next, in date order: the next in each theater, for a campaign that has battles in both.
 * Empty when every battle has been fought.
 */
export const openBattles = (c: Campaign): Scenario[] => openIn(c.plan, c.results);

/** The same for any campaign, begun or not. An army's campaign that begins at Fort Sumter always begins there: it is the first shot of the war. */
export function openIn(plan: string, results: Campaign['results']): Scenario[] {
  const left = battlesIn(plan).filter((b) => !results[b.id]);
  if (plan !== WAR && left[0]?.id === 'fort-sumter-1861') return left.slice(0, 1);
  const open = (['East', 'West'] as Theater[]).map((t) => left.find((b) => theaterOf(b) === t)).filter((b): b is Scenario => !!b);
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
  const mine = battlesOf(c);
  const at = mine.findIndex((b) => b.id === battle.id); // by id: a battle being fought is a copy
  const after = mine.slice(0, Math.max(0, at))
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
  const mine = battlesOf(c);
  const last = id ? mine.find((b) => b.id === id) : mine[mine.indexOf(next) - 1];
  return last && c.results[last.id] ? last : null;
}

export const victories = (c: Campaign, side: Side): number => battlesOf(c).filter((b) => c.results[b.id]?.winner === side).length;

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
  const results = battlesOf(c).map((b) => c.results[b.id]).filter((r) => !!r);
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
 * The battle whose winner is rewarded in `battle`: the one fought just before it, or
 * the one before it by date in a campaign from before that was kept.
 */
function rewardedFor(c: Campaign, battle: Scenario): Scenario | undefined {
  const mine = battlesOf(c);
  const byDate = mine[mine.findIndex((b) => b.id === battle.id) - 1];
  const at = c.order.indexOf(battle.id);
  const id = (at < 0 ? c.order : c.order.slice(0, at)).at(-1);
  return id ? BATTLES.find((b) => b.id === id) : at < 0 ? byDate : undefined;
}

/** With battles in both theaters the calendar can jump: a line that says so when `next` is not the next by date. */
export function calendarNote(c: Campaign, next: Scenario): string {
  const mine = battlesOf(c);
  const at = mine.indexOf(next);
  const there = theaterOf(next);
  const other: Theater = there === 'East' ? 'West' : 'East';
  if (mine.some((b, i) => i > at && c.results[b.id])) return `The calendar goes back to ${next.date}, in the ${there}, where the war has some catching up to do.`;
  if (mine.some((b, i) => i < at && !c.results[b.id])) return `The calendar moves on to ${next.date}, in the ${there}. The ${other} can catch up later.`;
  // one army is not always in the news: say so when its story skips a good part of the war
  const months = at > 0 ? Math.round(whenFought(next) - whenFought(mine[at - 1])) : 0;
  if (months >= 5) return `${months >= 21 ? 'Two years' : months >= 11 && months <= 13 ? 'A year' : `${months} months`} later, it is ${next.date}.`;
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

// last, since it needs what is above
try {
  loadAll(JSON.parse(localStorage.getItem(own(KEY)) ?? 'null'));
} catch {
  all = {}; // storage unavailable or damaged: no campaign
}
