// The newspaper that spins onto the screen after a battle.

import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import type { BattleRecord } from '../campaign';
import type { Scenario, Side } from '../engine/types';
import { battlesIn, planOf } from '../scenario/campaigns';
import { BATTLES, findBattle } from '../scenario/index';
import { MEANWHILE } from '../scenario/meanwhile';
import { CAMPAIGN_OPENING, PAPERS, SUMTER_PRINT, type PaperPicture } from '../scenario/papers';
import { engraving, sheet, type } from './paperArt';
import { GAME_H, GAME_W, lettering, SIDE_COLORS } from './theme';
import { linkPeople } from './links';
import { popPerson } from './personPopup';
import { onTap } from './touch';
import { makeButton } from './widgets';
import { wanted as onPhone } from './phoneView';
import { onAction } from './controls';

// spelled out one by one so that the build finds and bundles each file
const FILES: Record<string, string> = {
  'williamsport-confederate': new URL('../assets/papers/williamsport-confederate.jpg', import.meta.url).href,
  'williamsport-union': new URL('../assets/papers/williamsport-union.jpg', import.meta.url).href,
  'bentonville-confederate': new URL('../assets/papers/bentonville-confederate.jpg', import.meta.url).href,
  'bentonville-union': new URL('../assets/papers/bentonville-union.jpg', import.meta.url).href,
  'sailorscreek-confederate': new URL('../assets/papers/sailorscreek-confederate.jpg', import.meta.url).href,
  'sailorscreek-union': new URL('../assets/papers/sailorscreek-union.jpg', import.meta.url).href,
  'malvernhill-confederate': new URL('../assets/papers/malvernhill-confederate.jpg', import.meta.url).href,
  'malvernhill-union': new URL('../assets/papers/malvernhill-union.jpg', import.meta.url).href,
  'chantilly-confederate': new URL('../assets/papers/chantilly-confederate.jpg', import.meta.url).href,
  'chantilly-union': new URL('../assets/papers/chantilly-union.jpg', import.meta.url).href,
  'olustee-confederate': new URL('../assets/papers/olustee-confederate.jpg', import.meta.url).href,
  'olustee-union': new URL('../assets/papers/olustee-union.jpg', import.meta.url).href,
  'iuka-confederate': new URL('../assets/papers/iuka-confederate.jpg', import.meta.url).href,
  'iuka-union': new URL('../assets/papers/iuka-union.jpg', import.meta.url).href,
  'pea-ridge-confederate': new URL('../assets/papers/pea-ridge-confederate.jpg', import.meta.url).href,
  'pea-ridge-union': new URL('../assets/papers/pea-ridge-union.jpg', import.meta.url).href,
  'seven-pines-confederate': new URL('../assets/papers/seven-pines-confederate.jpg', import.meta.url).href,
  'seven-pines-union': new URL('../assets/papers/seven-pines-union.jpg', import.meta.url).href,
  'corinth-confederate': new URL('../assets/papers/corinth-confederate.jpg', import.meta.url).href,
  'corinth-union': new URL('../assets/papers/corinth-union.jpg', import.meta.url).href,
  'island-10-confederate': new URL('../assets/papers/island-10-confederate.jpg', import.meta.url).href,
  'island-10-union': new URL('../assets/papers/island-10-union.jpg', import.meta.url).href,
  'port-hudson-confederate': new URL('../assets/papers/port-hudson-confederate.jpg', import.meta.url).href,
  'port-hudson-union': new URL('../assets/papers/port-hudson-union.jpg', import.meta.url).href,
  'new-orleans-confederate': new URL('../assets/papers/new-orleans-confederate.jpg', import.meta.url).href,
  'new-orleans-union': new URL('../assets/papers/new-orleans-union.jpg', import.meta.url).href,
  'crater-confederate': new URL('../assets/papers/crater-confederate.jpg', import.meta.url).href,
  'crater-union': new URL('../assets/papers/crater-union.jpg', import.meta.url).href,
  'memphis-confederate': new URL('../assets/papers/memphis-confederate.jpg', import.meta.url).href,
  'memphis-union': new URL('../assets/papers/memphis-union.jpg', import.meta.url).href,
  'hampton-roads-confederate': new URL('../assets/papers/hampton-roads-confederate.jpg', import.meta.url).href,
  'hampton-roads-union': new URL('../assets/papers/hampton-roads-union.jpg', import.meta.url).href,
  'galveston-confederate': new URL('../assets/papers/galveston-confederate.jpg', import.meta.url).href,
  'galveston-union': new URL('../assets/papers/galveston-union.jpg', import.meta.url).href,
  'mobile-bay-confederate': new URL('../assets/papers/mobile-bay-confederate.jpg', import.meta.url).href,
  'mobile-bay-union': new URL('../assets/papers/mobile-bay-union.jpg', import.meta.url).href,
  'antietam-confederate': new URL('../assets/papers/antietam-confederate.jpg', import.meta.url).href,
  'antietam-union': new URL('../assets/papers/antietam-union.jpg', import.meta.url).href,
  'atlanta-confederate': new URL('../assets/papers/atlanta-confederate.jpg', import.meta.url).href,
  'atlanta-union': new URL('../assets/papers/atlanta-union.jpg', import.meta.url).href,
  'brandystation-confederate': new URL('../assets/papers/brandystation-confederate.jpg', import.meta.url).href,
  'brandystation-union': new URL('../assets/papers/brandystation-union.jpg', import.meta.url).href,
  'bullrun-confederate': new URL('../assets/papers/bullrun-confederate.jpg', import.meta.url).href,
  'bullrun-union': new URL('../assets/papers/bullrun-union.jpg', import.meta.url).href,
  'cedarcreek-confederate': new URL('../assets/papers/cedarcreek-confederate.jpg', import.meta.url).href,
  'cedarcreek-union': new URL('../assets/papers/cedarcreek-union.jpg', import.meta.url).href,
  'championhill-confederate': new URL('../assets/papers/championhill-confederate.jpg', import.meta.url).href,
  'championhill-union': new URL('../assets/papers/championhill-union.jpg', import.meta.url).href,
  'chancellorsville-confederate': new URL('../assets/papers/chancellorsville-confederate.jpg', import.meta.url).href,
  'chancellorsville-union': new URL('../assets/papers/chancellorsville-union.jpg', import.meta.url).href,
  'chattanooga-confederate': new URL('../assets/papers/chattanooga-confederate.jpg', import.meta.url).href,
  'chattanooga-union': new URL('../assets/papers/chattanooga-union.jpg', import.meta.url).href,
  'chickamauga-confederate': new URL('../assets/papers/chickamauga-confederate.jpg', import.meta.url).href,
  'chickamauga-union': new URL('../assets/papers/chickamauga-union.jpg', import.meta.url).href,
  crab: new URL('../assets/papers/crab.jpg', import.meta.url).href,
  'coldharbor-confederate': new URL('../assets/papers/coldharbor-confederate.jpg', import.meta.url).href,
  'coldharbor-union': new URL('../assets/papers/coldharbor-union.jpg', import.meta.url).href,
  'fiveforks-confederate': new URL('../assets/papers/fiveforks-confederate.jpg', import.meta.url).href,
  'fiveforks-union': new URL('../assets/papers/fiveforks-union.jpg', import.meta.url).href,
  'fortdonelson-confederate': new URL('../assets/papers/fortdonelson-confederate.jpg', import.meta.url).href,
  'fortdonelson-union': new URL('../assets/papers/fortdonelson-union.jpg', import.meta.url).href,
  'franklin-confederate': new URL('../assets/papers/franklin-confederate.jpg', import.meta.url).href,
  'franklin-union': new URL('../assets/papers/franklin-union.jpg', import.meta.url).href,
  'fredericksburg-confederate': new URL('../assets/papers/fredericksburg-confederate.jpg', import.meta.url).href,
  'fredericksburg-union': new URL('../assets/papers/fredericksburg-union.jpg', import.meta.url).href,
  'gainesmill-confederate': new URL('../assets/papers/gainesmill-confederate.jpg', import.meta.url).href,
  'gainesmill-union': new URL('../assets/papers/gainesmill-union.jpg', import.meta.url).href,
  'gettysburg-confederate': new URL('../assets/papers/gettysburg-confederate.jpg', import.meta.url).href,
  'gettysburg-union': new URL('../assets/papers/gettysburg-union.jpg', import.meta.url).href,
  'nashville-confederate': new URL('../assets/papers/nashville-confederate.jpg', import.meta.url).href,
  'nashville-union': new URL('../assets/papers/nashville-union.jpg', import.meta.url).href,
  'perryville-confederate': new URL('../assets/papers/perryville-confederate.jpg', import.meta.url).href,
  'perryville-union': new URL('../assets/papers/perryville-union.jpg', import.meta.url).href,
  'secondbullrun-confederate': new URL('../assets/papers/secondbullrun-confederate.jpg', import.meta.url).href,
  'secondbullrun-union': new URL('../assets/papers/secondbullrun-union.jpg', import.meta.url).href,
  'shiloh-confederate': new URL('../assets/papers/shiloh-confederate.jpg', import.meta.url).href,
  'shiloh-union': new URL('../assets/papers/shiloh-union.jpg', import.meta.url).href,
  'spotsylvania-confederate': new URL('../assets/papers/spotsylvania-confederate.jpg', import.meta.url).href,
  'spotsylvania-union': new URL('../assets/papers/spotsylvania-union.jpg', import.meta.url).href,
  'stonesriver-confederate': new URL('../assets/papers/stonesriver-confederate.jpg', import.meta.url).href,
  'stonesriver-union': new URL('../assets/papers/stonesriver-union.jpg', import.meta.url).href,
  'kennesaw-union': new URL('../assets/papers/kennesaw-union.jpg', import.meta.url).href,
  'kennesaw-confederate': new URL('../assets/papers/kennesaw-confederate.jpg', import.meta.url).href,
  'fort-sanders-union': new URL('../assets/papers/fort-sanders-union.jpg', import.meta.url).href,
  'fort-sanders-confederate': new URL('../assets/papers/fort-sanders-confederate.jpg', import.meta.url).href,
  'appomattox-union': new URL('../assets/papers/appomattox-union.jpg', import.meta.url).href,
  'appomattox-confederate': new URL('../assets/papers/appomattox-confederate.jpg', import.meta.url).href,
  'resaca-union': new URL('../assets/papers/resaca-union.jpg', import.meta.url).href,
  'resaca-confederate': new URL('../assets/papers/resaca-confederate.jpg', import.meta.url).href,
  'petersburg-union': new URL('../assets/papers/petersburg-union.jpg', import.meta.url).href,
  'petersburg-confederate': new URL('../assets/papers/petersburg-confederate.jpg', import.meta.url).href,
  'thirdwinchester-union': new URL('../assets/papers/thirdwinchester-union.jpg', import.meta.url).href,
  'thirdwinchester-confederate': new URL('../assets/papers/thirdwinchester-confederate.jpg', import.meta.url).href,
  'westport-union': new URL('../assets/papers/westport-union.jpg', import.meta.url).href,
  'westport-confederate': new URL('../assets/papers/westport-confederate.jpg', import.meta.url).href,
  'prairiegrove-union': new URL('../assets/papers/prairiegrove-union.jpg', import.meta.url).href,
  'prairiegrove-confederate': new URL('../assets/papers/prairiegrove-confederate.jpg', import.meta.url).href,
  'fortfisher-union': new URL('../assets/papers/fortfisher-union.jpg', import.meta.url).href,
  'fortfisher-confederate': new URL('../assets/papers/fortfisher-confederate.jpg', import.meta.url).href,
  'jonesborough-union': new URL('../assets/papers/jonesborough-union.jpg', import.meta.url).href,
  'jonesborough-confederate': new URL('../assets/papers/jonesborough-confederate.jpg', import.meta.url).href,
  'winchester-union': new URL('../assets/papers/winchester-union.jpg', import.meta.url).href,
  'winchester-confederate': new URL('../assets/papers/winchester-confederate.jpg', import.meta.url).href,
  'monocacy-union': new URL('../assets/papers/monocacy-union.jpg', import.meta.url).href,
  'monocacy-confederate': new URL('../assets/papers/monocacy-confederate.jpg', import.meta.url).href,
  'new-market-union': new URL('../assets/papers/new-market-union.jpg', import.meta.url).href,
  'new-market-confederate': new URL('../assets/papers/new-market-confederate.jpg', import.meta.url).href,
  'fort-wagner-union': new URL('../assets/papers/fort-wagner-union.jpg', import.meta.url).href,
  'fort-wagner-confederate': new URL('../assets/papers/fort-wagner-confederate.jpg', import.meta.url).href,
  'glorieta-union': new URL('../assets/papers/glorieta-union.jpg', import.meta.url).href,
  'glorieta-confederate': new URL('../assets/papers/glorieta-confederate.jpg', import.meta.url).href,
  'vicksburg-union': new URL('../assets/papers/vicksburg-union.jpg', import.meta.url).href,
  'vicksburg-confederate': new URL('../assets/papers/vicksburg-confederate.jpg', import.meta.url).href,
  'plum-point-union': new URL('../assets/papers/plum-point-union.jpg', import.meta.url).href,
  'plum-point-confederate': new URL('../assets/papers/plum-point-confederate.jpg', import.meta.url).href,
  'fort-henry-union': new URL('../assets/papers/fort-henry-union.jpg', import.meta.url).href,
  'fort-henry-confederate': new URL('../assets/papers/fort-henry-confederate.jpg', import.meta.url).href,
  'fort-sumter-before': new URL('../assets/papers/fort-sumter-before.jpg', import.meta.url).href,
  'fort-sumter-confederate': new URL('../assets/papers/fort-sumter-confederate.jpg', import.meta.url).href,
  'fort-sumter-union': new URL('../assets/papers/fort-sumter-union.jpg', import.meta.url).href,
  'wilderness-confederate': new URL('../assets/papers/wilderness-confederate.jpg', import.meta.url).href,
  'wilderness-union': new URL('../assets/papers/wilderness-union.jpg', import.meta.url).href,
  'wilsonscreek-confederate': new URL('../assets/papers/wilsonscreek-confederate.jpg', import.meta.url).href,
  'wilsonscreek-union': new URL('../assets/papers/wilsonscreek-union.jpg', import.meta.url).href,
};

