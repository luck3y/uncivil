import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import type { Side } from '../engine/types';
import { ANNIHILATION_GOALS, campaignMedal, goalsFor, honorFor, MAX_STARS, medalFor, MEDAL_BATTLES, starsFor } from '../medals';
import { battlesFor, battlesIn, PLANS, plansFor, WAR, type Plan } from '../scenario/campaigns';
import { TUTORIAL } from '../scenario/index';
import { averageStars, makeCampaignMedal, makeMedal, makeMedalBox, makeSideMark, makeStars, makeWarMedal } from '../ui/medal';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { enlarge, phoneBar, phoneScreen, PHONE_BOTTOM, PHONE_TOP, type PhoneScreen } from '../ui/phoneMenu';
import { addAudioControls, MENU_OPTIONS } from '../ui/musicToggle';
import { lettering, GAME_H, GAME_W, INK, INK_NUM, SIDE_COLORS } from '../ui/theme';
import { onTap } from '../ui/touch';
import { sideBadge } from '../ui/warMap';
import { makeButton, markButton, makeScrollbar, panel, plaque } from '../ui/widgets';
import { startOrAsk } from '../ui/giveUp';
import { onAction, type Heard } from '../ui/controls';

/** The campaigns, and beside them the medals of the one picked. */
import { aboutBattle } from '../ui/battleSearch';
import { Finder } from '../ui/finder';
import { search } from '../ui/search';

const LIST = { x: 30, y: 80, w: 324, h: 560 };
const BOX = { x: 366, y: 80, w: 884, h: 560 };
const TABS_H = 54;
const FAINT = '#55607f';

type Battle = (typeof MEDAL_BATTLES)[number];
/** Whose medals are shown. */
type Whose = Side | 'all';
/** The medal of a campaign, from one side. */
interface Whole {
  plan: Plan;
  side: Side;
}
const SIDES: Side[] = ['union', 'confederate'];
const only = (whose: Whose): Side | undefined => (whose === 'all' ? undefined : whose);

/** Whether a medal can be won there by that side. */
const winnable = (b: Battle, whose: Whose) => !b.onlySide || whose === 'all' || whose === b.onlySide;

/** The battles whose medals are shown for a campaign. The tutorial's is with the whole war. */
const medalsIn = (plan: string, whose: Whose): Battle[] => (plan === WAR ? MEDAL_BATTLES : battlesIn(plan)).filter((b) => winnable(b, whose));

/** The campaigns of a side, or of both, with the whole war first. */
const listFor = (whose: Whose): Plan[] => (whose === 'all' ? [...PLANS] : plansFor(whose)).sort((a, b) => Number(b.id === WAR) - Number(a.id === WAR));

/** The medals for a whole campaign: one, or one from each side for the whole war. */
const wholes = (plan: Plan, whose: Whose): Whole[] => SIDES.filter((s) => (!plan.side || plan.side === s) && (whose === 'all' || whose === s)).map((side) => ({ plan, side }));

/** How many medals and stars have been won in some battles. */
const tally = (battles: Battle[], whose: Whose): string => {
  const stars = battles.map((b) => starsFor(b.id, only(whose)));
  return `${stars.filter((n) => n).length} of ${battles.length} medals  ·  ${stars.reduce((sum, n) => sum + n, 0)} of ${battles.length * MAX_STARS} stars`;
};

/** A medal for every battle won, with the best score of one to three stars, by campaign. */
export class AchievementsScene extends Phaser.Scene {
  private detail: Phaser.GameObjects.Container | null = null;
  private phone: PhoneScreen | null = null;
  // these stay as they were when the screen is opened again
  private picked = WAR;
  /** Whether it is asking about the battle in progress. */
  private asking = false;
  private side: Whose = 'all';
  /** What the medals in the right pane are for: the campaign, and then its battles. */
  private cells: (Whole | Battle)[] = [];
  private finder!: Finder;
  private page: Phaser.GameObjects.GameObject[] = [];
  /** The first row in sight of the list, when it scrolls. */
  private listRow = 0;

  constructor() {
    super('achievements');
  }

  create() {
    this.asking = false;
    this.detail = null;
    this.page = [];
    const phone = (this.phone = phoneScreen(this));
    drawBackdrop(this, phone);
    let heading: Phaser.GameObjects.Text | null = phone ? null : drawHeading(this, 'Achievements');
    music.play('title');
    const options = addAudioControls(this, MENU_OPTIONS.x, MENU_OPTIONS.y, MENU_OPTIONS.x - 16, 18, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { size: MENU_OPTIONS, button: !phone });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.hush());
    this.finder = new Finder(this, {
      at: () => (phone ? { x: phone.left + 220, y: 13, w: phone.w - 220 - 10 - 232 - 260 - 78 - 3 * 12, h: 58 } : { x: 32, y: 18, w: 264, h: 44 }),
      hidden: () => this.asking || !!this.detail || (!!phone && options()),
      heading: () => heading,
      changed: () => this.draw(),
    });

