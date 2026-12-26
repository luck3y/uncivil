import { beforeEach, describe, expect, it } from 'vitest';
import { nextPlan, answerRuleNews, campaignOf, finishedAs, getCampaign, inMarch, lockedBy, marching, nextBattle, openBattles, readCampaigns, recordBattle, replaceCampaign, restartWar, ruleNews, savedCampaign, standing, startCampaign, takeUpWar, warSoFar, warStep, type BattleRecord } from '../src/campaign';
import { packState } from '../src/engine/keep';
import { createGame, STANDARD_RULES } from '../src/engine/rules';
import type { Side } from '../src/engine/types';
import { awardCampaign, awardMedal, campaignMedal, goalsFor, honorFor, medalCount, medalFor, medalsSavedElsewhere, replaceMedals, savedMedals, starsFor, wonOrLost } from '../src/medals';
import { addProfile, badName, currentProfile, putBattleAside, removeProfile, setProfile } from '../src/profiles';
import { reloadCampaign } from '../src/campaign';
import { reloadMedals } from '../src/medals';
import { battlesIn, PLANS, plansFor, WAR, WAR_ORDER, whenFought } from '../src/scenario/campaigns';
import { comingSoon, OFFERED } from '../src/scenario/openPlans';
import { HANDOVERS, OPENINGS } from '../src/scenario/openings';
import { BATTLES } from '../src/scenario/index';
import { ADVANCED_RULES } from '../src/engine/rules';
import * as options from '../src/ui/settings';
import { asideBattle, deleteProfile, newProfile, playAs, readSave } from '../src/saves';

const won = (winner: Side, left = 0.99): BattleRecord => ({ winner, turn: 5, left: { union: left, confederate: left }, reason: 'rout', detail: '' });

/** Fight a campaign to its end. `left`: the share of the army kept in each battle, or null for a defeat. */
function fight(plan: string, side: Side, left: (i: number) => number | null = () => 0.99) {
  startCampaign(plan, side, false);
  battlesIn(plan).forEach((b, i) => {
    const kept = left(i);
    const r = won(kept === null ? (side === 'union' ? 'confederate' : 'union') : side, kept ?? 0.5);
    recordBattle(b.id, r);
    if (kept !== null) awardMedal(b.id, side, r, false);
  });
}

const offered = OFFERED.only;

beforeEach(() => {
  OFFERED.only = null; // the campaigns are tested with all of them open
  setProfile(null);
  replaceCampaign(null);
  replaceMedals(null);
  localStorage.clear();
});

describe('the campaigns on offer', () => {
  it("are the Army of the Potomac's, and the rest are coming soon", () => {
    OFFERED.only = offered;
    expect(PLANS.filter((p) => !comingSoon(p.id)).map((p) => p.id)).toEqual(['potomac-1', 'potomac-2', 'potomac-3']);
  });

  it('follow one another, and nothing leads to one that is coming soon', () => {
    takeUpWar('union', true);
    OFFERED.only = offered;
    expect([marching(), inMarch('potomac-1'), nextPlan('confederate')]).toEqual([null, false, null]);
    for (const id of ['potomac-1', 'potomac-2', 'potomac-3']) {
      expect(nextPlan('union')).toBe(id);
      fight(id, 'union');
    }
    expect(nextPlan('union')).toBeNull();
    // the war that was being fought is still in the save
    OFFERED.only = null;
    expect(marching()).toEqual({ side: 'union', lead: true });
  });
});