const W = 860;
const H = 614;
const PAD = 30;
const INK = '#26211a';
const FAINT = '#5d5341';
const MIDDLE = { x: GAME_W / 2, y: 324 };

const textureKey = (p: PaperPicture) => `paper-${p.file}`;

/** Fetch one picture. A paper whose picture never arrives is printed without it. */
export function loadPicture(scene: Phaser.Scene, p: PaperPicture) {
  const textures = scene.textures;
  return new Promise<void>((done) => {
    if (textures.exists(textureKey(p))) return done();
    const img = new Image();
    img.onload = () => {
      if (!textures.exists(textureKey(p))) textures.addImage(textureKey(p), img);
      done();
    };
    img.onerror = () => done();
    img.src = FILES[p.file];
  });
}

/** Fetch a battle's pictures. */
export async function loadPictures(scene: Phaser.Scene, battle: string) {
  await Promise.all(Object.values(PAPERS[battle]?.pictures ?? {}).map((p) => loadPicture(scene, p)));
}

/** The extra edition that opens a campaign: the leader's side's paper, or both when the computer plays both sides. */
async function openingPages(scene: Phaser.Scene, side: Side | null, last: string): Promise<FrontPage[]> {
  await loadPicture(scene, SUMTER_PRINT);
  const sides: Side[] = side ? [side] : ['union', 'confederate'];
  return sides.map((s, i) => ({ ...CAMPAIGN_OPENING[s], battle: findBattle('fort-sumter-1861'), banner: 'EXTRA', picture: SUMTER_PRINT, next: i < sides.length - 1 ? 'In the South' : last, back: 'In the North' }));
}

