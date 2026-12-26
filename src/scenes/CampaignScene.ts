import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { getAdvanced, watchRules } from '../ui/settings';
import { battlesOf, calendarNote, campaignEdge, campaignOf, campaignRule, careersIn, endCampaign, getCampaign, inMarch, lastFought, lockedBy, marching, nextPlan, planSide, readiness, LOSS_POINTS, nextBattle, openBattles, pointsFor, setCampaignRule, theaterOf, standing, veteransIn, victories, warSoFar, warStep, WIN_POINTS, type Campaign } from '../campaign';
import { lineageName, STAR_GIVES } from '../engine/veterans';
import { changesGame, OPEN_RULES, wholePercent } from '../engine/rules';
import type { Scenario, Side, WinReason } from '../engine/types';
import { planOf, WAR, WAR_ORDER } from '../scenario/campaigns';
import { comingSoon } from '../scenario/openPlans';
import { conditions } from '../scenario/conditions';
import { CAMPAIGN_STORY } from '../scenario/index';
import { PAPERS } from '../scenario/papers';
import { faceOf } from '../scenario/places';
import { lookBack } from '../ui/ending';
import { playOpening } from '../ui/interlude';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { enlarge, phoneBar, phoneScreen, together, PHONE_BOTTOM, PHONE_H, PHONE_TOP, type BarButton, type PhoneScreen } from '../ui/phoneMenu';
import { deskScale } from '../ui/phoneSize';
import { addAudioControls, MENU_OPTIONS } from '../ui/musicToggle';
import { mapHeight } from '../ui/screenSize';
import { drawWarMap, loadMaps, LAST, MAP_H, MAP_W, MARKER_FRAME, MARKERS_KEY, sideBadge, MARKERS_URL, type MapMarker, type MarkerState } from '../ui/warMap';
import { frontPages } from '../ui/frontPages';
import { campaignPages, loadPictures, showPapers } from '../ui/newspaper';
import { awardCampaign, campaignMedal, MAX_STARS, starsIn, wonOrLost } from '../medals';
import { averageStars, makeCampaignMedal, makeStars, makeWarMedal } from '../ui/medal';
import { makeMoment, SCENE_H, SCENE_W } from '../ui/storyScene';
import { lettering, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import { withChoices } from '../scenario/formationNames';
import { linkNames, linkWords } from '../ui/links';
import { flowAround } from '../ui/flow';
import { PICTURE, placePicture } from '../ui/placePictures';
import { popPage, popPlace, popupOpen } from '../ui/personPopup';
import { makeButton, makeScrollbar, panel, plaque, type PlaqueLook } from '../ui/widgets';
import { inWords, onTap } from '../ui/touch';
import type { BattleOptions } from './BattleScene';
import { unfinishedBattle } from '../saves';
import { dropBattle, startBattle } from './resume';
import { onAction } from '../ui/controls';
import { startOrAsk } from '../ui/giveUp';

/** Banner colour when no side is the player's. */
const plateOf = (side: Side | null | undefined): PlaqueLook => (side === 'union' ? 'blue' : side === 'confederate' ? 'red' : 'brown');

const HOW: Record<WinReason, string> = {
  objective: 'Took the objective',
  turnLimit: 'Held to the end',
  rout: 'Broke the enemy army',
  annihilation: 'Destroyed the enemy army',
  lesson: '',
};

/** "Army of the Potomac I", or for the whole war, which either side can lead, "The Whole War: Union". */
const campaignName = (c: Campaign): string => {
  const plan = planOf(c.plan);
  const extra = [c.side ? (plan.battles ? '' : SIDE_COLORS[c.side].name) : 'watching', c.annihilation ? 'annihilation' : '', changesGame(c.advanced) ? 'advanced' : ''].filter(Boolean).join(', ');
  return plan.name + (extra ? ` (${extra})` : '');
};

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
  if (earned.length) parts.push(`New veteran stars: ${earned.map((v) => `${label(v.lineage, v.stars)} (${STAR_GIVES[v.stars - 1]})`).join(', ')}.`);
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

/** The campaign that a finished one leads to: in the whole war the next that isn't finished, otherwise the next in its army's story. */
const goesOnWith = (c: Campaign): string | null => (inMarch(c.plan) ? (warStep(marching()!.side)?.plan ?? null) : nextPlan(planSide(c)));

/** The same, unless it can't be begun yet. */
const nextOpen = (c: Campaign): string | null => {
  const after = goesOnWith(c);
  return after && after !== c.plan && !lockedBy(after) ? after : null;
};

/** The campaign being played: the story and the score between battles. CampaignsScene is where one is chosen. */
export class CampaignScene extends Phaser.Scene {
  private reading = false;
  /** Set on a phone, which has a layout of its own. */
  private phone: PhoneScreen | null = null;
  /** A phone looks at the map through this, enlarged. It is put away while something lies over the screen. */
  private lens: Phaser.Cameras.Scene2D.Camera | null = null;
  private optionsOpen: () => boolean = () => false;
  private openOptions = () => {};

  constructor() {
    super('campaign');
  }

  preload() {
    loadMaps(this);
    if (!this.textures.exists(MARKERS_KEY)) this.load.spritesheet(MARKERS_KEY, MARKERS_URL, { frameWidth: MARKER_FRAME, frameHeight: MARKER_FRAME }); // stars if it fails
  }

  /** `ending` is set when the last battle has just been fought; `pick` is the open battle chosen to fight next; `results` shows the list of results so far, not the map. */
  create(data?: { ending?: boolean; pick?: string; results?: boolean }) {
    const c = getCampaign();
    if (!c) return void this.scene.start('campaigns');
    // one begun before it was taken off the menu waits in the save
    if (comingSoon(c.plan)) return void this.scene.start('campaigns', { plan: c.plan });
    this.reading = false;
    this.lens = null;
    const phone = (this.phone = phoneScreen(this, () => ({ pick: data?.pick, results: data?.results })));
    drawBackdrop(this, phone);
    if (!phone) drawHeading(this, 'Campaign');
    music.play('campaign', null, null, c.plan);
    // a campaign under way keeps the rules it began with
    const fixed = { rules: () => c.advanced, annihilation: () => c.annihilation, why: 'Locked: a campaign keeps its other rules.\nChanges count from the next battle.', open: { rules: [...OPEN_RULES], set: setCampaignRule } };
    const options = addAudioControls(this, MENU_OPTIONS.x, MENU_OPTIONS.y, MENU_OPTIONS.x - 16, 18, () => sfx.speak('Forward, march!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { fixed, size: MENU_OPTIONS, button: !phone });
    this.optionsOpen = options;
    this.openOptions = () => options.toggle(0, 0);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.hush());
    if (!phone) {
      makeButton(this, 30, GAME_H - 64, 160, 46, 'Main menu', () => this.scene.start('title'));
      makeButton(this, 202, GAME_H - 64, 160, 46, 'Campaigns', () => this.scene.start('campaigns'));
      makeButton(this, 374, GAME_H - 64, 176, 46, 'How it began', () => void this.replayOpening());
    }
    const listed = !!data?.results && !!nextBattle(c);
    onAction(this, 'back', () => this.reading || (listed ? this.scene.restart({ pick: data?.pick }) : this.scene.start('title')));

    if (listed) this.showResults(c, data?.pick);
    else this.showProgress(c, data?.pick);
    if (!nextBattle(c) && data?.ending) this.showEnding();
  }

  update() {
    this.lens?.setVisible(!this.reading && !popupOpen() && !this.optionsOpen());
  }

  /** The scenes and the newspaper that opened the campaign, again. */
  private async replayOpening() {
    if (this.reading) return;
    this.reading = true;
    const { plan, side } = getCampaign()!;
    const news = await campaignPages(this, plan, side, 'Back to the campaign');
    if (!this.scene.isActive()) return;
    await playOpening(this, plan, this.phone, news ? 'Read the news' : 'Back to the campaign');
    if (!this.scene.isActive()) return;
    if (news) await showPapers(this, news);
    this.time.delayedCall(0, () => (this.reading = false));
  }

  /** `onward` stands in for the way to the campaigns, where it leads too. */
  private topBar(phone: PhoneScreen, title: string, buttons: BarButton[], onward?: BarButton) {
    return phoneBar(this, phone, title, { label: 'Menu', w: 196, picture: 'back', go: () => this.scene.start('title') }, [onward ?? { label: 'Campaigns', w: 210, go: () => this.reading || this.scene.start('campaigns') }, ...buttons, { label: 'Options', w: 232, picture: 'gear', go: () => this.openOptions() }]);
  }

  /** The two pages of a campaign under way: the map, and the list of results. */
  private tabs(results: boolean, pick?: string) {
    const go = (to: boolean) => () => this.reading || to === results || this.scene.restart({ pick, results: to });
    makeButton(this, 236, 20, 130, 42, 'Map', go(false), { fontSize: 19, look: results ? undefined : 'gold' });
    makeButton(this, 376, 20, 150, 42, 'Results', go(true), { fontSize: 19, look: results ? 'gold' : undefined });
  }

  /** The results so far, as a list. */
  private showResults(c: Campaign, pick?: string) {
    const phone = this.phone;
    if (!phone) {
      this.tabs(true, pick);
      return void this.showReport(c, true);
    }
    this.topBar(phone, 'Results', [{ label: 'Map', w: 150, go: () => this.reading || this.scene.restart({ pick }) }, { label: 'How it began', w: 230, go: () => void this.replayOpening() }]);
    this.phoneReport(phone, c, true);
  }

  /** That list as large as a phone has room for under its bar. A tablet has room for more rows, and higher ones. */
  private phoneReport(phone: PhoneScreen, c: Campaign, soFar = false) {
    // on a low screen the rows are a little lower and the words under them fewer, which makes everything larger
    const k = Math.min(phone.w / 1110, (PHONE_BOTTOM - PHONE_TOP) / 492);
    let more = 0;
    const box = together(this, () => (more = this.showReport(c, soFar, (PHONE_BOTTOM - PHONE_TOP) / k - 566))).setScale(k);
    box.setPosition((phone.left + phone.right) / 2 - (GAME_W / 2) * k, (PHONE_TOP + PHONE_BOTTOM) / 2 - (360 + more / 2) * k);
  }

  /** The campaign's battles by name, to tap instead of the marks on the map: as many as there is room for, around the one that is open. */
  private rollOf(markers: MapMarker[], box: { x: number; y: number; w: number; h: number }, shown: string, { cols, high, size } = { cols: 2, high: 78, size: 21 }) {
    const all = getAdvanced().includes('allbattles') ? markers : markers.filter((m) => m.state !== 'closed');
    const gap = Math.round(high / 10);
    const rows = Math.max(1, Math.min(Math.ceil(all.length / cols), Math.floor(box.h / (high * 0.85))));
    const rowH = Math.min(high, box.h / rows);
    const w = (box.w - 12 * (cols - 1)) / cols;
    const at = all.findIndex((m) => m.id === shown);
    // a single row has the one before it and the one after it
    const from = rows === 1 ? Phaser.Math.Clamp(at - 1, 0, Math.max(0, all.length - cols)) : Phaser.Math.Clamp(Math.floor(at / cols) - rows + 2, 0, Math.max(0, Math.ceil(all.length / cols) - rows)) * cols;
    all.slice(from, from + rows * cols).forEach((m, i) => {
      const x = box.x + (i % cols) * (w + 12);
      const y = box.y + Math.floor(i / cols) * rowH;
      const on = m.id === shown;
      const back = this.add.rectangle(x, y, w, rowH - gap, on ? 0xffc21a : 0xe3eafa, on ? 0.75 : 0.8).setOrigin(0).setStrokeStyle(2, on ? 0x101c44 : 0x8a97bd);
      const mid = y + (rowH - gap) / 2;
      const title = this.text(x + size * 0.75, mid, m.label.split(',')[0], size, INK, 'bold').setOrigin(0, 0.5);
      const won = m.state === 'union' || m.state === 'confederate' ? m.state : null;
      const says = this.text(x + w - (won ? size * 1.9 : size * 0.7), mid, won ? '★'.repeat(m.stars ?? 0) : m.state === 'closed' ? 'To come' : 'To fight', size - 2, won ? '#a0701a' : '#55607f').setOrigin(1, 0.5);
      title.setScale(Math.min(1, (w - says.width - size * 3.3) / title.width));
      if (won) sideBadge(this, x + w - size, mid, won, size - 1);
      if (!m.onClick) return;
      onTap(back.setInteractive({ useHandCursor: true }), m.onClick);
      if (!this.phone) back.on('pointerover', () => back.setFillStyle(0xfff0a0, 1)).on('pointerout', () => back.setFillStyle(0xe3eafa, 0.8));
    });
  }

  /** Starting over loses progress, so a phone asks first. */
  private askStartOver() {
    this.reading = true;
    const box = together(this, () => {
      this.add.rectangle(-400, -400, GAME_W + 800, GAME_H + 800, 0x0b1433, 0.8).setOrigin(0).setInteractive();
      panel(this, 290, 210, 700, 290);
      this.text(GAME_W / 2, 240, 'Start the campaign over?', 30, INK, 'bold').setOrigin(0.5, 0);
      this.text(GAME_W / 2, 300, 'Its results and points are lost. Your medals are kept.', 21, '#55607f').setOrigin(0.5, 0);
      makeButton(this, 320, 390, 310, 84, 'Start over', () => this.newCampaign(), { look: 'red', fontSize: 25 });
      makeButton(this, 650, 390, 310, 84, 'Keep going', () => {
        box.destroy();
        this.time.delayedCall(0, () => (this.reading = false));
      }, { fontSize: 25 });
    }).setDepth(5000);
  }

  /** What the real war had come to, over the report. */
  private showEnding() {
    const campaign = getCampaign()!;
    const plan = planOf(campaign.plan);
    const { winner } = standing(campaign);
    const after = goesOnWith(campaign);
    const more = after && after !== plan.id && (inMarch(plan.id) || !plan.surrender) ? ` The ${inMarch(plan.id) ? 'war' : 'story'} goes on with ${planOf(after).name}.` : '';
    const close = () => {
      const c = getCampaign();
      const won = c && awardCampaign(c);
      const medal = () => (won ? this.showWarMedal(won) : void (this.reading = false));
      const war = () => (c && inMarch(c.plan) && !warStep(marching()!.side) ? this.showWarEnd(medal) : medal());
      const stars = c?.side ? campaignMedal(c.plan, c.side).stars : 0;
      this.time.delayedCall(0, () => (c?.side && stars ? this.showCampaignMedal(c.plan, c.side, war) : war()));
    };
    this.showPicture(plan.surrender ? 'surrender' : campaign.side && winner && winner !== campaign.side ? 'defeat' : `${winner ?? 'union'}-victory`, plan.surrender ? 'Appomattox Court House, April 9, 1865' : `${plan.name}: the end`, plan.ending + more, 'See the results', close);
  }

  /** A picture of how it ended over the whole screen, with a few words under it. */
  private showPicture(moment: Parameters<typeof makeMoment>[1], title: string, words: string, button: string, then: () => void) {
    this.reading = true;
    const k = 3;
    const w = SCENE_W * k;
    const x = (GAME_W - w) / 2;
    const y = 16;
    const layer = this.add.container(0, 0).setDepth(5000); // over the sound buttons too
    const below = y + SCENE_H * k + 10;
    const close = () => {
      deaf();
      layer.destroy();
      then();
    };
    // a phone is lower than this, and has room on both sides for larger words, with the title on the edge of their box
    const phone = this.phone;
    const small = phone ? deskScale(PHONE_H) : 1;
    const [left, right] = phone ? [phone.left, phone.right].map((v, i) => GAME_W / 2 + (v - GAME_W / 2) / small + (i ? -14 : 14)) : [x - 4, x + w + 4];
    const bw = phone ? 280 : 226;
    const bh = phone ? 76 : 50;
    const [top, high] = phone ? [below + 20, 88] : [below + 42, 66];
    const says = this.text(left + 26, top, withChoices(words, null), 15).setLineSpacing(1).setWordWrapWidth(right - left - bw - 72);
    for (const size of phone ? [28, 26, 24, 22, 20, 18, 16, 15, 14, 13] : [15, 14, 13]) if (says.setFontSize(lettering(size).fontSize).height <= high) break;
    layer.add([
      this.add.rectangle(-400, -400, GAME_W + 800, GAME_H + 800, 0x0b1433, 0.92).setOrigin(0).setInteractive(),
      makeMoment(this, moment, x, y, k),
      panel(this, left, below, right - left, 112),
      phone ? plaque(this, left + 26, below, title, 'blue', { size: 22 }) : this.text(left + 26, below + 14, title, 20, INK, 'bold'),
      says,
      makeButton(this, right - bw - 24, below + (112 - bh) / 2, bw, bh, button, close, { look: 'gold', fontSize: phone ? 25 : 19 }),
    ]);
    linkNames(this, layer, says, null, (p) => popPage(this, p));
    if (phone) layer.setScale(small).setPosition((GAME_W / 2) * (1 - small), (PHONE_H - GAME_H * small) / 2);
    const deaf = onAction(this, 'next', close);
  }

  /** All the campaigns of the whole war have been fought: how it came out, and its medal. */
  private showWarEnd(then: () => void) {
    const { side, lead } = marching()!;
    const war = warSoFar(side)!;
    const { points, winner, left } = standing(war);
    const plans = WAR_ORDER[side].map((id) => campaignOf(id)!);
    const won = plans.filter((c) => standing(c).winner === side).length;
    const who = SIDE_COLORS[side].name;
    const [first, second] = winner === 'confederate' ? [points.confederate, points.union] : [points.union, points.confederate];
    const words = [
      `${lead ? `You led the ${who} side through` : 'It took'} ${plans.length} campaigns and ${battlesOf(war).length} battles.${lead ? ` You won ${won} of the campaigns and ${victories(war, side)} of the battles` : ` The ${who} side won ${won} of the campaigns`}${left ? `, with ${Math.round(left[side] * 100)}% of the army left on average` : ''}.`,
      lead && won < plans.length ? `The war medal is for winning every campaign. Fight battles of the ${plans.length - won === 1 ? 'lost one' : 'lost ones'} again, and it can still be yours.` : '',
    ].filter(Boolean).join(' ');
    const title = winner ? `The ${winner === 'union' ? 'Union' : 'Confederacy'} wins your war, ${first} to ${second}` : `Your war is a draw, ${first} to ${second}`;
    this.showPicture(lead && winner && winner !== side ? 'defeat' : `${winner ?? 'union'}-victory`, title, words, 'Go on', () => {
      const stars = lead ? campaignMedal(WAR, side).stars : 0;
      this.time.delayedCall(0, () => (stars ? this.showCampaignMedal(WAR, side, then) : then()));
    });
  }

  /** The medal of a campaign that has been fought to its end. */
  private showCampaignMedal(plan: string, side: Side, then: () => void) {
    const { stars, average } = campaignMedal(plan, side);
    this.showMedal(side, planOf(plan).name, (x, y) => makeCampaignMedal(this, plan, side, stars, x, y, 4, true), stars, `Average ${averageStars(average)} stars`, `${stars < MAX_STARS ? `The average is always rounded down. To earn a better medal, win battles of this ${plan === WAR ? 'war' : 'campaign'} again with more stars.` : 'There is no better medal than this one.'} All your medals are in Achievements.`, then);
  }

  /** The war medal, the first time the player wins it as `side`. */
  private showWarMedal(side: Side) {
    this.showMedal(side, 'War medal', (x, y) => makeWarMedal(this, side, true, x, y, 3), 0, `You led the ${SIDE_COLORS[side].name} side to victory in every campaign of its armies.`, 'All your medals are in the medal box in Achievements.', () => (this.reading = false));
  }

  private showMedal(side: Side, title: string, make: (x: number, y: number) => Phaser.GameObjects.Container, stars: number, says: string, note: string, then: () => void) {
    this.reading = true;
    const layer = this.add.container(0, 0).setDepth(5000);
    const w = 620;
    const h = 520;
    const x = (GAME_W - w) / 2;
    const y = (GAME_H - h) / 2;
    const close = () => {
      deaf();
      layer.destroy();
      this.time.delayedCall(0, then);
    };
    const medal = make(GAME_W / 2, y + 170);
    layer.add([
      this.add.rectangle(-400, -400, GAME_W + 800, GAME_H + 800, 0x0b1433, 0.85).setOrigin(0).setInteractive(),
      panel(this, x, y, w, h),
      plaque(this, GAME_W / 2, y, title, side === 'union' ? 'blue' : 'red', { centred: true }),
      medal,
      ...(stars ? makeStars(this, stars, GAME_W / 2, y + 326, 3) : []),
      this.text(GAME_W / 2, y + (stars ? 354 : 340), says, 21, INK, 'bold').setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(w - 60),
      this.text(GAME_W / 2, y + (stars ? 392 : 408), note, 16, '#55607f').setOrigin(0.5, 0).setAlign('center').setLineSpacing(0).setWordWrapWidth(w - 60),
      makeButton(this, GAME_W / 2 - 113, y + h - 74, 226, 50, 'See the results', close, { look: 'gold', fontSize: 19 }),
    ]);
    if (this.phone) enlarge(layer, 1.3);
    medal.setScale(0.6).setAlpha(0);
    this.tweens.add({ targets: medal, scale: 1, alpha: 1, duration: 450, ease: 'Back.Out', onStart: () => sfx.play((s, t) => s.victory(t)) });
    const deaf = onAction(this, 'next', close);
  }

  private text(x: number, y: number, text: string, size: number, color = INK, style = '') {
    return this.add.text(x, y, text, { ...lettering(size, style), color, lineSpacing: 5 });
  }

  /** Make an area open the newspaper of a battle that has been fought. */
  private linkToPaper(c: Campaign, b: Scenario, x: number, y: number, w: number, h: number): Phaser.GameObjects.GameObject[] {
    const glow = this.add.graphics().lineStyle(4, 0xffc21a, 1).strokeRect(x, y, w, h).setVisible(false);
    const zone = this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => glow.setVisible(true));
    zone.on('pointerout', () => glow.setVisible(false));
    onTap(zone, () => {
      if (this.reading) return;
      music.unlock();
      sfx.play((s, t) => s.beep(t));
      void this.readPaper(c, b);
    });
    return [glow, zone];
  }

  /** What fighting a finished battle again does to the campaign. */
  private againNote = (c: Campaign, b: Scenario): string =>
    `The new result will replace this one in your campaign once the battle is over.${campaignRule(c, 'veterans') || campaignRule(c, 'generals') ? (c.order.at(-1) === b.id ? ' So will what it did to your brigades and generals.' : ' Your brigades and generals stay as they are.') : ''}`;

  private fightAgain(c: Campaign, b: Scenario, asking: (open: boolean) => void) {
    const data: BattleOptions = { battle: b.id, mode: c.side ?? 'watch', campaign: true, plan: c.plan, annihilation: c.annihilation, advanced: c.advanced };
    startOrAsk(this, data, this.phone, asking);
  }

  private async readPaper(c: Campaign, b: Scenario) {
    let asking = false;
    this.reading = true;
    await loadPictures(this, b.id);
    const extra = {
      label: c.side ? 'Fight it again' : 'Watch it again',
      note: this.againNote(c, b),
      go: () => this.fightAgain(c, b, (open) => (this.reading = asking = open)),
    };
    if (!this.scene.isActive()) return;
    await showPapers(this, frontPages(b, c.results[b.id], 'Back to the campaign'), extra);
    this.reading = asking;
  }

  private showProgress(c: Campaign, pick?: string) {
    const open = openBattles(c);
    if (!open.length) {
      const phone = this.phone;
      if (!phone) return void this.showReport(c);
      this.topBar(phone, campaignName(c), [
        // the bar has room for two: in the whole war the way on matters more than the ending, which has just been seen
        ...(inMarch(c.plan) ? [{ label: warStep(marching()!.side) ? 'The war goes on' : 'The Whole War', w: 260, look: 'gold' as const, go: () => this.reading || this.goOn(c) }] : [{ label: 'How it ended', w: 220, go: () => this.reading || this.showEnding() }]),
        { label: 'Start over', w: 190, go: () => this.askStartOver() },
      ], !inMarch(c.plan) && nextOpen(c) ? { ...(phone.w < 1300 ? { label: 'Next', w: 130 } : { label: 'Next campaign', w: 240 }), look: 'gold', go: () => this.reading || this.goOn(c) } : undefined);
      this.phoneReport(phone, c);
      return;
    }
    const held = unfinishedBattle(this);
    // one half fought in another campaign, or on its own, is lost when a battle begins here
    const waiting = held?.campaign && held.plan === c.plan ? held : undefined;
    // the one chosen, else one half fought, else the earliest
    const next = open.find((b) => b.id === pick) ?? open.find((b) => waiting?.campaign && b.id === waiting.id) ?? open[0];
    // a finished battle that was clicked on the map is described instead, until the next one is asked for
    const past = battlesOf(c).find((b) => b.id === pick && c.results[b.id]);
    const shown = past ?? next;

    // the war so far, on the map
    const phone = this.phone;
    const mapBox = { x: 30, y: 70, w: MAP_W + 28, h: MAP_H + 70 };
    // on a phone the map is drawn off the screen, and looked at through a camera that enlarges it
    const FAR = 3000;
    const side = phone ? 450 : 0;
    const zoom = phone ? Math.min((phone.w - side - 50) / MAP_W, (PHONE_BOTTOM - PHONE_TOP - 58) / MAP_H) : 1;
    let high = MAP_H; // of the map, before it is enlarged
    let foot = 0; // where the map's panel ends, key and all
    let roll: { x: number; y: number; w: number; h: number } | null = null;
    if (phone) {
      const x = phone.left + 10;
      const w = phone.w - side - 30;
      const mw = Math.round(MAP_W * zoom);
      // a tablet is higher than the map and the names of the battles so far: the map gets what is left over
      const listed = getAdvanced().includes('allbattles') ? battlesOf(c).length : battlesOf(c).filter((b) => c.results[b.id] || open.includes(b)).length;
      high = mapHeight(PHONE_BOTTOM - PHONE_TOP - 58, listed, zoom);
      const mh = Math.round(high * zoom);
      panel(this, x, PHONE_TOP, w, PHONE_BOTTOM - PHONE_TOP);
      foot = PHONE_TOP + 10 + mh + 48;
      // many phones and every tablet have room under it for the battles by name, three of them or more
      if (PHONE_BOTTOM - foot >= 100) roll = { x: x + 16, y: foot + 6, w: w - 32, h: PHONE_BOTTOM - foot - 20 };
      else foot = PHONE_BOTTOM;
      this.lens = this.cameras.add(x - phone.left + (w - mw) / 2, PHONE_TOP + 10, mw, mh).setZoom(zoom).centerOn(MAP_W / 2, FAR + high / 2);
    } else panel(this, mapBox.x, mapBox.y, mapBox.w, mapBox.h);
    const latest = c.order.at(-1);
    const markers: MapMarker[] = battlesOf(c).map((b) => {
      const winner = c.results[b.id]?.winner;
      const state: MarkerState = winner ?? (b === next ? 'next' : open.includes(b) ? 'open' : 'closed');
      const note = winner ? historyNote(b.id, winner) : '';
      const status = winner
        ? `${c.side ? wonOrLost(c, b.id) : `★ ${SIDE_COLORS[winner].name} victory`}${note ? ` ${note}` : ''}${b === shown ? '' : '\nClick to read about it'}`
        : b === next
          ? past ? 'Next: click to go back to it' : 'Next'
          : open.includes(b)
            ? 'Open: click to choose it'
            : 'To come';
      const onClick =
        (winner || open.includes(b)) && b !== shown
          ? () => {
              if (this.reading) return;
              sfx.play((s, t) => s.beep(t));
              this.scene.restart({ pick: b.id });
            }
          : undefined;
      const last = b.id === latest;
      return { id: b.id, label: `${b.title}, ${b.date}\n${last ? 'Just fought. ' : ''}${status}`, last, stars: starsIn(c, b.id) ?? 0, state, theater: theaterOf(b), onClick };
    });
    // the way from battle to battle in each theater, in the order they were fought
    const routes = (['East', 'West'] as const).map((t) => c.order.filter((id) => theaterOf(battlesOf(c).find((b) => b.id === id)!) === t));
    const area = { key: `${c.plan}:${c.order.length}:${next.id}`, ids: planOf(c.plan).battles, map: planOf(c.plan).map };
    // without Show all campaign battles, only those fought and those that can be fought next; redrawn when it changes
    let onMap: Phaser.GameObjects.GameObject[] = [];
    const drawMap = () => {
      for (const o of onMap) o.destroy();
      const all = getAdvanced().includes('allbattles');
      const some = markers.filter((m) => all || m.state !== 'closed');
      onMap = this.lens ? drawWarMap(this, 0, FAR, some, routes, this.lens, area, high) : drawWarMap(this, mapBox.x + 14, mapBox.y + 14, some, routes, undefined, area);
    };
    drawMap();
    if (roll) this.rollOf(markers, roll, shown.id, roll.h < 130 ? { cols: 3, high: 78, size: 19 } : undefined);
    let listed: Phaser.GameObjects.Container | null = null;
    const list = () => {
      if (phone) return;
      listed?.destroy();
      const y = mapBox.y + mapBox.h + 6;
      listed = together(this, () => {
        panel(this, mapBox.x, y, mapBox.w, GAME_H - 74 - y);
        this.rollOf(markers, { x: mapBox.x + 16, y: y + 12, w: mapBox.w - 32, h: GAME_H - 74 - y - 20 }, shown.id, { cols: 3, high: 35, size: 15 });
      });
    };
    list();
    const unwatch = watchRules(() => {
      drawMap();
      list();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, unwatch);
    // the key under the map
    let kx = phone ? phone.left + 44 : mapBox.x + 30;
    const ky = phone ? foot - 24 : mapBox.y + mapBox.h - 26;
    const keySize = phone ? 17 : 14;
    const sabers = this.textures.exists(MARKERS_KEY);
    for (const [frame, color, text] of [[0, 0xffc21a, 'Can be fought next'], [1, 0xa5abbd, 'To come'], [2, 0x2f4e8c, 'Union won'], [3, 0x9a2f22, 'Confederates won']] as [number, number, string][]) {
      if (sabers) this.add.image(kx, ky, MARKERS_KEY, frame).setScale(24 / MARKER_FRAME);
      else this.add.circle(kx, ky, 8, color).setStrokeStyle(2, 0x101c44);
      if (frame > 1) sideBadge(this, kx + 9, ky + 7, frame === 2 ? 'union' : 'confederate', 12);
      kx = this.text(kx + 14 + (frame > 1 ? 5 : 0), ky, text, keySize).setOrigin(0, 0.5).getBounds().right + 28;
    }
    if (latest) {
      this.add.circle(kx, ky, 9, 0xfff8e0, 0.55).setStrokeStyle(2, LAST);
      this.text(kx + 14, ky, 'Just fought', keySize).setOrigin(0, 0.5);
    }

    const SX = phone ? phone.right - side - 10 : mapBox.x + mapBox.w + 16;
    const SW = phone ? side : GAME_W - SX - 30;
    const TOP = phone ? PHONE_TOP + 62 : 118;
    const face = faceOf(shown.id);
    const visit = () => {
      if (face && !this.reading) popPlace(this, face);
    };
    if (phone) {
      this.topBar(phone, campaignName(c), [{ label: 'Results', w: 180, go: () => this.reading || this.scene.restart({ pick, results: true }) }, { label: 'Start over', w: 190, go: () => this.askStartOver() }]);
      panel(this, SX, PHONE_TOP, SW, PHONE_BOTTOM - PHONE_TOP);
      const name = this.text(SX + 24, PHONE_TOP + 18, shown.title, 28, INK, 'bold');
      name.setScale(Math.min(1, (SW - 48) / name.width));
      if (face) linkWords(this, this.add.container(0, 0), name, 0, shown.title.length, `link to ${face.id}`, visit);
    } else {
      this.tabs(false, pick);
      panel(this, SX, 70, SW, GAME_H - 74 - 70); // down to where the one on the left ends
      plaque(this, SX + SW / 2, 82, `${campaignName(c)}: ${shown.title}`, plateOf(c.side), { size: 20, centred: true, open: face && { words: shown.title, go: visit } });
    }

    let body: string[] = [];
    if (held && !waiting) body.push(`✕ Your battle in progress, ${held.title}, will be given up if you march to this one. Continue it from the main menu first.`);
    if (open.length > 1) body.push(`★ Choose your next battle: ${open.map((b) => `${b.title} in the ${theaterOf(b)}`).join(' or ')}. ${inWords('Click a gold marker')} on the map. This is ${next.title}.`);
    const before = lastFought(c, next);
    const last = before && c.results[before.id];
    if (inMarch(c.plan)) body.unshift(`The Whole War: campaign ${WAR_ORDER[marching()!.side].indexOf(c.plan) + 1} of ${WAR_ORDER[marching()!.side].length}.`);
    const calendar = calendarNote(c, next);
    if (calendar) body.push(calendar);
    body.push(c.side ? CAMPAIGN_STORY[next.id][c.side] : next.blurb, `Conditions and Weather: ${conditions(next)}`); // how the battle before went is told on its own page
    const edge = campaignEdge(c, next);
    if (edge) body.push(c.side ? `★ ${edge.text}` : `★ ${edge.unit.name} joins the ${SIDE_COLORS[edge.side].name} army, as a reward for winning the battle before.`);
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
    if (past) body = [lookBack(past, c.side, c.results[past.id].winner), c.side ? CAMPAIGN_STORY[past.id][c.side] : past.blurb, `Conditions and Weather: ${conditions(past)}`, `${c.side ? 'You can fight it again.' : 'You can watch it again.'} ${this.againNote(c, past)}`];
    const story = this.text(SX + 26, TOP, withChoices(body.join('\n\n'), shown, { side: c.side ?? undefined }), 18);
    // the picture of the place in the corner, and the text around it
    const k = phone ? 0.9 : 0.75;
    const [pw, ph] = [PICTURE.w * k, PICTURE.h * k];
    const wrap = (w: number) => (face ? flowAround(story, w, { w: pw + 20, h: ph + 8 }) : story.setWordWrapWidth(w));
    wrap(SW - 52);
    const pictureY = TOP + 3 + ph / 2;
    const picture = face && placePicture(this, face, SX + 26 + 3 + pw / 2, pictureY, k, visit);
    const ROOM = phone ? PHONE_BOTTOM - 116 - TOP - (past || (waiting?.campaign && waiting.id === next.id) ? 94 : 0) : past ? 372 : 430;
    for (const size of phone ? [21, 20] : [19, 18, 17, 16]) if (story.setFontSize(size).setLineSpacing(size > 17 ? 3 : 1).height <= ROOM) break;
    const names = this.add.container(0, 0);
    const link = (rows?: [number, number]) => {
      names.removeAll(true);
      linkNames(this, names, story, shown, (p) => this.reading || popPage(this, p), rows, { side: c.side ?? undefined });
    };
    // with more to say than fits at a readable size, it scrolls
    if (story.height <= ROOM) link();
    else {
      wrap(SW - 52 - 40);
      // by whole lines, so that none is cut in half
      const total = story.getWrappedText().length;
      const line = (story.height + story.lineSpacing) / total;
      const visible = Math.floor(ROOM / line);
      const show = (row: number) => {
        picture?.setY(pictureY - row * line).cut(row * line);
        story.setY(TOP - row * line).setCrop(0, row * line, story.width, visible * line);
        link([row, row + visible]);
      };
      show(0);
      // the wheel is for whatever the pointer is over: the map zooms with it
      makeScrollbar(this, SX + SW - 56, TOP, ROOM, { total, visible, onScroll: show, drag: SW - 60, paused: () => this.reading || popupOpen() || this.input.activePointer.x + (phone?.left ?? 0) < SX });
    }

    if (past) {
      const quiet = (go: () => void) => () => {
        if (this.reading) return;
        music.unlock();
        go();
      };
      const papers = quiet(() => void this.readPaper(c, past));
      const again = quiet(() => this.fightAgain(c, past, (asking) => (this.reading = asking)));
      const onward = quiet(() => this.scene.restart({ pick: next.id }));
      const x = SX + 20;
      const w = SW - 40;
      const half = (w - 12) / 2;
      const fight = c.side ? 'Fight it again' : 'Watch it again';
      if (phone) {
        // the names are too long for a finger's letters side by side
        makeButton(this, x, PHONE_BOTTOM - 196, w, 84, 'What the papers said', papers, { fontSize: 24 });
        makeButton(this, x, PHONE_BOTTOM - 102, half, 84, fight, again, { fontSize: 21 });
        makeButton(this, x + half + 12, PHONE_BOTTOM - 102, half, 84, 'Next battle', onward, { fontSize: 21, look: 'gold' });
        return;
      }
      makeButton(this, x, 504, half, 50, 'What the papers said', papers, { fontSize: 18 });
      makeButton(this, x + half + 12, 504, half, 50, fight, again, { fontSize: 18 });
      makeButton(this, x, 564, w, 52, `Next: ${next.title}`, onward, { fontSize: 21, look: 'gold' });
      this.startOverButton(GAME_W - 270, 240);
      return;
    }
    const half = waiting?.campaign && waiting.id === next.id;
    const march = () => {
      music.unlock();
      const data: BattleOptions = { battle: next.id, mode: c.side ?? 'watch', campaign: true, plan: c.plan, annihilation: c.annihilation, advanced: c.advanced };
      startBattle(this, data);
    };
    if (phone) {
      const bw = SW - 40;
      if (half)
        makeButton(this, SX + 20, PHONE_BOTTOM - 196, bw, 84, 'Resume battle', () => {
          music.unlock();
          held!.go();
        }, { fontSize: 26, look: 'gold' });
      makeButton(this, SX + 20, PHONE_BOTTOM - 102, bw, 84, half ? 'Start it again' : c.side ? 'March to battle' : 'Watch the battle', () => march(), { fontSize: 26, look: half ? undefined : 'gold' });
      return;
    }
    if (half) {
      makeButton(this, SX + 20, 564, SW / 2 - 30, 52, 'Resume battle', () => {
        music.unlock();
        held!.go();
      }, { fontSize: 21, look: 'gold' });
    }
    makeButton(
      this,
      half ? SX + SW / 2 + 10 : SX + SW / 2 - 140,
      564,
      half ? SW / 2 - 30 : 280,
      52,
      half ? 'Start it again' : c.side ? 'March to battle' : 'Watch the battle',
      march,
      { fontSize: 21, look: half ? undefined : 'gold' },
    );
    this.startOverButton(GAME_W - 270, 240);
  }

  /** From a finished campaign to the next: in the whole war straight into it, and after its last to how the war came out. */
  private goOn(c: Campaign) {
    const after = goesOnWith(c);
    if (inMarch(c.plan)) this.scene.start('campaigns', { plan: WAR, side: marching()!.side, goOn: !!after });
    else this.scene.start('campaigns', { plan: after ?? undefined });
  }

  /** Starting over loses progress, so it asks for a second click. */
  private startOverButton(x: number, w = 186) {
    const y = GAME_H - 64;
    const first = makeButton(this, x, y, w, 46, 'Start over', () => {
      first.destroy();
      makeButton(this, x, y, w, 46, w < 200 ? 'Erase? Again' : inWords('Erase progress? Click again'), () => this.newCampaign(), { fontSize: 15 });
    });
  }

  /** Forget this campaign, and go where it can be begun again. */
  private newCampaign() {
    const { plan } = getCampaign()!;
    const waiting = unfinishedBattle(this);
    if (waiting?.campaign && waiting.plan === plan) dropBattle(this); // it belongs to the old campaign
    endCampaign();
    this.scene.start('campaigns', { plan });
  }

  /** Every battle's result, the points and who won the whole campaign; or, `soFar`, who is ahead in one that goes on. `room`: how much higher than on the desktop it can be; what it takes of that comes back. */
  private showReport(c: Campaign, soFar = false, room = 0): number {
    // in the order they were fought while it goes on, and by date at the end
    const mine = battlesOf(c);
    const battles = soFar ? c.order.flatMap((id) => mine.filter((b) => b.id === id && c.results[id])) : mine;
    const { points, left, winner, tieBroken } = standing(c);
    const x = 90;
    const w = GAME_W - 2 * x;
    // a row for each battle of the campaign, as far as there is room; fewer, and higher, for a finger
    const shown = Phaser.Math.Clamp(mine.length, 6, this.phone ? 6 + Math.max(0, Math.floor(room / 58)) : 12);
    const low = room < 0;
    const line = low ? 24 : 0; // there is one line of words under the table, not two
    const rowH = Math.min((12 * 29 + room + line) / shown, 76);
    const more = rowH * shown - 12 * 29;
    panel(this, x, 80, w, 560 + more - line);
    const score = winner === 'confederate' ? `${points.confederate} to ${points.union}` : `${points.union} to ${points.confederate}`;
    const ahead = points.union === points.confederate ? null : winner;
    const title = soFar
      ? !battles.length
        ? 'No battles fought yet'
        : ahead
          ? `The ${ahead === 'union' ? 'Union' : 'Confederacy'} is ahead, ${score}`
          : `The points are level, ${score}`
      : winner ? `The ${winner === 'union' ? 'Union' : 'Confederacy'} wins the campaign${tieBroken ? ' on a tiebreak' : ''}, ${score}` : `The campaign is a draw, ${score}`;
    plaque(this, GAME_W / 2, 112, title, plateOf(soFar ? ahead : winner), { size: 28, centred: true, max: w - 40 });

    // with a side of one's own there is a column more, for the stars
    const cols = (c.side ? [30, 203, 469, 777, 837, 900, 965, 1020] : [30, 195, 465, 660, 755, 850, 935, 1015]).map((d) => x + d);
    const starX = x + 717;
    const row = (y: number, cells: string[], size: number, color = INK, style = '') =>
      cells.map((t, i) => this.text(cols[i], y, t, size, color, style).setOrigin(i < 3 ? 0 : 0.5, 0.5));
    const GREY = '#55607f';
    const head = this.phone ? 18 : 14;
    this.text((cols[4] + cols[5]) / 2, 164, 'Army left', head, GREY, 'bold').setOrigin(0.5);
    this.text((cols[6] + cols[7]) / 2, 164, 'Points', head, GREY, 'bold').setOrigin(0.5);
    row(184, ['Battle', 'Winner', 'How', 'Turn', 'Union', 'Conf.', 'Union', 'Conf.'], head, GREY, 'bold');
    if (c.side) this.text(starX, 184, 'Stars', head, GREY, 'bold').setOrigin(0.5);
    const rule = this.add.graphics().lineStyle(1.5, 0x8a97bd, 1);
    const percent = (v?: number) => (v === undefined ? '–' : v > 0 && v < 0.01 ? '<1%' : `${wholePercent(v)}%`);
    const right = battles.length > shown ? x + w - 56 : x + w - 24; // the scrollbar is beyond
    const roomy = rowH > 40; // what happened in history goes on a line of its own
    const size = this.phone ? 22 : roomy ? 18 : 16;
    let list: Phaser.GameObjects.Container | null = null;
    const holder = this.add.container(0, 0);
    const addRow = (b: Scenario, i: number) => {
      const y = 198 + (i + 0.5) * rowH;
      const r = c.results[b.id];
      const cells = row(y, ['', '', r.reason ? HOW[r.reason] : '–', r.turn ? String(r.turn) : '–', percent(r.left?.union), percent(r.left?.confederate), String(pointsFor(r, 'union')), String(pointsFor(r, 'confederate'))], size);
      cells[0].setStyle(lettering(size, 'bold')).setText(b.title);
      cells[0].setScale(Math.min(1, (cols[1] - cols[0] - 8) / cells[0].width));
      cells[2].setScale(Math.min(1, ((c.side ? starX - 40 : cols[3] - 30) - cols[2]) / Math.max(1, cells[2].width)));
      cells[1].setStyle({ ...lettering(size, 'bold'), color: SIDE_COLORS[r.winner].css }).setText(`★ ${SIDE_COLORS[r.winner].name}`);
      const note = historyNote(b.id, r.winner);
      list!.add(cells);
      const stars = starsIn(c, b.id);
      if (stars !== null) list!.add(makeStars(this, stars, starX, y, 1.5));
      if (note && roomy) {
        cells[1].setY(y - 11);
        list!.add(this.text(cols[1], y + 13, note, this.phone ? 18 : 13, GREY).setOrigin(0, 0.5));
      } else if (note) list!.add(this.text(cols[1] + cells[1].width + 6, y, note, 12, GREY, 'italic').setOrigin(0, 0.5));
      list!.add(this.linkToPaper(c, b, x + 22, y - rowH / 2, right - x - 22, rowH));
    };
    // those not fought yet, as far as the map has them
    const open = soFar ? openBattles(c) : [];
    const waiting = soFar ? mine.filter((b) => !c.results[b.id] && (open.includes(b) || getAdvanced().includes('allbattles'))) : [];
    let top = 0;
    const showRows = (from: number) => {
      top = from;
      list?.destroy();
      list = this.add.container(0, 0);
      holder.add(list);
      battles.slice(from, from + shown).forEach(addRow);
      waiting.slice(0, Math.max(0, shown - battles.length)).forEach((b, i) => {
        const y = 198 + (battles.length + i + 0.5) * rowH;
        const title = this.text(cols[0], y, b.title, size, GREY).setOrigin(0, 0.5);
        list!.add([title.setScale(Math.min(1, (cols[1] - cols[0] - 8) / title.width)), this.text(cols[1], y, open.includes(b) ? 'To fight' : 'To come', size, GREY).setOrigin(0, 0.5)]);
      });
    };
    for (let i = 0; i < shown; i++) rule.lineBetween(x + 24, 198 + i * rowH, right, 198 + i * rowH);
    const bar = makeScrollbar(this, right + 12, 198, shown * rowH, { total: battles.length, visible: shown, onScroll: showRows, drag: right - x, paused: () => this.reading });
    onAction(this, 'up', () => this.reading || bar.scrollTo(top - 1));
    onAction(this, 'down', () => this.reading || bar.scrollTo(top + 1));
    showRows(0);
    if (soFar) bar.scrollTo(battles.length - shown); // the latest is at the bottom
    const y = 198 + shown * rowH + 15;
    rule.lineStyle(3, 0x101c44, 1).lineBetween(x + 24, y - 14, x + w - 24, y - 14);
    if (c.side && battles.length) this.text(starX, y, `${battles.reduce((n, b) => n + (starsIn(c, b.id) ?? 0), 0)} of ${battles.length * MAX_STARS}`, 18, INK, 'bold').setOrigin(0.5);
    row(y, ['Total', `Union ${victories(c, 'union')}, Confederate ${victories(c, 'confederate')}`, '', '', percent(left?.union), percent(left?.confederate), String(points.union), String(points.confederate)], 18, INK, 'bold');

    const notes = [battles.length ? inWords('Click a battle to read its newspaper or fight it again.') : 'Battles are listed here once they have been fought.', `${WIN_POINTS} points for a win, ${LOSS_POINTS} for a loss.`];
    if (tieBroken && !soFar) notes.push(`The points are level, so the side with more of its army left on average wins.`);
    const to = mine.length - battles.length;
    if (c.side && soFar && battles.length) notes.push(`You lead the ${SIDE_COLORS[c.side].name} side, and have won ${victories(c, c.side)} of ${battles.length} so far, with ${to} still to come.`);
    else if (c.side && !soFar) notes.push(`You led the ${SIDE_COLORS[c.side].name} side and won ${victories(c, c.side)} of ${mine.length} battles.`);
    if (!soFar && planOf(c.plan).surrender) notes.push('However these battles went, the real war ended with the Union restored and slavery abolished.');
    if (low) notes.splice(0, notes.length, ...(!soFar && planOf(c.plan).surrender ? notes.slice(-1) : tieBroken && !soFar ? [notes[2]] : notes.slice(0, 2)));
    this.text(GAME_W / 2, y + 18, this.phone ? notes.join(' ') : [notes.slice(0, 2).join(' '), notes.slice(2).join(' ')].join('\n'), this.phone ? 19 : 14, GREY, 'italic').setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(w - 80);
    if (this.phone || soFar) return more - line; // they are in its top bar
    const after = goesOnWith(c);
    if (inMarch(c.plan) || nextOpen(c)) makeButton(this, 562, GAME_H - 64, 294, 46, after ? `Next: ${planOf(after).name}` : 'The whole war', () => this.reading || this.goOn(c), { fontSize: 18, look: 'gold' });
    makeButton(this, GAME_W - 270, GAME_H - 64, 240, 46, 'How the real one ended', () => this.showEnding(), { fontSize: 17 });
    this.startOverButton(GAME_W - 412, 130);
    return more;
  }
}