describe('campaign medals', () => {
  const medal = () => campaignMedal('potomac-1', 'union').stars;

  it('needs three stars in every battle for three, for the average is always rounded down', () => {
    fight('potomac-1', 'union');
    expect(medal()).toBe(3);
    replaceMedals(null);
    fight('potomac-1', 'union', (i) => (i ? 0.99 : goalsFor('fort-sumter-1861', 'union')![0] / 100));
    expect(campaignMedal('potomac-1', 'union').average).toBeCloseTo(20 / 7);
    expect(medal()).toBe(2);
  });

  it('counts a defeat as no stars, but gives one star for any win', () => {
    fight('potomac-1', 'union', (i) => (i ? null : 0.99));
    expect(medal()).toBe(1);
    replaceMedals(null);
    fight('potomac-1', 'union', () => null);
    expect(medal()).toBe(0);
  });

  it('comes only when the campaign is finished, stays when it is begun again, and gets better', () => {
    startCampaign('potomac-1', 'union', false);
    for (const b of battlesIn('potomac-1').slice(1)) {
      recordBattle(b.id, won('union'));
      awardMedal(b.id, 'union', won('union'), false);
    }
    expect(medal()).toBe(0);
    recordBattle('fort-sumter-1861', won('union', 0.01));
    awardMedal('fort-sumter-1861', 'union', won('union', 0.01), false);
    expect(medal()).toBe(2);
    startCampaign('potomac-1', 'union', false);
    expect(medal()).toBe(2);
    awardMedal('fort-sumter-1861', 'union', won('union'), false);
    expect(medal()).toBe(3);
  });

  it('keeps the two sides of the whole war apart', () => {
    for (const id of WAR_ORDER.confederate) fight(id, 'confederate');
    expect([campaignMedal(WAR, 'confederate').stars, campaignMedal(WAR, 'union').stars]).toEqual([3, 0]);
    replaceCampaign(savedCampaign());
    expect([finishedAs(WAR, 'confederate'), finishedAs(WAR, 'union')]).toEqual([true, false]);
  });
});

describe('battle medals', () => {
  it('gives stars for the army kept, and never takes a better one away', () => {
    const [two, three] = goalsFor('shiloh-1862', 'union')!;
    const stars = (left: number) => awardMedal('shiloh-1862', 'union', won('union', left / 100), false).win.stars;
    expect([stars(two - 1), stars(two), stars(three - 1), stars(three)]).toEqual([1, 2, 2, 3]);
    stars(1);
    expect([starsFor('shiloh-1862', 'union'), starsFor('shiloh-1862', 'confederate'), starsFor('shiloh-1862')]).toEqual([3, 0, 3]);
  });

  it('gives the war medal for winning the war, once, and not for losing it', () => {
    const war = (left?: () => null) => WAR_ORDER.union.forEach((id) => fight(id, 'union', left));
    war(() => null);
    expect(awardCampaign(getCampaign()!)).toBeNull();
    war();
    expect(awardCampaign(getCampaign()!)).toBe('union');
    expect(awardCampaign(getCampaign()!)).toBeNull();
    expect(honorFor('union')).not.toBeNull();
  });
});

