import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { getAdvanced, getAnnihilation } from '../ui/settings';
import { campaignEdge, campaignRule, careersIn, endCampaign, getCampaign, lastFought, readiness, LOSS_POINTS, nextBattle, openBattles, pointsFor, theaterOf, standing, startCampaign, veteransIn, victories, WIN_POINTS, type Campaign } from '../campaign';
import { lineageName } from '../engine/veterans';
import { changesGame } from '../engine/rules';
import type { Scenario, Side, WinReason } from '../engine/types';
import { BATTLES, CAMPAIGN_STORY } from '../scenario/index';
import { PAPERS } from '../scenario/papers';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls } from '../ui/musicToggle';
import { frontPages, loadPictures, openingPages, showPapers } from '../ui/newspaper';
import { awardCampaign } from '../medals';
import { makeCampaignMedal } from '../ui/medal';
import { makeMoment, SCENE_H, SCENE_W } from '../ui/storyScene';
import { lettering, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import { makeButton, makeScrollbar, panel, plaque, type PlaqueLook } from '../ui/widgets';
import type { BattleOptions } from './BattleScene';
import { dropBattle, resumeBattle, startBattle, waitingBattle } from './resume';

const X = 190;
const W = GAME_W - 2 * X;
/** Banner colour when no side is the player's. */
const plateOf = (side: Side | null | undefined): PlaqueLook => (side === 'union' ? 'blue' : side === 'confederate' ? 'red' : 'brown');

const HOW: Record<WinReason, string> = {
  objective: 'Took the objective',
  turnLimit: 'Held to the end',
  rout: 'Broke the enemy army',
  annihilation: 'Destroyed the enemy army',
  lesson: '',
};

const campaignName = (c: Campaign): string => `${c.side ? SIDE_COLORS[c.side].name : 'Computer'}${c.annihilation ? ' annihilation' : ''}${changesGame(c.advanced) ? ' advanced' : ''} campaign`;

/** "(Historically: Union)" when the real battle ended differently, otherwise nothing. */
const historyNote = (id: string, winner: Side): string => {
  const real = PAPERS[id]?.realWinner;
  if (real === 'neither') return '(Historically: a draw)';
  return real && real !== winner ? `(Historically: ${SIDE_COLORS[real].name})` : '';
};

/**
 * The veterans, for the story before a battle: stars won and lost in the battle before, and who brings stars to
 * this one. Only the player's side, or both when the computer plays both. Empty without the rule.
 */
function veteranNote(c: Campaign, next: Scenario): string {
  if (!campaignRule(c, 'veterans')) return '';
  const mine = (k: string) => !c.side || k.startsWith(c.side + ':');
  const label = (k: string, stars: number) => `${c.side ? '' : `${SIDE_COLORS[k.split(':')[0] as Side].name} `}${lineageName(k)}${stars ? ' ' + '★'.repeat(stars) : ''}`;
  const parts: string[] = [];
  const earned = c.veteranNews.filter((v) => v.stars && mine(v.lineage));
  const lost = c.veteranNews.filter((v) => !v.stars && mine(v.lineage));
  if (earned.length) parts.push(`New veteran stars: ${earned.map((v) => label(v.lineage, v.stars)).join(', ')}.`);
  if (lost.length) parts.push(`Destroyed, and their stars lost: ${lost.map((v) => label(v.lineage, 0)).join(', ')}.`);
  const here = Object.entries(veteransIn(c, next)).filter(([k]) => mine(k));
  if (here.length) parts.push(`Veterans in this battle: ${here.map(([k, n]) => label(k, n)).join(', ')}.`);
  return parts.join(' ');
}

/**
 * Generals' careers, for the story before a battle: who was promoted or relieved in the battle before, and the
 * promoted and relieved who command in this one. Only the player's side, or both when the computer plays both.
 */
function careerNote(c: Campaign, next: Scenario): string {
  if (!campaignRule(c, 'generals')) return '';
  const mine = (s: Side) => !c.side || s === c.side;
  const who = (name: string, s: Side) => (c.side ? name : `${name} (${SIDE_COLORS[s].name})`);
  const parts: string[] = [];
  const said = c.careerNews.filter((n) => mine(n.side)).map((n) =>
    n.career === 'promoted' ? `${who(n.name, n.side)} is promoted after ${n.battle}.` : n.career === 'relieved' ? `${who(n.name, n.side)} is relieved after ${n.battle}.` : `${who(n.name, n.side)} is back in ordinary standing.`,
  );
  if (said.length) parts.push(`Dispatches: ${said.join(' ')}`);
  const here = Object.entries(careersIn(c, next))
    .map(([id, career]) => ({ ch: next.characters.find((ch) => ch.id === id)!, career }))
    .filter(({ ch }) => ch.side !== 'neutral' && mine(ch.side));
  const list = (career: string) => here.filter((h) => h.career === career).map((h) => who(h.ch.name, h.ch.side as Side));
  const up = list('promoted');
  const down = list('relieved');
  if (up.length) parts.push(`Promoted, their men deal 10% more damage: ${up.join(', ')}.`);
  if (down.length) parts.push(`Relieved, without their bonus: ${down.join(', ')}.`);
  return parts.join(' ');
}

/** Choose a side, then see the story and the score between battles. */
export class CampaignScene extends Phaser.Scene {
  private reading = false;

  constructor() {
    super('campaign');
  }

  /** `ending` is set when the last battle has just been fought; `pick` is the open battle chosen to fight next. */
  create(data?: { ending?: boolean; pick?: string }) {
    this.reading = false;
    drawBackdrop(this);
    drawHeading(this, 'Campaign');
    music.play('title');
    const c = getCampaign();
    // a campaign under way keeps the rules it began with; with none, they are chosen for the next one
    const fixed = c ? { rules: () => c.advanced, annihilation: () => c.annihilation, why: 'Locked: a campaign keeps the rules\nit began with.' } : undefined;
    addAudioControls(this, GAME_W - 134, 14, 16, GAME_H - 64, () => sfx.speak('Forward, march!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { fixed });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.hush());
    makeButton(this, 30, GAME_H - 64, 160, 46, 'Main menu', () => this.scene.start('title'));
    this.input.keyboard?.on('keydown-ESC', () => this.reading || this.scene.start('title'));

    if (c) this.showProgress(c, data?.pick);
    else this.chooseSide();
    if (c && !nextBattle(c) && data?.ending) this.showEnding();
  }

  /** The surrender, over the report. */
  private showEnding() {
    this.reading = true;
    const k = 3;
    const w = SCENE_W * k;
    const x = (GAME_W - w) / 2;
    const y = 16;
    const layer = this.add.container(0, 0).setDepth(5000); // over the sound buttons too
    const below = y + SCENE_H * k + 10;
    const close = () => {
      this.input.keyboard?.off('keydown-ENTER', close).off('keydown-SPACE', close);
      layer.destroy();
      const c = getCampaign();
      const won = c && awardCampaign(c);
      if (won) this.time.delayedCall(0, () => this.showCampaignMedal(won));
      else this.time.delayedCall(0, () => (this.reading = false));
    };
    layer.add([
      this.add.rectangle(0, 0, GAME_W, GAME_H, 0x14110d, 0.92).setOrigin(0).setInteractive(),
      makeMoment(this, 'surrender', x, y, k),
      panel(this, x - 4, below, w + 8, 112),
      this.text(x + 22, below + 14, 'Appomattox Court House, April 9, 1865', 20, INK, 'bold'),
      this.text(x + 22, below + 42, 'However your campaign went, this is how the real one ended. Lee surrendered his army to Grant, who let the men go home. The other Confederate armies soon gave up too. The Union was saved, and slavery was abolished.', 15).setLineSpacing(1).setWordWrapWidth(w - 290),
      makeButton(this, x + w - 246, below + 32, 226, 50, 'See the results', close, { look: 'gold', fontSize: 19 }),
    ]);
    this.input.keyboard?.on('keydown-ENTER', close).on('keydown-SPACE', close);
  }

  /** The campaign medal, the first time the player wins a campaign as `side`. */
  private showCampaignMedal(side: Side) {
    this.reading = true;
    const layer = this.add.container(0, 0).setDepth(5000);
    const w = 620;
    const h = 520;
    const x = (GAME_W - w) / 2;
    const y = (GAME_H - h) / 2;
    const close = () => {
      this.input.keyboard?.off('keydown-ENTER', close).off('keydown-SPACE', close);
      layer.destroy();
      this.time.delayedCall(0, () => (this.reading = false));
    };
    const medal = makeCampaignMedal(this, side, true, GAME_W / 2, y + 170, 3);
    layer.add([
      this.add.rectangle(0, 0, GAME_W, GAME_H, 0x14110d, 0.85).setOrigin(0).setInteractive(),
      panel(this, x, y, w, h),
      plaque(this, GAME_W / 2, y, 'Campaign medal', side === 'union' ? 'blue' : 'red', { centred: true }),
      medal,
      this.text(GAME_W / 2, y + 340, `You led the ${SIDE_COLORS[side].name} side to victory in the campaign.`, 21, INK, 'bold').setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(w - 60),
      this.text(GAME_W / 2, y + 400, 'It is kept in the medal box in Achievements.', 16, '#6b5d42').setOrigin(0.5, 0),
      makeButton(this, GAME_W / 2 - 113, y + h - 74, 226, 50, 'See the results', close, { look: 'gold', fontSize: 19 }),
    ]);
    medal.setScale(0.6).setAlpha(0);
    this.tweens.add({ targets: medal, scale: 1, alpha: 1, duration: 450, ease: 'Back.Out', onStart: () => sfx.play((s, t) => s.victory(t)) });
    this.input.keyboard?.on('keydown-ENTER', close).on('keydown-SPACE', close);
  }

  private text(x: number, y: number, text: string, size: number, color = INK, style = '') {
    return this.add.text(x, y, text, { ...lettering(size, style), color, lineSpacing: 5 });
  }

  /** Make an area open the newspaper of a battle that has been fought. */
  private linkToPaper(c: Campaign, b: Scenario, x: number, y: number, w: number, h: number): Phaser.GameObjects.GameObject[] {
    const glow = this.add.graphics().lineStyle(4, 0xf0b92c, 1).strokeRect(x, y, w, h).setVisible(false);
    const zone = this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => glow.setVisible(true));
    zone.on('pointerout', () => glow.setVisible(false));
    zone.on('pointerdown', () => {
      if (this.reading) return;
      music.unlock();
      sfx.play((s, t) => s.beep(t));
      void this.readPaper(c, b);
    });
    return [glow, zone];
  }

  /** Make an open battle's card choose it as the next to fight. */
  private linkToChoice(b: Scenario, x: number, y: number, w: number, h: number) {
    const glow = this.add.graphics().lineStyle(4, 0xf0b92c, 1).strokeRect(x, y, w, h).setAlpha(0.5);
    const zone = this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => glow.setAlpha(1));
    zone.on('pointerout', () => glow.setAlpha(0.5));
    zone.on('pointerdown', () => {
      if (this.reading) return;
      sfx.play((s, t) => s.beep(t));
      this.scene.restart({ pick: b.id });
    });
  }

  private async readPaper(c: Campaign, b: Scenario) {
    this.reading = true;
    await loadPictures(this, b.id);
    const extra = {
      label: c.side ? 'Fight it again' : 'Watch it again',
      note: 'The new result will replace this one in your campaign once the battle is over.',
      go: () => {
        const data: BattleOptions = { battle: b.id, mode: c.side ?? 'watch', campaign: true, annihilation: c.annihilation, advanced: c.advanced };
        startBattle(this, data);
      },
    };
    if (!this.scene.isActive()) return;
    await showPapers(this, frontPages(b, c.results[b.id], 'Back to the campaign'), extra);
    this.reading = false;
  }

  private chooseSide() {
    panel(this, X, 130, W, 480);
    plaque(this, GAME_W / 2, 136, 'Which side will you lead?', 'brown', { size: 28, centred: true });
    this.text(
      GAME_W / 2,
      206,
      `${getAdvanced().includes('choose') ? 'The war is fought in the East and in the West, and after each battle you choose which to fight next.' : 'You fight the battles in the order they happened.'} Win or lose, the war goes on to the next one, but a win brings extra troops to the battle after it. Each win is worth ${WIN_POINTS} points and each loss ${LOSS_POINTS}, and the totals decide the campaign. Your progress is saved in this browser.`,
      18,
    )
      .setOrigin(0.5, 0)
      .setAlign('center')
      .setWordWrapWidth(W - 120);
    let picked = false;
    const pick = async (side: Side | null) => {
      if (picked) return;
      picked = true;
      music.unlock();
      startCampaign(side, getAnnihilation(), getAdvanced());
      await showPapers(this, await openingPages(this, side, 'To the war'));
      this.scene.restart();
    };
    const bw = 390;
    makeButton(this, GAME_W / 2 - bw - 12, 330, bw, 80, 'Lead the Union', () => pick('union'), { look: 'blue', fontSize: 22 });
    makeButton(this, GAME_W / 2 + 12, 330, bw, 80, 'Lead the Confederacy', () => pick('confederate'), { look: 'red', fontSize: 22 });
    makeButton(this, GAME_W / 2 - bw - 12, 428, 2 * bw + 24, 64, 'Watch the computer play both sides', () => pick(null), { fontSize: 20 });
  }

  private showProgress(c: Campaign, pick?: string) {
    const open = openBattles(c);
    if (!open.length) return this.showReport(c);
    const waiting = waitingBattle(this)?.progress;
    // the one chosen, else one half fought, else the earliest
    const next = open.find((b) => b.id === pick) ?? open.find((b) => waiting?.campaign && b.id === waiting.id) ?? open[0];

    // the war so far
    const gap = 8;
    const rows = BATTLES.length > 16 ? 3 : 2;
    const small = rows > 2; // no room for dates
    const perRow = Math.ceil(BATTLES.length / rows);
    const cw = Math.min(220, (GAME_W - 60 + gap) / perRow - gap);
    const ch = small ? 48 : 66;
    BATTLES.forEach((b, i) => {
      const r = Math.floor(i / perRow);
      const count = Math.min(perRow, BATTLES.length - r * perRow);
      const x = (GAME_W + gap - count * (cw + gap)) / 2 + (i % perRow) * (cw + gap);
      const top = (small ? 68 : 80) + r * (ch + (small ? 3 : 6));
      panel(this, x, top, cw, ch, 1, b === next);
      const line = (y: number, text: string, size: number, color = INK, style = 'bold') => {
        const t = this.text(x + cw / 2, top + y, text, size, color, style).setOrigin(0.5);
        t.setScale(Math.min(1, (cw - 18) / t.width));
      };
      const note = c.results[b.id] ? historyNote(b.id, c.results[b.id].winner) : '';
      line(small ? (note ? 13 : 15) : 12, b.title, small ? (note ? 13 : 14) : 16);
      if (!small) line(27, b.date, 12, '#6b5d42', 'italic');
      const winner = c.results[b.id]?.winner;
      const at = small ? (note ? 25 : 31) : note ? 41 : 46;
      if (note) line(small ? 36 : 54, note, small ? 10 : 11, '#6b5d42', 'italic');
      if (!winner) line(at, b === next ? 'Next' : open.includes(b) ? 'Open' : 'To come', small ? 13 : 15, open.includes(b) && b !== next ? '#8a5a00' : INK);
      else if (c.side) line(at, winner === c.side ? '★ Won' : '✕ Lost', small ? 12 : 15);
      else line(at, `★ ${SIDE_COLORS[winner].name}`, small ? 12 : 15, SIDE_COLORS[winner].css);
      if (winner) this.linkToPaper(c, b, x, top, cw, ch);
      else if (open.includes(b) && b !== next) this.linkToChoice(b, x, top, cw, ch);
    });
    if (BATTLES.some((b) => c.results[b.id]))
      this.text(GAME_W / 2, 640, 'Click a finished battle to read its newspaper or fight it again.', 15, '#fff8e0', 'italic').setOrigin(0.5).setStroke('#1b1712', 4);

    panel(this, X, 226, W, 400);
    plaque(this, GAME_W / 2, 238, `${campaignName(c)}: ${next.title}`, plateOf(c.side), { size: 24, centred: true });

    const body: string[] = [];
    if (open.length > 1) body.push(`★ Choose your next battle: ${open.map((b) => `${b.title} in the ${theaterOf(b)}`).join(' or ')}. Click one above. This is ${next.title}.`);
    const before = lastFought(c, next);
    const last = before && c.results[before.id];
    if (last) {
      if (!c.side) body.push(`The ${SIDE_COLORS[last.winner].name} army won at ${before.title}.`);
      else body.push(last.winner === c.side ? `${before.title} was a victory.` : `${before.title} was a defeat, but the war is not over.`);
    }
    body.push(c.side ? CAMPAIGN_STORY[next.id][c.side] : next.blurb);
    const edge = campaignEdge(c, next);
    if (edge) body.push(c.side ? `★ ${edge.text}` : `★ ${edge.unit.name} joins the ${SIDE_COLORS[edge.side].name} army, as a reward for that win.`);
    const veterans = veteranNote(c, next);
    if (veterans) body.push(veterans);
    const careers = careerNote(c, next);
    if (careers) body.push(careers);
    const worn = readiness(c, next);
    if (worn && (worn.ready.union < 1 || worn.ready.confederate < 1)) {
      const pct = (s: Side) => `${Math.round(worn.ready[s] * 100)}%`;
      body.push(`Worn by ${worn.after.title}, the Union army starts at ${pct('union')} of its strength and the Confederate at ${pct('confederate')}. Reinforcements come fresh.`);
    }
    if (last) {
      const { points } = standing(c);
      body.push(`Campaign points: Union ${points.union}, Confederate ${points.confederate}`);
    }
    const story = this.text(X + 36, 272, body.join('\n\n'), 18).setWordWrapWidth(W - 72);
    for (const size of [21, 20, 19, 18, 17, 16, 15, 14]) if (story.setFontSize(size).setLineSpacing(size > 18 ? 4 : 1).height <= 284) break;

    const half = waiting?.campaign && waiting.id === next.id;
    if (half) {
      makeButton(this, GAME_W / 2 - 290, 564, 280, 52, 'Resume battle', () => {
        music.unlock();
        resumeBattle(this);
      }, { fontSize: 21, look: 'gold' });
    }
    makeButton(
      this,
      half ? GAME_W / 2 + 10 : GAME_W / 2 - 140,
      564,
      280,
      52,
      half ? 'Start it again' : c.side ? 'March to battle' : 'Watch the battle',
      () => {
        music.unlock();
        const data: BattleOptions = { battle: next.id, mode: c.side ?? 'watch', campaign: true, annihilation: c.annihilation, advanced: c.advanced };
        startBattle(this, data);
      },
      { fontSize: 21 },
    );
    // starting over loses progress, so ask for a second click
    const x = GAME_W - 270;
    const y = GAME_H - 64;
    const first = makeButton(this, x, y, 240, 46, 'Start over', () => {
      first.destroy();
      makeButton(this, x, y, 240, 46, 'Erase progress? Click again', () => this.newCampaign(), { fontSize: 15 });
    });
  }

  private newCampaign() {
    if (waitingBattle(this)?.progress.campaign) dropBattle(this); // it belongs to the old campaign
    endCampaign();
    this.scene.restart();
  }

  /** Every battle's result, the points and who won the whole campaign. */
  private showReport(c: Campaign) {
    const { points, left, winner, tieBroken } = standing(c);
    const x = 90;
    const w = GAME_W - 2 * x;
    panel(this, x, 80, w, 560);
    const score = winner === 'confederate' ? `${points.confederate} to ${points.union}` : `${points.union} to ${points.confederate}`;
    const title = winner ? `The ${winner === 'union' ? 'Union' : 'Confederacy'} wins the campaign${tieBroken ? ' on a tiebreak' : ''}, ${score}` : `The campaign is a draw, ${score}`;
    plaque(this, GAME_W / 2, 112, title, plateOf(winner), { size: 28, centred: true, max: w - 40 });

    const cols = [x + 30, x + 195, x + 465, x + 660, x + 755, x + 850, x + 935, x + 1015];
    const row = (y: number, cells: string[], size: number, color = INK, style = '') =>
      cells.map((t, i) => this.text(cols[i], y, t, size, color, style).setOrigin(i < 3 ? 0 : 0.5, 0.5));
    const GREY = '#6b5d42';
    this.text((cols[4] + cols[5]) / 2, 164, 'Army left', 14, GREY, 'bold').setOrigin(0.5);
    this.text((cols[6] + cols[7]) / 2, 164, 'Points', 14, GREY, 'bold').setOrigin(0.5);
    row(184, ['Battle', 'Winner', 'How', 'Turn', 'Union', 'Conf.', 'Union', 'Conf.'], 14, GREY, 'bold');
    const rule = this.add.graphics().lineStyle(1.5, 0x8b7d5a, 1);
    const right = x + w - 56; // the scrollbar is beyond
    const percent = (v?: number) => (v === undefined ? '–' : v > 0 && v < 0.01 ? '<1%' : `${Math.round(v * 100)}%`);
    const shown = Math.min(12, BATTLES.length);
    const rowH = 29;
    const size = 16;
    let list: Phaser.GameObjects.Container | null = null;
    const addRow = (b: Scenario, i: number) => {
      const y = 198 + (i + 0.5) * rowH;
      const r = c.results[b.id];
      const cells = row(y, ['', '', r.reason ? HOW[r.reason] : '–', r.turn ? String(r.turn) : '–', percent(r.left?.union), percent(r.left?.confederate), String(pointsFor(r, 'union')), String(pointsFor(r, 'confederate'))], size);
      cells[0].setStyle(lettering(size, 'bold')).setText(b.title);
      cells[1].setStyle({ ...lettering(size, 'bold'), color: SIDE_COLORS[r.winner].css }).setText(`★ ${SIDE_COLORS[r.winner].name}`);
      const note = historyNote(b.id, r.winner);
      list!.add(cells);
      if (note) list!.add(this.text(cols[1] + cells[1].width + 6, y, note, 12, GREY, 'italic').setOrigin(0, 0.5));
      list!.add(this.linkToPaper(c, b, x + 22, y - rowH / 2, right - x - 22, rowH));
    };
    let top = 0;
    const showRows = (from: number) => {
      top = from;
      list?.destroy();
      list = this.add.container(0, 0);
      BATTLES.slice(from, from + shown).forEach(addRow);
    };
    for (let i = 0; i < shown; i++) rule.lineBetween(x + 24, 198 + i * rowH, right, 198 + i * rowH);
    const bar = makeScrollbar(this, right + 12, 198, shown * rowH, { total: BATTLES.length, visible: shown, onScroll: showRows, paused: () => this.reading });
    this.input.keyboard?.on('keydown-UP', () => this.reading || bar.scrollTo(top - 1));
    this.input.keyboard?.on('keydown-DOWN', () => this.reading || bar.scrollTo(top + 1));
    showRows(0);
    const y = 198 + shown * rowH + 15;
    rule.lineStyle(3, 0x2b2419, 1).lineBetween(x + 24, y - 14, x + w - 24, y - 14);
    row(y, ['Total', `Union ${victories(c, 'union')}, Confederate ${victories(c, 'confederate')}`, '', '', percent(left?.union), percent(left?.confederate), String(points.union), String(points.confederate)], 18, INK, 'bold');

    const notes = ['Click a battle to read its newspaper or fight it again.', `${WIN_POINTS} points for a win, ${LOSS_POINTS} for a loss.`];
    if (tieBroken) notes.push(`The points are level, so the side with more of its army left on average wins.`);
    if (c.side) notes.push(`You led the ${SIDE_COLORS[c.side].name} side and won ${victories(c, c.side)} of ${BATTLES.length} battles.`);
    notes.push('However these battles went, the real war ended with the Union restored and slavery abolished.');
    this.text(GAME_W / 2, y + 18, notes.join(' '), 14, GREY, 'italic').setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(w - 80);
    makeButton(this, GAME_W / 2 - 140, GAME_H - 64, 280, 46, 'New campaign', () => this.newCampaign(), { fontSize: 21 });
    makeButton(this, GAME_W - 270, GAME_H - 64, 240, 46, 'How the war ended', () => this.showEnding());
  }
}