/** The page at the start of a campaign: the extra edition if it begins at Fort Sumter, otherwise what the other armies have been doing. Null if it has none. */
export async function campaignPages(scene: Phaser.Scene, plan: string, side: Side | null, last: string): Promise<FrontPage[] | null> {
  if (battlesIn(plan)[0].id === 'fort-sumter-1861') return openingPages(scene, side, last);
  const page = MEANWHILE[plan];
  if (!page) return null;
  await loadPicture(scene, page.picture);
  return [{ ...page, next: last }];
}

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

/** Another button, with a word of warning under it. Pressing it puts the papers away. */
export interface PaperExtra {
  label: string;
  note: string;
  go: () => void;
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
  const real = papers.realWinner === 'neither' ? loser : papers.realWinner;
  const common = { battle: sc, dateline: `${papers.place}, ${sc.date}`, wikipedia: papers.wikipedia };
  const pages: FrontPage[] = [];
  const report = reason === 'lesson' ? undefined : papers.won?.[winner];
  if (report) {
    const name = SIDE_COLORS[loser].name;
    const percent = (s: Side) => `${Math.round(100 * (left?.[s] ?? 0))}%`;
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

/** Open a web page once the click that asked for it is over; browsers block it earlier on touch screens. */
export function openPage(url: string) {
  window.addEventListener('pointerup', () => window.open(url, '_blank', 'noopener'), { once: true });
}

/** A front page small, `k` times its size, with nothing in it to click. */
export const miniature = (scene: Phaser.Scene, page: FrontPage, k: number) => print(scene, page, false).setScale(k);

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
    const real = PAPERS[b.id].realWinner;
    papers.push({
      caption: 'What really happened',
      page: { battle: b, dateline: `${PAPERS[b.id].place}, ${b.date}`, wikipedia: PAPERS[b.id].wikipedia, banner: 'WHAT REALLY HAPPENED', headline, deck, text, box: losses, picture: PAPERS[b.id].pictures[real === 'neither' ? 'union' : real], next: close },
    });
    return { title: b.title, date: b.date, battle: b.id, papers };
  });
  const news = Object.entries(MEANWHILE).map(([plan, page]) => ({ caption: planOf(plan).name, page: { ...page, next: close } }));
  const elsewhere: ArchiveRow[] = [];
  for (let i = 0; i < news.length; i += 3) elsewhere.push({ title: 'News from elsewhere', date: 'At the start of a campaign', papers: news.slice(i, i + 3) });
  return [before, ...battles, ...elsewhere];
}