describe('the whole war, one campaign after another', () => {
  const SIDES = ['union', 'confederate'] as const;

  it("has each of a side's campaigns once, every battle that side can lead once, and goes forward in time from opening to opening", () => {
    for (const side of SIDES) {
      const order = WAR_ORDER[side];
      expect([...order].sort()).toEqual(PLANS.filter((p) => p.side === side).map((p) => p.id).sort());
      expect(order.flatMap((id) => battlesIn(id).map((b) => b.id)).sort()).toEqual(BATTLES.filter((b) => side === 'union' || b.id !== 'fort-sumter-1861').map((b) => b.id).sort());
      const starts = order.slice(0, -1).map((id) => whenFought(battlesIn(id)[0]));
      expect(starts).toEqual([...starts].sort((a, b) => a - b));
      expect(battlesIn(order[0])[0].id).toBe(side === 'union' ? 'fort-sumter-1861' : 'bull-run-1861');
      expect(PLANS.find((p) => p.id === order.at(-1))?.surrender).toBe(true);
      // an opening for each, and a scene that leads to all but the first
      for (const id of order) expect(OPENINGS[id]?.length, id).toBeGreaterThan(0);
      expect(order.filter((id) => !HANDOVERS[id])).toEqual([order[0]]);
    }
  });

  it('goes from campaign to campaign, never to a locked one, and ends with the war medal', () => {
    for (const side of SIDES) {
      takeUpWar(side, true);
      expect(warSoFar(side)).toBeNull();
      WAR_ORDER[side].forEach((id, i) => {
        expect(warStep(side)).toEqual({ plan: id, at: i + 1 });
        expect(lockedBy(id), id).toBeNull();
        expect(inMarch(id)).toBe(true);
        expect(honorFor(side)).toBeNull();
        fight(id, side);
        awardCampaign(campaignOf(id)!);
      });
      expect(warStep(side)).toBeNull();
      expect(standing(warSoFar(side)!)).toMatchObject({ winner: side, points: { [side]: side === 'union' ? 183 : 180 } });
      expect(finishedAs(WAR, side)).toBe(true);
      expect(campaignMedal(WAR, side).stars).toBe(3);
      expect(honorFor(side)).toEqual(side === 'union' ? { union: 183, confederate: 61 } : { union: 60, confederate: 180 });
    }
  });

  it('counts a campaign that was fought by itself, and takes it out again when that is started over', () => {
    fight('potomac-1', 'union');
    takeUpWar('union', true);
    expect(warStep('union')).toEqual({ plan: 'far-west', at: 2 });
    startCampaign('potomac-1', 'union', false);
    expect(warStep('union')).toEqual({ plan: 'potomac-1', at: 1 });
  });

  it('is kept in the save, and the other side has nothing to do with it', () => {
    fight('confederate-coast', 'confederate');
    takeUpWar('confederate', false);
    replaceCampaign(JSON.parse(JSON.stringify(savedCampaign())));
    expect(marching()).toEqual({ side: 'confederate', lead: false });
    expect([inMarch('virginia-1'), inMarch('potomac-1'), inMarch(WAR)]).toEqual([true, false, false]);
    expect(warSoFar('union')).toBeNull();
    replaceCampaign({ ...(savedCampaign() as object), march: { side: 'nobody' } });
    expect(marching()).toBeNull();
  });

  it("can be started over, which leaves the other side's campaigns and all medals alone", () => {
    fight('virginia-1', 'confederate');
    for (const id of WAR_ORDER.union) fight(id, 'union');
    takeUpWar('union', true);
    restartWar('union');
    expect([warSoFar('union'), marching(), warStep('union')?.at]).toEqual([null, null, 1]);
    expect(campaignOf('virginia-1')).not.toBeNull();
    expect(campaignMedal('potomac-1', 'union').stars).toBe(3);
  });
});