    const step = (by: number) => this.detail && this.detail.name !== 'box' && this.showDetail((Number(this.detail.name) + by + this.cells.length) % this.cells.length);
    onAction(this, 'left', () => step(-1));
    onAction(this, 'right', () => step(1));
    const turn = (by: number) => (ev: Heard) => {
      ev.preventDefault(); // or the page scrolls as well
      const plans = listFor(this.side);
      const next = plans[plans.findIndex((p) => p.id === this.picked) + by];
      if (!this.phone && !this.detail && next) this.go({ plan: next.id });
    };
    onAction(this, 'up', turn(-1));
    onAction(this, 'down', turn(1));
    onAction(this, 'back', () => this.asking || (this.detail ? this.closeDetail() : this.finder.open ? this.finder.close() : this.scene.start('title')));
    if (phone) {
      heading = phoneBar(this, phone, 'Achievements', { label: 'Menu', w: 196, picture: 'back', go: () => this.scene.start('title') }, [
        { label: '', w: 78, picture: 'magnifier', go: () => this.finder.toggle() },
        { label: 'Medal box', w: 260, picture: 'medal', look: 'gold', go: () => this.showBox() },
        { label: 'Options', w: 232, picture: 'gear', go: () => options.toggle(0, 0) },
      ]);
    } else {
      this.finder.button(LIST.x + LIST.w - 44, 18, 44, 44);
      makeButton(this, 30, GAME_H - 64, 160, 46, 'Main menu', () => this.scene.start('title'));
      makeButton(this, GAME_W - 250, GAME_H - 64, 220, 46, 'Medal box', () => this.showBox(), { look: 'gold', fontSize: 19 });
    }
    this.draw();
  }

  private go(to: { plan?: string; side?: Whose }) {
    this.finder.leave();
    // after this click has run its course: the page under it is about to go
    this.time.delayedCall(0, () => {
      if (to.side && to.side !== this.side) {
        this.side = to.side;
        this.picked = WAR;
        this.listRow = 0;
      }
      this.picked = to.plan ?? this.picked;
      this.draw();
    });
  }

  private draw() {
    for (const o of this.page) o.destroy();
    const before = new Set(this.children.list);
    const plan = listFor(this.side).find((p) => p.id === this.picked)!;
    const all: (Whole | Battle)[] = [...wholes(plan, this.side), ...medalsIn(this.picked, this.side)];
    this.cells = search(all, this.finder.typed, (c) => ('plan' in c ? c.plan.name : c.title), (c) => ('plan' in c ? 'Campaign medal' : aboutBattle(c)));
    const { phone } = this;
    if (phone) {
      const h = PHONE_BOTTOM - PHONE_TOP;
      this.drawList(phone.left + 10, PHONE_TOP, 470, h, true);
      this.drawMedals(phone.left + 490, PHONE_TOP, phone.w - 500, h, true);
    } else {
      this.drawList(LIST.x, LIST.y, LIST.w, LIST.h, false);
      this.drawMedals(BOX.x, BOX.y, BOX.w, BOX.h, false);
    }
    this.page = this.children.list.filter((o) => !before.has(o));
  }

  /** What is in a pane at one place in its scrolling. `show` draws the rows from the first one given. */
  private rows(show: (top: number) => Phaser.GameObjects.GameObject[]): (top: number) => void {
    const holder = this.add.container(0, 0);
    return (top) => {
      holder.removeAll(true);
      holder.add(show(top));
    };
  }

  /** Both sides or one of them, and under that their campaigns. */
  private drawList(x: number, y: number, w: number, h: number, phone: boolean) {
    panel(this, x, y, w, h);
    const tabH = phone ? 66 : 30;
    const gap = phone ? 12 : 8;
    const free = w - 34 - 2 * gap;
    const widths = [free * 0.22, free * 0.32, free * 0.46];
    (['all', ...SIDES] as Whose[]).forEach((side, i) => {
      const each = widths[i];
      const at = x + 17 + widths.slice(0, i).reduce((n, v) => n + v + gap, 0);
      makeButton(this, at, y + 15, each, tabH, side === 'all' ? 'All' : SIDE_COLORS[side].name, () => this.go({ side }), { look: side === 'all' ? undefined : side === 'union' ? 'blue' : 'red', fontSize: phone ? 24 : 15 });
      if (side === this.side) markButton(this.add.graphics(), at, y + 15, each, tabH);
    });
    const plans = listFor(this.side);
    const top = y + (phone ? 94 : TABS_H);
    const room = y + h - 14 - top;
    const visible = phone ? Math.max(5, Math.floor(room / 100)) : Math.min(11, plans.length);
    const rowH = phone ? room / visible : Math.min(48, room / visible);
    const rowW = w - 28 - (phone ? 46 : plans.length > visible ? 38 : 0);
    const show = this.rows((first) => plans.slice(first, first + visible).flatMap((p, i) => this.addPlan(p, x + 14, top + i * rowH, rowW, rowH - (phone ? 8 : 4), phone)));
    const start = Math.min(this.listRow, Math.max(0, plans.length - visible));
    show(start);
    const bar = makeScrollbar(this, x + w - (phone ? 50 : 44), top, room - 6, {
      total: plans.length,
      visible,
      drag: rowW + 8,
      paused: () => !!this.detail || this.over(x + w),
      onScroll: (first) => {
        this.listRow = first;
        show(first);
      },
    });
    bar.scrollTo(start);
  }

  /** Whether the mouse is to the right of `x`, so that its wheel turns the pane it is over. */
  private over(x: number): boolean {
    const p = this.input.activePointer;
    return p.positionToCamera(this.cameras.main) && p.worldX > x;
  }

  /** One campaign in the list, with what has been won in it. */
  private addPlan(plan: Plan, x: number, y: number, w: number, h: number, phone: boolean): Phaser.GameObjects.GameObject[] {
    const picked = plan.id === this.picked;
    const box = this.add.rectangle(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
    const fill = (over: boolean) => box.setFillStyle(picked ? 0xffd84a : over ? 0xfff0a0 : 0xd9e2f7, picked || over ? 1 : 0.55);
    fill(false);
    if (picked) box.setStrokeStyle(2, INK_NUM);
    box.on('pointerover', () => fill(true)).on('pointerout', () => fill(false));
    onTap(box, () => {
      music.unlock();
      sfx.play((s, t) => s.beep(t));
      this.go({ plan: plan.id });
    });
    const line = (at: number, text: string, size: number, style = '') => this.add.text(x + 10, y + h * at, text, { ...lettering(size, style), color: style ? INK : FAINT }).setOrigin(0, 0.5);
    // both sides have a Far West, and an army named for Tennessee
    const badge = this.side === 'all' && plan.side ? [sideBadge(this, x + w - (phone ? 20 : 14), y + h * 0.3, plan.side, phone ? 22 : 14)] : [];
    const lines = [line(0.3, plan.name, phone ? 23 : 16, 'bold'), line(0.72, tally(medalsIn(plan.id, this.side), this.side), phone ? 22 : 15)];
    for (const l of lines) l.setScale(Math.min(1, (w - 16 - (badge.length ? (phone ? 28 : 20) : 0)) / l.width));
    return [box, ...lines, ...badge];
  }

  /** The medals of the campaign picked, in rows that scroll when there are too many. */
  private drawMedals(x: number, y: number, w: number, h: number, phone: boolean) {
    panel(this, x, y, w, h);
    const head = phone ? 14 : 46;
    if (!phone) {
      const plan = listFor(this.side).find((p) => p.id === this.picked)!;
      this.add.text(x + 20, y + 28, plan.name, { ...lettering(24, 'bold'), color: INK }).setOrigin(0, 0.5);
      this.add.text(x + w - 20, y + 28, tally(medalsIn(this.picked, this.side), this.side), { ...lettering(18), color: FAINT }).setOrigin(1, 0.5);
    }
    const room = w - 74;
    const cols = Math.floor(room / (phone ? 230 : 200));
    const cellW = room / cols;
    if (!this.cells.length) this.add.text(x + w / 2, y + h / 2, 'No medal here fits that.', { ...lettering(phone ? 26 : 20), color: FAINT }).setOrigin(0.5);
    const visible = phone ? Math.max(2, Math.floor((h - head - 12) / 270)) : 2; // more on a tablet
    const cellH = (h - head - 12) / visible;
    const show = this.rows((top) =>
      this.cells.slice(top * cols, (top + visible) * cols).flatMap((c, k) =>
        this.addMedal(top * cols + k, c, x + 16 + (k % cols) * cellW + cellW / 2, y + head + Math.floor(k / cols) * cellH, cellW, cellH, phone ? 22 : 17),
      ),
    );
    show(0);
    makeScrollbar(this, x + w - 52, y + head, h - head - 14, { total: Math.ceil(this.cells.length / cols), visible, drag: room + 10, paused: () => !!this.detail || !this.over(x), onScroll: show });
  }

  /** A medal, its battle and its stars, in a cell with its top middle at (x, y). A click opens its page. */
  private addMedal(i: number, c: Whole | Battle, x: number, y: number, cellW: number, cellH: number, size: number): Phaser.GameObjects.GameObject[] {
    const whole = 'plan' in c;
    const earned = whole ? campaignMedal(c.plan.id, c.side).stars : starsFor(c.id, only(this.side));
    // which sides it has been won with, one under the other on the left, so that they can't be taken for the next medal's
    const won = whole ? [c.side] : SIDES.filter((s) => (this.side === 'all' || this.side === s) && starsFor(c.id, s));
    // a tablet has the room for a larger one
    const scale = cellH > 330 && cellW > 270 ? 4 : 3;
    const flags = won.map((s, k) => makeSideMark(this, s, x - 30 * scale, y + 8 + k * 56));
    const mark = this.add.graphics().lineStyle(4, 0xffc21a, 1).strokeRect(x - cellW / 2 + 3, y, cellW - 6, cellH - 4).setVisible(false);
    const medal = whole ? makeCampaignMedal(this, c.plan.id, c.side, earned, x, y + 34 * scale, scale) : makeMedal(this, c.id, earned, x, y + 34 * scale, scale);
    const name = this.add.text(x, y + cellH - 46, whole ? 'Campaign medal' : c.title, { ...lettering(size, 'bold'), color: earned ? INK : FAINT }).setOrigin(0.5);
    name.setScale(Math.min(1, (cellW - 10) / name.width));
    const stars = makeStars(this, earned, x, y + cellH - 21, 2);
    const zone = this.add.zone(x, y + cellH / 2, cellW - 6, cellH - 4).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => mark.setVisible(true));
    zone.on('pointerout', () => mark.setVisible(false));
    onTap(zone, () => {
      music.unlock();
      sfx.play((s, t) => s.beep(t));
      this.showDetail(i);
    });
    return [mark, medal, ...flags, name, ...stars, zone];
  }

  private closeDetail() {
    this.detail?.destroy();
    this.detail = null;
  }

  /** The war medals, one for winning the whole war as each side. */
  private showBox() {
    this.closeDetail();
    const layer = (this.detail = this.add.container(0, 0).setDepth(50).setName('box'));
    const w = 1000;
    const h = 500;
    const x = (GAME_W - w) / 2;
    const y = 100;
    const shade = this.add.rectangle(-400, -400, GAME_W + 800, GAME_H + 800, 0x000000, 0.55).setOrigin(0).setInteractive();
    shade.on('pointerdown', () => this.closeDetail());
    layer.add([shade, this.add.zone(x, y, w, h).setOrigin(0).setInteractive(), panel(this, x, y, w, h)]);
    layer.add(makeMedalBox(this, x + 150, y + 150, 4));
    layer.add(this.add.text(x + 150, y + 290, 'War medals', { ...lettering(24, 'bold'), color: INK }).setOrigin(0.5));
    layer.add(this.add.text(x + 150, y + 320, "Win the whole war, or every campaign of your side's armies, to earn its medal.", { ...lettering(16), color: FAINT, align: 'center' }).setOrigin(0.5, 0).setWordWrapWidth(240));
    (['union', 'confederate'] as Side[]).forEach((side, k) => {
      const cx = x + 450 + k * 330;
      const honor = honorFor(side);
      const name = SIDE_COLORS[side].name;
      layer.add(makeWarMedal(this, side, !!honor, cx, y + 160, 3));
      layer.add(plaque(this, cx, y + 300, `${name} war medal`, side === 'union' ? 'blue' : 'red', { size: 17, centred: true }));
      const them = side === 'union' ? 'confederate' : 'union';
      const says = honor ? `Won with ${honor[side]} points to ${honor[them]}.` : `Not won yet. Lead the ${name} side through the whole war, or through every campaign of its armies, and finish ahead on points.`;
      layer.add(this.add.text(cx, y + 330, says, { ...lettering(17), color: honor ? INK : FAINT, align: 'center' }).setOrigin(0.5, 0).setWordWrapWidth(290));
    });
    layer.add(makeButton(this, x + w / 2 - 70, y + h - 70, 140, 48, 'Close', () => this.closeDetail()));
    if (this.phone) enlarge(layer, 1.25, y + h / 2);
  }

  private showDetail(i: number) {
    this.closeDetail();
    const c = this.cells[i];
    const whole = 'plan' in c;
    const lesson = !whole && c.id === TUTORIAL.id;
    const layer = (this.detail = this.add.container(0, 0).setDepth(50).setName(String(i)));
    const w = 820;
    const h = 460;
    const x = (GAME_W - w) / 2;
    const y = 120;
    const shade = this.add.rectangle(-400, -400, GAME_W + 800, GAME_H + 800, 0x000000, 0.55).setOrigin(0).setInteractive();
    shade.on('pointerdown', () => this.closeDetail());
    const state = whole ? campaignMedal(c.plan.id, c.side) : null;
    const earned = whole ? state!.stars : starsFor(c.id, only(this.side));
    layer.add([shade, this.add.zone(x, y, w, h).setOrigin(0).setInteractive(), panel(this, x, y, w, h)]);
    layer.add([whole ? makeCampaignMedal(this, c.plan.id, c.side, earned, x + 140, y + 160, 4) : makeMedal(this, c.id, earned, x + 140, y + 160, 4), ...makeStars(this, earned, x + 140, y + 322, 3)]);

    const tx = x + 270;
    const tw = w - 270 - 30;
    const text = (ty: number, s: string, size: number, color: string, style = '') => {
      const t = this.add.text(tx, ty, s, { ...lettering(size, style), color, lineSpacing: 2 }).setWordWrapWidth(tw);
      layer.add(t);
      return t;
    };
    text(y + 26, whole ? c.plan.name : c.title, 30, INK, 'bold');
    text(y + 66, whole ? 'Campaign medal' : c.date, 17, FAINT);
    const medal = whole ? null : medalFor(c.id);
    if (whole) {
      const battles = battlesFor(c.plan.id, c.side);
      const won = battles.filter((b) => starsFor(b.id, c.side)).length;
      layer.add(plaque(this, tx, y + 122, SIDE_COLORS[c.side].name, c.side === 'union' ? 'blue' : 'red', { size: 16 }));
      text(y + 152, state!.finished ? 'You have fought this campaign to its end.' : 'Fight this campaign to its end to earn its medal.', 19, INK);
      text(y + 200, `Battle medals won leading the ${SIDE_COLORS[c.side].name} side: ${won} of ${battles.length}, ${averageStars(state!.average)} stars on average.`, 18, INK);
      text(y + 262, 'The medal has the average of the stars, always rounded down: for three, win every battle with three. A battle you have not won counts as none. Win one again with more stars and this medal gets better too.', 16, FAINT);
    } else if (lesson) {
      text(y + 112, medal ? 'You finished the tutorial at the camp of instruction.' : 'Finish the tutorial to win this medal.', 20, INK);
    } else {
      SIDES.filter((side) => winnable(c, side)).forEach((side, k) => {
        const ty = y + 108 + k * 100;
        const win = medal?.[side];
        const goals = goalsFor(c.id, side)!;
        layer.add(plaque(this, tx, ty + 14, SIDE_COLORS[side].name, side === 'union' ? 'blue' : 'red', { size: 16 }).setAlpha(win ? 1 : 0.4));
        layer.add(makeStars(this, win?.stars ?? 0, tx + 220, ty + 14, 2));
        text(ty + 36, win ? (win.left === undefined ? 'Won.' : `Best win: ${win.left}% of your army left.`) : `Not won leading the ${SIDE_COLORS[side].name} side yet.`, 20, win ? INK : FAINT);
        text(ty + 64, `Two stars for keeping ${goals[0]}%, three for ${goals[1]}%.`, 18, FAINT);
      });
      text(y + 312, `One star for any win. In annihilation battles, ${ANNIHILATION_GOALS[0]}% and ${ANNIHILATION_GOALS[1]}% are enough.`, 17, FAINT);
    }

    const by = y + h - 72;
    const move = (d: number) => this.showDetail((i + d + this.cells.length) % this.cells.length);
    layer.add([
      makeButton(this, x + 30, by, 120, 48, 'Previous', () => move(-1)),
      makeButton(this, x + 162, by, 120, 48, 'Next', () => move(1)),
      makeButton(this, x + 294, by, 364, 48, whole ? 'Go to the campaigns' : lesson ? 'Play the tutorial' : 'Go to this battle', () => (whole ? this.scene.start('campaigns', { plan: c.plan.id, side: c.side }) : lesson ? startOrAsk(this, { battle: c.id, mode: 'union' }, this.phone, (open) => (this.asking = open)) : this.scene.start('select', { battle: c.id })), { look: 'gold', fontSize: 18 }),
      makeButton(this, x + w - 150, by, 120, 48, 'Close', () => this.closeDetail()),
    ]);
    if (this.phone) enlarge(layer, 1.48, y + h / 2);
  }
}