function print(scene: Phaser.Scene, page: FrontPage, links = true): Phaser.GameObjects.Container {
  const c = scene.add.container(MIDDLE.x, MIDDLE.y);
  const L = -W / 2 + PAD;
  const R = W / 2 - PAD;
  const top = -H / 2;
  c.add([
    sheet(scene, W, H).setPosition(9, 11).setTint(0x000000).setAlpha(0.35),
    sheet(scene, W, H).setPosition(5, 5).setFlip(true, true).setTint(0xcdbd95), // the pages behind
    sheet(scene, W, H),
  ]);
  const g = scene.add.graphics();
  c.add(g);
  const rule = (y: number, thick = 2) => g.fillStyle(0x26211a, 1).fillRect(L, y, R - L, thick);
  /** A frame, drawn as four bars so that its corners are square. */
  const frame = (x: number, y: number, w: number, h: number, thick = 2) => g.fillStyle(0x26211a, 1).fillRect(x, y, w, thick).fillRect(x, y + h - thick, w, thick).fillRect(x, y, thick, h).fillRect(x + w - thick, y, thick, h);
  const text = (x: number, y: number, s: string, size: number, style = '', color = INK) => {
    const t = scene.add.text(x, y, s, { ...lettering(size, style), color });
    c.add(t);
    return t;
  };

  const name = type(scene, 'The Camp Courier', 42, R - L, INK).setOrigin(0.5, 0).setPosition(0, top + 9);
  c.add(name);
  rule(top + 66, 4);
  if (page.banner) g.fillStyle(0x26211a, 1).fillRect(L, top + 66, R - L, 32);
  const strip = page.banner ? '#f1e8d0' : INK;
  const edge = page.banner ? 10 : 0;
  text(L + edge, top + 82, page.dateline, 14, '', strip).setOrigin(0, 0.5);
  if (page.banner) text(R - edge, top + 82, page.banner, 18, 'bold', strip).setOrigin(1, 0.5);
  else text(R, top + 82, 'Late edition  ·  Price two cents', 14).setOrigin(1, 0.5);
  rule(top + 96);

  const headline = type(scene, page.headline, 48, R - L, INK).setOrigin(0.5, 0).setPosition(0, top + 104);
  c.add(headline);
  const deck = text(0, Math.round(headline.y + headline.displayHeight), page.deck, 19).setOrigin(0.5, 0);
  if (deck.width > R - L) deck.setScale((R - L) / deck.width);
  const y = Math.round(deck.y + deck.displayHeight + 8);
  rule(y);

  // picture, caption and box on the left; the story on the right
  const colW = 352;
  const gap = 26;
  const bottom = H / 2 - 24;
  const box = text(L + colW / 2, 0, page.box, 15, 'bold').setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(colW - 28).setLineSpacing(0);
  const captions: Phaser.GameObjects.Text[] = [];
  const boxH = Math.round(box.height) + 18;
  const boxY = bottom - boxH;
  box.setY(boxY + 9);
  frame(L, boxY, colW, boxH);
  frame(L + 4, boxY + 4, colW - 8, boxH - 8);
  const p = page.picture;
  if (p && scene.textures.exists(textureKey(p))) {
    const caption = text(L + colW / 2, 0, p.caption, 14, '', FAINT).setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(colW - 10);
    const room = boxY - y - 14 - caption.height - 16;
    const img = engraving(scene, textureKey(p), colW - 8, room - 8).setOrigin(0.5, 0);
    img.setPosition(L + colW / 2, y + 16);
    c.add(img);
    frame(Math.round(img.x - img.displayWidth / 2) - 4, img.y - 4, img.displayWidth + 8, img.displayHeight + 8);
    caption.setY(img.y + img.displayHeight + 7);
    captions.push(caption);
  }
  g.fillStyle(0x8b7d5a, 1);
  for (let d = y + 14; d < bottom; d += 8) g.fillRect(L + colW + gap / 2 - 1, d, 2, 4);
  const story = text(L + colW + gap, y + 12, page.text, 20).setWordWrapWidth(R - L - colW - gap).setLineSpacing(1);
  for (let size = 19; size >= 13 && story.y + story.height > bottom; size--) story.setFontSize(lettering(size).fontSize);
  if (links) for (const t of [deck, story, box, ...captions]) linkPeople(scene, c, t, page.battle ?? null, (who) => popPerson(scene, who));
  return c;
}