describe('campaigns', () => {
  it('have battles that exist, each once, and later ones that wait for an earlier one of the same side', () => {
    for (const p of PLANS) {
      const ids = battlesIn(p.id).map((b) => b.id);
      expect(new Set(ids).size, p.id).toBe(ids.length);
      if (p.battles) expect(ids, p.id).toHaveLength(p.battles.length);
      if (p.after) expect(PLANS.find((q) => q.id === p.after)?.side, p.id).toBe(p.side);
    }
    expect(battlesIn(WAR)).toHaveLength(BATTLES.length);
    // every battle can be fought in a campaign of each side's armies, or at least of one
    for (const b of BATTLES) expect(PLANS.some((p) => p.battles?.includes(b.id)), b.id).toBe(true);
    expect(plansFor('union').every((p) => p.side !== 'confederate')).toBe(true);
  });

  it('open the next one when the one before is finished', () => {
    expect(lockedBy('potomac-2')).toBe('potomac-1');
    fight('potomac-1', 'union', () => null);
    expect(lockedBy('potomac-2')).toBeNull();
    expect(lockedBy('potomac-3')).toBe('potomac-2');
  });

  it('go from battle to battle to the end, and count the points', () => {
    startCampaign('potomac-1', 'union', false);
    for (let i = 0; i < 7; i++) {
      const [b] = openBattles(getCampaign()!);
      recordBattle(b.id, won(i % 2 ? 'confederate' : 'union'));
    }
    const c = getCampaign()!;
    expect(nextBattle(c)).toBeNull();
    expect(standing(c)).toMatchObject({ points: { union: 15, confederate: 13 }, winner: 'union' });
  });

  it('replace the result when a battle is fought again', () => {
    startCampaign('potomac-1', 'union', false);
    recordBattle('fort-sumter-1861', won('confederate'));
    recordBattle('fort-sumter-1861', won('union'));
    expect(getCampaign()!.results['fort-sumter-1861'].winner).toBe('union');
    expect(getCampaign()!.order).toEqual(['fort-sumter-1861']);
  });

  it('tell which veteran stars a battle won and cost, for its summary', () => {
    startCampaign('potomac-2', 'union', false, ['veterans']);
    const s = createGame(BATTLES.find((b) => b.id === 'antietam-1862')!, 1);
    const brigade = s.units.find((u) => u.name.startsWith('Iron Brigade'))!;
    s.dealt[brigade.id] = 40;
    expect(recordBattle('antietam-1862', won('union'), s)).toContainEqual({ lineage: 'union:Iron Brigade', stars: 1 });
    // fought again, and this time it is destroyed: it never had the star
    s.units = s.units.filter((u) => u !== brigade);
    expect(recordBattle('antietam-1862', won('union'), s).filter((v) => v.lineage === 'union:Iron Brigade')).toEqual([]);
  });
});

