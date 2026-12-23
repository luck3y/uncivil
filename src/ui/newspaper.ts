// The newspaper that spins onto the screen after a battle.

import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import type { BattleRecord } from '../campaign';
import type { Scenario, Side } from '../engine/types';
import { CAMPAIGN_OPENING, PAPERS, SUMTER_PRINT, type PaperPicture } from '../scenario/papers';
import { FONT, GAME_H, GAME_W, SIDE_COLORS } from './theme';
import { makeButton } from './widgets';
import { wanted as onPhone } from './phoneView';

// spelled out one by one so that the build finds and bundles each file
const FILES: Record<string, string> = {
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
const PAPER = 0xf1e8d0;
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
export async function openingPages(scene: Phaser.Scene, side: Side | null, last: string): Promise<FrontPage[]> {
  await loadPicture(scene, SUMTER_PRINT);
  const sides: Side[] = side ? [side] : ['union', 'confederate'];
  return sides.map((s, i) => ({ ...CAMPAIGN_OPENING[s], banner: 'EXTRA', picture: SUMTER_PRINT, next: i < sides.length - 1 ? 'In the South' : last, back: 'In the North' }));
}

export interface FrontPage {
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
  const common = { dateline: `${papers.place}, ${sc.date}`, wikipedia: papers.wikipedia };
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
      turnLimit: sc.contest && r.detail?.endsWith(' at nightfall.') ? r.detail : new Set(sc.objectives.map((o) => o.capturedBy)).size > 1 ? `After ${turn} turns of fighting, neither army could break the other.` : `After ${turn} turns of fighting, the attackers have given up.`,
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
      next: asReal ? last : 'What really happened',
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

function print(scene: Phaser.Scene, page: FrontPage): Phaser.GameObjects.Container {
  const c = scene.add.container(MIDDLE.x, MIDDLE.y);
  const L = -W / 2 + PAD;
  const R = W / 2 - PAD;
  const top = -H / 2;
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.35).fillRect(-W / 2 + 7, top + 9, W, H);
  g.fillStyle(0xd9cba6, 1).fillRect(-W / 2 + 3, top + 4, W, H); // the pages behind
  g.fillStyle(PAPER, 1).fillRect(-W / 2, top, W, H);
  g.lineStyle(1, 0xb7a77f, 1).strokeRect(-W / 2, top, W, H);
  c.add(g);
  const rule = (y: number, thick = 1) => g.fillStyle(0x26211a, 1).fillRect(L, y, R - L, thick);
  const text = (x: number, y: number, s: string, size: number, style = '', color = INK) => {
    const t = scene.add.text(x, y, s, { fontFamily: FONT, fontSize: `${size}px`, color, fontStyle: style });
    c.add(t);
    return t;
  };

  text(0, top + 14, 'The Camp Courier', 42, 'bold').setOrigin(0.5, 0);
  rule(top + 68, 3);
  if (page.banner) g.fillStyle(0x26211a, 1).fillRect(L, top + 68, R - L, 28);
  const strip = page.banner ? '#f1e8d0' : INK;
  const edge = page.banner ? 10 : 0;
  text(L + edge, top + 74, page.dateline, 13, 'italic', strip);
  if (page.banner) text(R - edge, top + 82, page.banner, 18, 'bold', strip).setOrigin(1, 0.5);
  else text(R, top + 74, 'Late edition  ·  Price two cents', 13, 'italic').setOrigin(1, 0);
  rule(top + 95);

  const headline = text(0, top + 102, page.headline, 46, 'bold').setOrigin(0.5, 0);
  if (headline.width > R - L) headline.setFontSize(Math.floor((46 * (R - L)) / headline.width));
  const deck = text(0, headline.y + headline.height + 2, page.deck, 19, 'italic').setOrigin(0.5, 0);
  const y = deck.y + deck.height + 10;
  rule(y);

  // picture, caption and box on the left; the story on the right
  const colW = 352;
  const gap = 26;
  const bottom = H / 2 - 24;
  const box = text(L + colW / 2, 0, page.box, 14, 'bold').setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(colW - 24).setLineSpacing(2);
  const boxH = box.height + 16;
  const boxY = bottom - boxH;
  box.setY(boxY + 8);
  g.lineStyle(1.5, 0x26211a, 1).strokeRect(L, boxY, colW, boxH);
  g.lineStyle(0.5, 0x26211a, 1).strokeRect(L + 3, boxY + 3, colW - 6, boxH - 6);
  const p = page.picture;
  if (p && scene.textures.exists(textureKey(p))) {
    const caption = text(L + colW / 2, 0, p.caption, 12.5, 'italic', FAINT).setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(colW - 10);
    const room = boxY - y - 14 - caption.height - 16;
    const img = scene.add.image(L + colW / 2, y + 14, textureKey(p)).setOrigin(0.5, 0).setTint(PAPER);
    img.setScale(Math.min(colW / img.width, room / img.height));
    c.add(img);
    g.lineStyle(2, 0x26211a, 1).strokeRect(img.x - img.displayWidth / 2 - 1, img.y - 1, img.displayWidth + 2, img.displayHeight + 2);
    caption.setY(img.y + img.displayHeight + 5);
  }
  g.fillStyle(0x8b7d5a, 1).fillRect(L + colW + gap / 2, y + 12, 1, bottom - y - 12);
  const story = text(L + colW + gap, y + 12, page.text, 20).setWordWrapWidth(R - L - colW - gap).setLineSpacing(3);
  for (let size = 19; size >= 13 && story.y + story.height > bottom; size--) story.setFontSize(size);
  return c;
}

/** Show front pages in turn, with a way back to the earlier ones, which can then be left directly too. Resolves when the player is done. */
/** `summary`, if given, adds a Battle summary button that opens it and comes back to the same page. */
export async function showPapers(scene: Phaser.Scene, pages: FrontPage[], extra?: PaperExtra, summary?: () => Promise<void>): Promise<void> {
  const seen = new Set<number>();
  let i = 0;
  while (i < pages.length) {
    const again = seen.has(i);
    const leave = again && i < pages.length - 1 ? pages[pages.length - 1].next : undefined;
    const choice = await showPaper(scene, pages[i], { back: i > 0, leave, spin: !again, extra, summary: !!summary });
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

/** Put one front page on the screen until a button is pressed. `leave` labels a button that skips the pages after it. */
function showPaper(scene: Phaser.Scene, page: FrontPage, { back, leave, spin, extra, summary }: { back: boolean; leave?: string; spin: boolean; extra?: PaperExtra; summary?: boolean }): Promise<PaperChoice> {
  return new Promise((resolve) => {
    const layer = scene.add.container(0, 0).setDepth(200);
    // a phone's screen is wider than the page; in a battle its own view darkens the sides
    const phone = onPhone();
    const wide = phone && scene.scene.key !== 'battle' ? 400 : 0;
    layer.add(scene.add.rectangle(-wide, 0, GAME_W + 2 * wide, GAME_H, 0x000000, 0.6).setOrigin(0).setInteractive());
    const paper = print(scene, page);
    layer.add(paper);

    const keys = scene.input.keyboard;
    const close = (choice: PaperChoice) => {
      keys?.off('keydown-SPACE', onward);
      keys?.off('keydown-ENTER', onward);
      layer.destroy(true);
      resolve(choice);
    };
    const onward = () => close(leave ? 'leave' : 'next');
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
      if (extra) layer.add(scene.add.text(GAME_W / 2, 707, extra.note, { fontFamily: FONT, fontSize: '13px', color: '#fff8e0', fontStyle: 'italic' }).setOrigin(0.5));
      keys?.on('keydown-SPACE', onward);
      keys?.on('keydown-ENTER', onward);
    };
    const tilt = -1.2;
    paper.setAngle(tilt);
    if (!spin) return landed();
    sfx.play((s, t) => s.newspaper(t, 1.1));
    paper.setScale(0.02);
    scene.tweens.add({ targets: paper, scale: 1, duration: 1100, ease: 'Sine.In' });
    scene.tweens.add({ targets: paper, angle: { from: tilt - 1440, to: tilt }, duration: 1100, ease: 'Sine.Out', onComplete: landed });
  });
}
