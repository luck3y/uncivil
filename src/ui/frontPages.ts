// What stands on the front pages, without drawing them: newspaper.ts prints them.

import type { BattleRecord } from '../campaign';
import { wholePercent } from '../engine/rules';
import type { Scenario, Side } from '../engine/types';
import { planOf } from '../scenario/campaigns';
import { BATTLES, findBattle } from '../scenario/index';
import { MEANWHILE } from '../scenario/meanwhile';
import { CAMPAIGN_OPENING, PAPERS, realPicture, SUMTER_PRINT, type PaperPicture } from '../scenario/papers';
import { SIDE_COLORS } from './theme';

export interface FrontPage {
  /** The battle it is about, which says who a family name stands for. */
  battle?: Scenario;
  /** Replaces the usual "Late edition" with a black band across the page. */
  banner?: string;
  /** Place and date. */
  dateline: string;
  headline: string;
  deck: string;
  text: string;
  /** Printed in a box under the picture. */
  box: string;
  picture?: PaperPicture;
  wikipedia: string;
  /** Label of the button that closes the paper. */
  next: string;
  /** Label of the button back to the page before, if not the battle result. */
  back?: string;
}

/** The button on a report of a battle that ended otherwise than the real one. */
export const REALLY = 'What really happened';

/**
 * The front pages for a battle that ended like `r`: a report of it and, if the
 * real battle ended differently, a second page on what happened. `last` labels
 * the button that closes the last one.
 */
export function frontPages(sc: Scenario, r: BattleRecord, last: string): FrontPage[] {
  const papers = PAPERS[sc.id];
  if (!papers) return [];
  const { winner, reason, turn, left } = r;
  const asReal = winner === papers.realWinner && reason !== 'annihilation';
  const loser: Side = winner === 'union' ? 'confederate' : 'union';
  const real = papers.history.picture ?? (papers.realWinner === 'neither' ? loser : papers.realWinner);
  const common = { battle: sc, dateline: `${papers.place}, ${sc.date}`, wikipedia: papers.wikipedia };
  const pages: FrontPage[] = [];
  const report = reason === 'lesson' ? undefined : papers.won?.[winner];
  if (report) {
    const name = SIDE_COLORS[loser].name;
    const percent = (s: Side) => `${wholePercent(left?.[s] ?? 0)}%`;
    const taken = r.detail?.endsWith(' has fallen.') ? r.detail.replace(' has fallen.', '') : 'the objective';
    const struck = sc.flagship && r.detail === sc.flagship.lost;
    const how = {
      objective: struck ? r.detail! : sc.protect && taken === 'the objective' ? `${sc.protect.wagons ? 'The wagons were taken' : 'The civilians were scattered'} on turn ${turn}.` : !sc.exit
        ? `Infantry took ${taken} on turn ${turn}.`
        : winner === sc.exit.side
          ? `${sc.exit.what} ${sc.exit.did ?? 'got away'} on turn ${turn}.`
          : `By turn ${turn} too few of ${sc.exit.what.replace(/^The /, 'the ')} were left to get away.`,
      turnLimit: sc.contest && r.detail && / at (nightfall|the end)\.$/.test(r.detail) ? r.detail : new Set(sc.objectives.map((o) => o.capturedBy)).size > 1 ? `After ${turn} turns of fighting, neither army could break the other.` : `After ${turn} turns of fighting, the attackers have given up.`,
      rout: `The ${name} army broke on turn ${turn}${left ? `, with ${percent(loser)} of its strength left` : ''}.`,
      annihilation: `By turn ${turn} there was not one ${name} unit left on the field.`,
      lesson: '',
    };
    const text = [report.text];
    if (reason && turn) text.unshift(how[reason]); // campaigns saved by old versions know only the winner
    if (asReal) text.push(`The real battle went the same way. ${papers.history.deck}`);
    pages.push({
      ...common,
      headline: report.headline,
      deck: report.deck,
      text: text.join('\n\n'),
      box: left ? `STILL STANDING\nUnion ${percent('union')}  ·  Confederate ${percent('confederate')}` : `${SIDE_COLORS[winner].name.toUpperCase()} VICTORY`,
      picture: papers.pictures[winner],
      next: asReal ? last : REALLY,
    });
  }
  if (!report || !asReal) {
    const { headline, deck, text, losses } = papers.history;
    pages.push({ ...common, banner: 'WHAT REALLY HAPPENED', headline, deck, text, box: losses, picture: papers.pictures[real], next: last });
  }
  return pages;
}

/** Papers that belong together: those of a battle, or some of the news from elsewhere. */
export interface ArchiveRow {
  title: string;
  date: string;
  battle?: string;
  papers: { caption: string; page: FrontPage }[];
}

/** Every newspaper in the game, in the order of the war. The one about the crab is not told of. */
export function archive(): ArchiveRow[] {
  const close = 'Back to the newspapers';
  const before: ArchiveRow = {
    title: 'Before the war',
    date: 'April 11, 1861',
    papers: (['union', 'confederate'] as const).map((s) => ({
      caption: s === 'union' ? 'In the North' : 'In the South',
      page: { ...CAMPAIGN_OPENING[s], battle: findBattle('fort-sumter-1861'), banner: 'EXTRA', picture: SUMTER_PRINT, next: close },
    })),
  };
  const battles = BATTLES.filter((b) => PAPERS[b.id]).map((b): ArchiveRow => {
    const papers: ArchiveRow['papers'] = [];
    for (const winner of ['union', 'confederate'] as const) {
      const report = PAPERS[b.id].won?.[winner];
      // as a battle that ended so, of which nothing else is known
      if (report) papers.push({ caption: winner === 'union' ? 'If the Union wins' : 'If the Confederates win', page: { ...frontPages(b, { winner }, close)[0], next: close } });
    }
    const { headline, deck, text, losses } = PAPERS[b.id].history;
    papers.push({
      caption: 'What really happened',
      page: { battle: b, dateline: `${PAPERS[b.id].place}, ${b.date}`, wikipedia: PAPERS[b.id].wikipedia, banner: 'WHAT REALLY HAPPENED', headline, deck, text, box: losses, picture: realPicture(PAPERS[b.id]), next: close },
    });
    return { title: b.title, date: b.date, battle: b.id, papers };
  });
  const news = Object.entries(MEANWHILE).map(([plan, page]) => ({ caption: planOf(plan).name, page: { ...page, next: close } }));
  const elsewhere: ArchiveRow[] = [];
  for (let i = 0; i < news.length; i += 3) elsewhere.push({ title: 'News from elsewhere', date: 'At the start of a campaign', papers: news.slice(i, i + 3) });
  return [before, ...battles, ...elsewhere];
}
