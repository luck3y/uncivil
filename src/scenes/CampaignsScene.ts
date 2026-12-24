import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { campaignOf, chooseCampaign, getCampaign, lockedBy, LOSS_POINTS, nextBattle, nextPlan, openBattles, openIn, planSide, standing, startCampaign, theaterOf, victories, WIN_POINTS } from '../campaign';
import type { Side } from '../engine/types';
import { battlesIn, planOf, plansFor, spanOf, WAR, type Plan } from '../scenario/campaigns';
import { playOpening } from '../ui/interlude';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls } from '../ui/musicToggle';
import { campaignPages, showPapers } from '../ui/newspaper';
import { phoneBar, phoneScreen, PHONE_BOTTOM, PHONE_TOP, type PhoneScreen } from '../ui/phoneMenu';
import { getAdvanced, getAnnihilation, watchRules } from '../ui/settings';
import { GAME_H, GAME_W, INK, INK_NUM, lettering, SIDE_COLORS } from '../ui/theme';
import { drawTimeline } from '../ui/timeline';
import { onTap } from '../ui/touch';
import { drawWarMap, loadMaps, MAP_H, MAP_W, MARKER_FRAME, MARKERS_KEY, MARKERS_URL, type MapMarker, type MarkerState } from '../ui/warMap';
import { makeButton, panel } from '../ui/widgets';
import { onAction, type Heard } from '../ui/controls';

const GREY = '#6b5d42';
const LIST = { x: 30, y: 80, w: 324, h: 560 };
const BOX = { x: 366, y: 80, w: 884, h: 560 };
/** The map, and beside it the facts. */
const MAP = { x: BOX.x + 16, y: BOX.y + 50 };
const SIDE_X = MAP.x + MAP_W + 14;
const TABS = { map: 'The map', timeline: 'Timeline' } as const;
type Tab = keyof typeof TABS;

/** How far a campaign has got, in a few words. */
function stateOf(plan: Plan, side: Side): string {
  const after = lockedBy(plan.id);
  if (after) return `After ${planOf(after).army} ${planOf(after).numeral}`.trim();
  const c = campaignOf(plan.id);
  if (!c) return plan.id === nextPlan(side) ? 'Next in the story' : 'Not begun';
  if (nextBattle(c)) return 'Under way';
  const { winner } = standing(c);
  return !c.side ? 'Finished' : !winner ? 'Finished, a draw' : winner === c.side ? '★ Finished, won' : '✕ Finished, lost';
}

/** Choose a campaign: the list, and for each a map with the battles fought and the next one (in gray while it is locked), or the timeline of them all. */
export class CampaignsScene extends Phaser.Scene {
  private picked = WAR;
  /** Whose campaigns are listed. */
  private side: Side = 'union';
  private tab: Tab = 'map';
  private page: Phaser.GameObjects.GameObject[] = [];
  private lens: Phaser.Cameras.Scene2D.Camera | null = null;
  private phone: PhoneScreen | null = null;
  /** On a phone the list and a campaign each have the whole screen: whether it is the campaign. */
  private opened = false;
  private started = false;
  private optionsOpen: () => boolean = () => false;
  private openOptions = () => {};

  constructor() {
    super('campaigns');
  }

  preload() {
    loadMaps(this);
    if (!this.textures.exists(MARKERS_KEY)) this.load.spritesheet(MARKERS_KEY, MARKERS_URL, { frameWidth: MARKER_FRAME, frameHeight: MARKER_FRAME });
  }