describe('saved progress', () => {
  it('is the same after being saved and loaded', () => {
    fight('virginia-1', 'confederate', (i) => (i % 2 ? 0.6 : null));
    startCampaign('potomac-1', 'union', true, ['zoc', 'veterans']);
    recordBattle('fort-sumter-1861', won('union'));
    replaceCampaign(savedCampaign()); // fills in the lists that a new campaign does without
    const file = JSON.stringify({ game: 'most-uncivil', version: 2, saved: '', campaign: savedCampaign(), ...savedMedals(), battle: null });
    const [campaign, medals] = [savedCampaign(), savedMedals()];
    replaceCampaign(null);
    replaceMedals(null);
    expect([getCampaign(), medalCount()]).toEqual([null, 0]);
    const f = readSave(file);
    if (typeof f === 'string') throw new Error(f);
    replaceCampaign(f.campaign);
    replaceMedals({ medals: f.medals, honors: f.honors });
    expect(savedCampaign()).toEqual(campaign);
    expect(savedMedals()).toEqual(medals);
  });

  it('has no campaign when what was saved is none', () => {
    for (const junk of [null, 'x', { side: 'union', results: {} }, { all: { war: { side: 'union', results: {} } }, current: 'war', done: ['war', 'war:union'] }]) {
      expect(readCampaigns(junk)).toMatchObject({ all: {}, done: [], march: null });
    }
  });

  it('gives a medal won at the old tutorial to the new one', () => {
    replaceMedals({ medals: { 'sumter-1861': { union: { stars: 3 } } } });
    expect(medalCount()).toBe(1);
  });

  it('drops what is damaged and keeps the rest', () => {
    replaceMedals({ medals: { 'shiloh-1862': { union: { stars: 99 }, confederate: { stars: 2, left: 40 } }, 'nowhere-1862': { union: { stars: 3 } }, 'iuka-1862': 7 } });
    expect([medalCount(), medalFor('shiloh-1862')]).toEqual([1, { confederate: { stars: 2, left: 40 } }]);
    for (const junk of [null, 7, 'x', [], {}, { all: 3 }, { all: { 'potomac-1': { side: 'nobody' } } }]) {
      replaceCampaign(junk);
      expect(getCampaign()).toBeNull();
    }
  });

  it.each([['not json', "isn't a Most Uncivil save"], ['{"game":"chess","version":1}', "isn't a Most Uncivil save"], ['{"game":"most-uncivil","version":99}', 'newer version'], ['{"game":"most-uncivil","version":2,"battle":{"battle":"shiloh-1862"}}', 'damaged']])('turns away %s', (text, why) => {
    expect(readSave(text)).toContain(why);
  });

  it('offers the rules that became standard to an old campaign once, and not to a new one', () => {
    startCampaign('potomac-1', 'union', false, [...STANDARD_RULES]);
    expect(ruleNews()?.rules ?? []).toEqual([]);
    replaceCampaign({ current: 'potomac-1', all: { 'potomac-1': { side: 'union', results: { 'bull-run-1861': won('union') }, annihilation: false, advanced: [] } } });
    expect(ruleNews()?.rules).toEqual([...STANDARD_RULES]);
    answerRuleNews(true);
    expect(getCampaign()!.advanced).toEqual(expect.arrayContaining([...STANDARD_RULES]));
    expect(ruleNews()?.rules ?? []).toEqual([]);
  });

  it('offers a campaign only what became standard after it began', () => {
    replaceCampaign({ current: 'potomac-1', all: { 'potomac-1': { side: 'union', results: { 'bull-run-1861': won('union') }, annihilation: false, advanced: ['reprisal'], news: '2026-12-23' } } });
    expect(ruleNews()?.rules).toEqual(['dismount']); // Contested ground was turned off, or never wanted
    answerRuleNews(true);
    expect(getCampaign()!.advanced).toEqual(['reprisal', 'dismount']);
  });

  it('says on the map how many stars a battle was won with', () => {
    const said = (winner: Side, left: number) => {
      const r = { ...won(winner), left: { union: left, confederate: left } };
      replaceCampaign({ current: 'potomac-1', all: { 'potomac-1': { side: 'union', results: { 'bull-run-1861': r }, annihilation: false, advanced: [] } } });
      return wonOrLost(getCampaign()!, 'bull-run-1861');
    };
    const [two, three] = goalsFor('bull-run-1861', 'union')!;
    expect([(two - 1) / 100, two / 100, three / 100].map((left) => said('union', left))).toEqual(['★☆☆ Won, 1 of 3 stars', '★★☆ Won, 2 of 3 stars', '★★★ Won, 3 of 3 stars']);
    expect(said('confederate', 1)).toBe('✕ Lost');
  });

  it('takes up what another tab has saved', () => {
    awardMedal('shiloh-1862', 'union', won('union'), false);
    medalsSavedElsewhere('uncivil.medals', JSON.stringify({ 'iuka-1862': { union: { stars: 1 } } }));
    expect([starsFor('shiloh-1862'), starsFor('iuka-1862')]).toEqual([0, 1]);
  });
});