/** Show front pages in turn, with a way back to the earlier ones. A page that leads to what really happened, or one come back to, can be left directly too. Resolves when the player is done. */
/** `summary`, if given, adds a Battle summary button that opens it and comes back to the same page. */
export async function showPapers(scene: Phaser.Scene, pages: FrontPage[], extra?: PaperExtra, summary?: () => Promise<void>): Promise<void> {
  const seen = new Set<number>();
  let i = 0;
  while (i < pages.length) {
    const again = seen.has(i);
    const leave = (again || pages[i].next === REALLY) && i < pages.length - 1 ? pages[pages.length - 1].next : undefined;
    const choice = await showPaper(scene, pages[i], { back: i > 0, leave, skip: again, spin: !again, extra, summary: !!summary });
    if (choice === 'extra') return extra!.go();
    if (choice === 'summary') {
      await summary!();
      seen.add(i);
      continue;
    }
    if (choice === 'leave') return;
    seen.add(i);
    i += choice === 'back' ? -1 : 1;
  }
}

type PaperChoice = 'next' | 'back' | 'leave' | 'extra' | 'summary';

/** Put one front page on the screen until a button is pressed. `leave` labels a button that skips the pages after it, as the space bar and Enter do with `skip`. */
function showPaper(scene: Phaser.Scene, page: FrontPage, { back, leave, skip, spin, extra, summary }: { back: boolean; leave?: string; skip: boolean; spin: boolean; extra?: PaperExtra; summary?: boolean }): Promise<PaperChoice> {
  return new Promise((resolve) => {
    const layer = scene.add.container(0, 0).setDepth(200);
    // a phone's screen is wider than the page; in a battle its own view darkens the sides
    const phone = onPhone();
    const wide = phone && scene.scene.key !== 'battle' ? 400 : 0;
    const shade = scene.add.rectangle(-wide, 0, GAME_W + 2 * wide, GAME_H, 0x000000, 0.6).setOrigin(0).setInteractive();
    // a click beside the paper goes on, or puts the last one away; one on it does nothing
    layer.add([shade, scene.add.zone(MIDDLE.x, MIDDLE.y, W, H).setInteractive()]);
    const paper = print(scene, page);
    layer.add(paper);

    let deaf = () => {};
    const close = (choice: PaperChoice) => {
      deaf();
      layer.destroy(true);
      resolve(choice);
    };
    const onward = () => close(leave && skip ? 'leave' : 'next');
    const landed = () => {
      const buttons: [string, () => void][] = [['Read more on Wikipedia', () => openPage(page.wikipedia)]];
      if (summary) buttons.push(['Battle summary', () => close('summary')]);
      if (extra) buttons.push([extra.label, () => close('extra')]);
      if (back) buttons.push([page.back ?? 'Back to the battle result', () => close('back')]);
      buttons.push([page.next, () => close('next')]);
      if (leave) buttons.push([leave, () => close('leave')]);
      const gap = 20;
      const w = Math.min(270, (GAME_W - 40) / buttons.length - gap);
      const h = phone ? 62 : 46;
      const y = phone ? (extra ? 632 : 648) : extra ? 648 : 655;
      const x0 = (GAME_W + gap - buttons.length * (w + gap)) / 2;
      buttons.forEach(([label, go], i) => layer.add(makeButton(scene, x0 + i * (w + gap), y, w, h, label, go, { fontSize: phone ? 20 : 17 })));
      if (extra) layer.add(scene.add.text(GAME_W / 2, 707, extra.note, { ...lettering(14), color: '#fff8e0' }).setOrigin(0.5));
      deaf = onAction(scene, 'next', onward);
      onTap(shade, onward);
    };
    const tilt = 0; // lying straight, or its pixels would blur
    paper.setAngle(tilt);
    if (!spin) return landed();
    sfx.play((s, t) => s.newspaper(t, 1.1));
    paper.setScale(0.02);
    scene.tweens.add({ targets: paper, scale: 1, duration: 1100, ease: 'Sine.In' });
    scene.tweens.add({ targets: paper, angle: { from: tilt - 1440, to: tilt }, duration: 1100, ease: 'Sine.Out', onComplete: landed });
  });
}