  create(data?: { plan?: string; side?: Side; opened?: boolean; tab?: Tab }) {
    this.page = [];
    this.lens = null;
    this.started = false;
    this.opened = data?.opened ?? !!data?.plan;
    this.tab = data?.tab ?? 'map';
    const now = getCampaign();
    this.side = data?.side ?? (data?.plan ? planOf(data.plan).side : null) ?? planSide(now);
    this.picked = data?.plan ?? (now && nextBattle(now) ? now.plan : (nextPlan(this.side) ?? WAR));
    const phone = (this.phone = phoneScreen(this, () => ({ plan: this.picked, side: this.side, opened: this.opened, tab: this.tab })));
    drawBackdrop(this, phone);
    if (!phone) drawHeading(this, 'Campaigns');
    music.play('campaign');
    const options = addAudioControls(this, GAME_W - 134, 14, GAME_W - 150, 18, () => sfx.speak('Forward, march!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { button: !phone });
    this.optionsOpen = options;
    this.openOptions = () => options.toggle(0, 0);
    const unwatch = watchRules(() => this.draw(phone));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      sfx.hush();
      unwatch();
    });
    const leave = () => this.scene.start('title');
    if (!phone) makeButton(this, LIST.x, GAME_H - 64, 160, 46, 'Main menu', leave);
    onAction(this, 'back', () => {
      if (this.started) return;
      if (phone && (this.opened || this.tab === 'timeline')) this.go(phone, { opened: false, tab: 'map' });
      else leave();
    });
    const step = (by: number) => (ev: Heard) => {
      ev.preventDefault(); // or the page scrolls as well
      const plans = plansFor(this.side);
      const i = Phaser.Math.Clamp(plans.findIndex((p) => p.id === this.picked) + by, 0, plans.length - 1);
      if (!phone && !this.started && plans[i].id !== this.picked) this.go(phone, { plan: plans[i].id });
    };
    onAction(this, 'up', step(-1));
    onAction(this, 'down', step(1));
    this.draw(phone);
  }

  update() {
    this.lens?.setVisible(!this.started && !this.optionsOpen());
  }

  private go(phone: PhoneScreen | null, to: { plan?: string; opened?: boolean; tab?: Tab }) {
    // after this click has run its course: the page under it is about to go
    this.time.delayedCall(0, () => {
      this.picked = to.plan ?? this.picked;
      this.opened = to.opened ?? this.opened;
      this.tab = to.tab ?? this.tab;
      this.draw(phone);
    });
  }

  /** Go over to the other side's campaigns: to the one being played, if it is among them, or the next in its story. */
  private turnTo(phone: PhoneScreen | null, side: Side) {
    if (side === this.side) return;
    const now = getCampaign();
    this.side = side;
    this.go(phone, { plan: now && nextBattle(now) && planSide(now) === side ? now.plan : (nextPlan(side) ?? WAR) });
  }

  /** The two tabs over the list. The one shown has a gold frame. */
  private sideTabs(phone: PhoneScreen | null, x: number, y: number, w: number, h: number) {
    const gap = phone ? 20 : 8;
    const each = (w - gap) / 2;
    (['union', 'confederate'] as const).forEach((side, i) => {
      const at = x + i * (each + gap);
      makeButton(this, at, y, each, h, SIDE_COLORS[side].name, () => this.turnTo(phone, side), { look: side === 'union' ? 'blue' : 'red', fontSize: phone ? 26 : 15 });
      if (side === this.side) this.add.rectangle(at - 3, y - 3, each + 6, h + 6).setOrigin(0).setStrokeStyle(4, 0xf0b92c);
    });
  }

  private draw(phone: PhoneScreen | null) {
    for (const o of this.page) o.destroy();
    if (this.lens) this.cameras.remove(this.lens);
    this.lens = null;
    const before = new Set(this.children.list);
    if (!phone) this.drawDesktop();
    else if (this.opened) this.drawPhoneCampaign(phone);
    else if (this.tab === 'timeline') this.drawPhoneTimeline(phone);
    else this.drawPhoneList(phone);
    this.page = this.children.list.filter((o) => !before.has(o));
  }

  private text(x: number, y: number, text: string, size: number, color = INK, style = '') {
    return this.add.text(x, y, text, { ...lettering(size, style), color, lineSpacing: 3 });
  }