describe('profiles', () => {
  it('each keep their own campaign and medals, and take them along when deleted', () => {
    const play = (id: string | null) => {
      setProfile(id);
      reloadCampaign();
      reloadMedals();
    };
    const [ann, bob] = [addProfile('Ann'), addProfile('Bob')];
    play(ann.id);
    fight('potomac-1', 'union');
    play(bob.id);
    expect([getCampaign(), medalCount()]).toEqual([null, 0]);
    play(ann.id);
    expect([medalCount(), finishedAs('potomac-1', 'union')]).toEqual([7, true]);
    expect(badName('ann')).toContain('already');
    removeProfile(ann.id);
    expect(currentProfile()).toBeNull();
    expect([...Array(localStorage.length)].some((_, i) => localStorage.key(i)!.endsWith(`@${ann.id}`))).toBe(false);
  });

  // a main menu with no battle asleep behind it
  const menu = { scene: { isSleeping: () => false } } as unknown as Parameters<typeof newProfile>[0];
  const battle = () => {
    const b = BATTLES[1];
    const s = createGame(b, 1);
    return JSON.parse(JSON.stringify({ battle: b.id, mode: 'union', state: packState(s), notesSeen: [] })) as object;
  };

  it('the first one takes over what was done without one: campaign, medals, the battle in progress and the news already told', () => {
    fight('potomac-1', 'union');
    const b = battle();
    putBattleAside(b);
    localStorage.setItem('uncivil.told', '["x"]');
    newProfile(menu, 'Ann');
    const ann = currentProfile()!;
    expect(ann.name).toBe('Ann');
    expect([medalCount(), finishedAs('potomac-1', 'union'), asideBattle()]).toEqual([7, true, b]);
    expect(localStorage.getItem(`uncivil.told@${ann.id}`)).toBe('["x"]');
    expect([...Array(localStorage.length)].map((_, i) => localStorage.key(i)).filter((k) => !k!.includes('@'))).toEqual(['uncivil.profiles']);
  });

  it('keep their own options, and only those they chose themselves', () => {
    const all = () => [options.getDifficulty(), options.getUnitStyle(), options.getHistorical(), options.getSkipNotes(), options.getAnnihilation(), options.getAutoDialog(), options.getDialogSeconds(), options.getTypeDialog(), options.getSkipDialog(), options.getTurnSpeed(), options.getTimeFormat(), options.getScreenShake(), options.getAdvanced()];
    options.reloadOptions();
    const usual = all();
    newProfile(menu, 'Ann');
    const ann = currentProfile()!.id;
    options.setDifficulty('hard');
    options.setUnitStyle('traditional');
    options.setHistorical(true);
    options.setSkipNotes(true);
    options.setAnnihilation(true);
    options.setAutoDialog(true);
    options.setDialogSeconds(6.6);
    options.setTypeDialog(false);
    options.setSkipDialog(true);
    options.setTurnSpeed('instant');
    options.setTimeFormat('12');
    options.setScreenShake(false);
    options.setRule('zoc', true);
    options.setRule('contested', false);
    const hers = all();
    expect(hers.slice(0, -1)).toEqual(['hard', 'traditional', true, true, true, true, 6.5, false, true, 'instant', '12', false]);
    expect(options.getAdvanced()).toContain('zoc');
    expect(options.getAdvanced()).not.toContain('contested');
    // the rules she never touched are not written down, so that she gets new defaults for them
    const kept = JSON.parse(localStorage.getItem(`uncivil.options@${ann}`)!) as Record<string, unknown>;
    expect(ADVANCED_RULES.map((r) => r.id).filter((r) => `rule.${r}` in kept).sort()).toEqual(['contested', 'zoc']);

    newProfile(menu, 'Bob');
    expect(all()).toEqual(usual);
    playAs(menu, ann);
    expect(all()).toEqual(hers);
    deleteProfile(menu);
    expect(all()).toEqual(usual);
    expect(localStorage.getItem(`uncivil.options@${ann}`)).toBeNull();
  });

  it('get the usual options when what was kept makes no sense', () => {
    newProfile(menu, 'Ann');
    options.reloadOptions();
    const usual = [options.getDifficulty(), options.getDialogSeconds(), options.getTurnSpeed(), options.getAdvanced()];
    for (const junk of ['no', '[1]', '{"difficulty":"mad","dialogSeconds":"9","turnSpeed":7,"rule.zoc":"on"}']) {
      localStorage.setItem(`uncivil.options@${currentProfile()!.id}`, junk);
      options.reloadOptions();
      expect([options.getDifficulty(), options.getDialogSeconds(), options.getTurnSpeed(), options.getAdvanced()]).toEqual(usual);
    }
  });

  it('keep their own battle in progress, and somebody is always playing while there is anybody', () => {
    newProfile(menu, 'Ann');
    const ann = currentProfile()!;
    putBattleAside(battle());
    newProfile(menu, 'Bob');
    expect(asideBattle()).toBeNull();
    playAs(menu, ann.id);
    expect(asideBattle()).not.toBeNull();
    deleteProfile(menu);
    expect(currentProfile()!.name).toBe('Bob');
    deleteProfile(menu);
    expect(currentProfile()).toBeNull();
  });
});