  /** One campaign in the list: its name, when it was, and how far it has got. */
  private row(plan: Plan, x: number, y: number, w: number, h: number, size: number, pick: () => void) {
    const picked = plan.id === this.picked;
    const locked = !!lockedBy(plan.id);
    const fill = (over: boolean) => box.setFillStyle(picked ? 0xffd84a : over ? 0xfff6d8 : 0xe0d1a8, picked || over ? 1 : 0.55);
    const box = this.add.rectangle(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
    fill(false);
    if (picked) box.setStrokeStyle(2, INK_NUM);
    box.on('pointerover', () => fill(true)).on('pointerout', () => fill(false));
    onTap(box, () => {
      sfx.play((s, t) => s.beep(t));
      pick();
    });
    // one that has been begun counts the battles fought: 1/7
    const battles = battlesIn(plan.id);
    const c = campaignOf(plan.id);
    const count = c ? `${battles.filter((b) => c.results[b.id]).length}/${battles.length}` : battles.length;
    const name = this.text(x + 10, y + h * 0.31, `${plan.name} (${count})`, size, locked ? GREY : INK, 'bold').setOrigin(0, 0.5);
    name.setScale(Math.min(1, (w - 20) / name.width));
    const says = this.text(x + 10, y + h * 0.72, `${spanOf(plan.id)}  ·  ${stateOf(plan, this.side)}`, size * 0.8, GREY).setOrigin(0, 0.5);
    says.setScale(Math.min(1, (w - 20) / says.width));
  }

  /** The battles on the map: those fought, and those that can be fought next. All of them with the option for it. */
  private drawMap(x: number, y: number) {
    const c = campaignOf(this.picked);
    const locked = !!lockedBy(this.picked);
    const all = getAdvanced().includes('allbattles');
    const mine = battlesIn(this.picked);
    const open = locked ? [] : c ? openBattles(c) : openIn(this.picked, {});
    const markers: MapMarker[] = mine.flatMap((b) => {
      const winner = c?.results[b.id]?.winner;
      const state: MarkerState = winner ?? (open.includes(b) ? 'open' : 'closed');
      if (state === 'closed' && !all && !(locked && b === mine[0])) return []; // a locked campaign shows where it begins
      const says = winner ? (c!.side ? (winner === c!.side ? '★ Won' : '✕ Lost') : `★ ${SIDE_COLORS[winner].name} victory`) : state === 'open' ? 'Can be fought next' : locked && b === mine[0] ? 'Begins here, once it is open' : 'To come';
      return [{ id: b.id, label: `${b.title}, ${b.date}\n${says}`, state, theater: theaterOf(b), last: !!winner && c!.order.at(-1) === b.id }];
    });
    const routes = c ? (['East', 'West'] as const).map((t) => c.order.filter((id) => theaterOf(mine.find((b) => b.id === id)!) === t)) : [];
    drawWarMap(this, x, y, markers, routes, this.lens ?? undefined, { key: `${this.picked}:${c?.order.length ?? '-'}:list`, ids: planOf(this.picked).battles, map: planOf(this.picked).map });
  }

  /** When it was, how many battles, and how it stands. */
  private facts(): string[] {
    const c = campaignOf(this.picked);
    const mine = battlesIn(this.picked);
    const out = [spanOf(this.picked), `${mine.length} battles`];
    if (!c) return [...out, `A win is worth ${WIN_POINTS} points and a loss ${LOSS_POINTS}`];
    const { points } = standing(c);
    const fought = mine.filter((b) => c.results[b.id]).length;
    out.push(`${fought} fought${c.side ? `: ${victories(c, c.side)} won, ${fought - victories(c, c.side)} lost` : ''}`);
    if (fought) out.push(`Points: Union ${points.union}, Confederate ${points.confederate}`);
    const next = nextBattle(c);
    if (next && openBattles(c).length === 1) out.push(`Next: ${next.title}`);
    return out;
  }

  /** What can be done with the campaign: carry on, or begin it as one side, or watch. */
  private actions(): { label: string; look?: 'gold' | 'blue' | 'red'; go: () => void }[] {
    if (lockedBy(this.picked)) return [];
    const c = campaignOf(this.picked);
    if (c)
      return [
        {
          label: nextBattle(c) ? 'Continue this campaign' : 'See the results',
          look: 'gold',
          go: () => {
            music.unlock();
            chooseCampaign(this.picked);
            this.scene.start('campaign');
          },
        },
      ];
    return [
      ...(planOf(this.picked).side !== 'confederate' ? [{ label: 'Lead the Union', look: 'blue' as const, go: () => void this.begin('union') }] : []),
      ...(planOf(this.picked).side !== 'union' ? [{ label: 'Lead the Confederacy', look: 'red' as const, go: () => void this.begin('confederate') }] : []),
      { label: 'Watch the computer', go: () => void this.begin(null) },
    ];
  }

  private async begin(side: Side | null) {
    if (this.started) return;
    this.started = true;
    music.unlock();
    const plan = this.picked;
    startCampaign(plan, side, getAnnihilation(), getAdvanced());
    // the news of Fort Sumter, or of what the other armies have been doing
    const news = await campaignPages(this, plan, side, 'To the war');
    if (!this.scene.isActive()) return;
    await playOpening(this, plan, this.phone, news ? 'Read the news' : 'To the war');
    if (!this.scene.isActive()) return;
    if (news) await showPapers(this, news);
    this.scene.start('campaign');
  }

  private drawDesktop() {
    panel(this, LIST.x, LIST.y, LIST.w, LIST.h);
    const plans = plansFor(this.side);
    const top = LIST.y + 54;
    const rowH = Math.min(48, (LIST.h - 68) / plans.length);
    this.sideTabs(null, LIST.x + 17, LIST.y + 15, LIST.w - 34, 30);
    plans.forEach((p, i) => this.row(p, LIST.x + 14, top + i * rowH, LIST.w - 28, rowH - 4, 16, () => this.go(null, { plan: p.id })));

    panel(this, BOX.x, BOX.y, BOX.w, BOX.h);
    (Object.keys(TABS) as Tab[]).forEach((tab, n) => makeButton(this, MAP.x + n * 166, BOX.y + 11, 156, 32, TABS[tab], () => this.go(null, { tab }), { look: tab === this.tab ? 'gold' : 'cream', fontSize: 15 }));
    const plan = planOf(this.picked);
    const right = BOX.x + BOX.w - 18;
    this.text(right, BOX.y + 27, plan.name, 24, INK, 'bold').setOrigin(1, 0.5);
    if (this.tab === 'map') {
      this.drawMap(MAP.x, MAP.y);
      this.text(SIDE_X, MAP.y, this.facts().join('\n\n'), 16).setWordWrapWidth(right - SIDE_X);
    } else drawTimeline(this, MAP.x, MAP.y, BOX.w - 34, MAP_H, this.side, this.picked, (id) => this.go(null, { plan: id }));

    const under = MAP.y + MAP_H + 9;
    this.text(MAP.x, under, plan.about, 16).setWordWrapWidth(BOX.w - 34);
    const y = BOX.y + BOX.h - 60;
    const after = lockedBy(this.picked);
    if (after) this.text(BOX.x + BOX.w / 2, y + 22, `Locked: this opens once you have finished ${planOf(after).name}.`, 18, GREY, 'bold').setOrigin(0.5);
    const actions = this.actions();
    const gap = 12;
    const w = Math.min(320, (BOX.w - 34 - gap * (actions.length - 1)) / Math.max(1, actions.length));
    const x0 = BOX.x + (BOX.w - actions.length * w - (actions.length - 1) * gap) / 2;
    actions.forEach((a, i) => makeButton(this, x0 + i * (w + gap), y, w, 46, a.label, a.go, { look: a.look, fontSize: 19 }));
  }

  private bar(phone: PhoneScreen, title: string, back: { label: string; go: () => void }, tab?: { label: string; go: () => void }) {
    phoneBar(this, phone, title, { label: back.label, w: 240, picture: 'back', go: back.go }, [...(tab ? [{ label: tab.label, w: 200, look: 'gold' as const, go: tab.go }] : []), { label: 'Options', w: 232, picture: 'gear', go: () => this.openOptions() }]);
  }

  private drawPhoneList(phone: PhoneScreen) {
    this.bar(phone, 'Campaigns', { label: 'Menu', go: () => this.scene.start('title') }, { label: 'Timeline', go: () => this.go(phone, { tab: 'timeline' }) });
    const x = phone.left + 10;
    const w = phone.w - 20;
    const h = PHONE_BOTTOM - PHONE_TOP;
    panel(this, x, PHONE_TOP, w, h);
    // down the left column, then the right
    const plans = plansFor(this.side);
    const rows = Math.ceil(plans.length / 2);
    const tabs = 80;
    const rowH = Math.min(96, (h - 28 - tabs) / rows);
    this.sideTabs(phone, x + 16, PHONE_TOP + 16, w - 42, 66);
    const cell = (w - 32) / 2;
    plans.forEach((p, i) => this.row(p, x + 16 + Math.floor(i / rows) * cell, PHONE_TOP + 14 + tabs + (i % rows) * rowH, cell - 10, rowH - 9, 26, () => this.go(phone, { plan: p.id, opened: true })));
  }

  private drawPhoneTimeline(phone: PhoneScreen) {
    this.bar(phone, 'Timeline', { label: 'Campaigns', go: () => this.go(phone, { tab: 'map' }) });
    const x = phone.left + 10;
    panel(this, x, PHONE_TOP, phone.w - 20, PHONE_BOTTOM - PHONE_TOP);
    drawTimeline(this, x + 16, PHONE_TOP + 16, phone.w - 52, PHONE_BOTTOM - PHONE_TOP - 30, this.side, this.picked, (id) => this.go(phone, { plan: id, opened: true }), 1.6);
  }

  private drawPhoneCampaign(phone: PhoneScreen) {
    const plan = planOf(this.picked);
    this.bar(phone, plan.name, { label: this.tab === 'map' ? 'Campaigns' : 'Timeline', go: () => this.go(phone, { opened: false }) });
    const SW = 460;
    const FAR = 3000; // the map is drawn off the screen, and looked at through a camera that enlarges it
    const x = phone.left + 10;
    const w = phone.w - SW - 30;
    const h = PHONE_BOTTOM - PHONE_TOP;
    const zoom = Math.min((w - 20) / MAP_W, (h - 20) / MAP_H);
    panel(this, x, PHONE_TOP, w, h);
    const mw = Math.round(MAP_W * zoom);
    const mh = Math.round(MAP_H * zoom);
    this.lens = this.cameras.add(x - phone.left + (w - mw) / 2, PHONE_TOP + (h - mh) / 2, mw, mh).setZoom(zoom).centerOn(MAP_W / 2, FAR + MAP_H / 2);
    this.drawMap(0, FAR);

    const sx = phone.right - SW - 10;
    panel(this, sx, PHONE_TOP, SW, h);
    const actions = this.actions();
    const after = lockedBy(this.picked);
    const [span, count, ...rest] = this.facts();
    const words = [`${span}, ${count}`, plan.about, ...rest, ...(after ? [`Locked: this opens once you have finished ${planOf(after).name}.`] : [])].join('\n\n');
    const room = h - 36 - actions.length * 88;
    const t = this.text(sx + 24, PHONE_TOP + 20, words, 25).setWordWrapWidth(SW - 48);
    for (const size of [24, 23, 22, 21, 20, 19, 18]) if (t.height > room) t.setFontSize(lettering(size).fontSize);
    actions.forEach((a, i) => makeButton(this, sx + 20, PHONE_BOTTOM - 14 - (actions.length - i) * 88 + 8, SW - 40, 78, a.label, a.go, { look: a.look, fontSize: 25 }));
  }
}
