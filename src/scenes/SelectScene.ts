import * as Phaser from 'phaser';
import { withChoices } from '../scenario/formationNames';
import { linkNames, linkWords } from '../ui/links';
import { PICTURE, placePicture } from '../ui/placePictures';
import { popPage, popPlace, popupOpen } from '../ui/personPopup';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { UNIT_STATS } from '../engine/data';
import { createGame } from '../engine/rules';
import type { GameState, Scenario, Side, Unit, UnitType } from '../engine/types';
import { forcesOf, type Officer } from '../scenario/forces';
import { BATTLES, findBattle, type PlayMode } from '../scenario/index';
import { isRandomBattle, newRandomSeed, OFFERS_RANDOM, randomBattleById, randomBattleId, readRandomId, type Custom } from '../scenario/random';
import { conditions } from '../scenario/conditions';
import { everyone } from '../scenario/people';
import { faceOf } from '../scenario/places';
import { whereFought } from '../scenario/states';
import { drawTerrain, makeUnitIcon } from '../ui/draw';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { phoneBar, phoneScreen, together, PHONE_BOTTOM, PHONE_TOP, type PhoneScreen } from '../ui/phoneMenu';
import { addAudioControls, MENU_OPTIONS } from '../ui/musicToggle';
import { getAdvanced, getAnnihilation } from '../ui/settings';
import { lettering, GAME_H, GAME_W, INK, INK_NUM, MAP_X, MAP_Y, SIDE_COLORS, TILE } from '../ui/theme';
import { makePortrait } from '../ui/portraits';
import { onTap } from '../ui/touch';
import { openCustomBox } from '../ui/customBox';
import { makeButton, makeScrollbar, panel, type Scrollbar } from '../ui/widgets';
import { findBattles } from '../ui/battleSearch';
import { Finder } from '../ui/finder';
import type { BattleOptions } from './BattleScene';
import { startOrAsk } from '../ui/giveUp';
import { onAction } from '../ui/controls';

/** The panel with the list of battles, and the rows in it. The list scrolls, so it can grow as long as it likes. */
const LIST = { x: 30, y: 80, w: 350, h: 560 };
const ROW_X = LIST.x + 16;
const ROW_Y = LIST.y + 16;
const ROW_W = LIST.w - 74; // leaves room for the scrollbar
const ROW_H = 39;
const ROWS = OFFERS_RANDOM ? 12 : 13; // one more where the button would be
/** How far a finger or the mouse moves before it is dragging the list, and not picking a battle. */
const DRAG = 10;

/** The right-hand side: two tabs, and what they show between this top and bottom. */
const DETAIL = { x: 424, y: 144, right: 1226, bottom: 462 };
const TABS = { map: 'The map', armies: 'Armies and commanders' } as const;
/** The chain of command: where its rows start, how high they are, and how many fit. */
/** The buttons that begin a battle as one side. */
const COMMAND = { union: { label: 'Command the Union', look: 'blue' }, confederate: { label: 'Command the Confederacy', look: 'red' } } as const;
const CHAIN = { y: 246, row: 36, rows: 6 };
const PRESENCE: Record<Officer['presence'], string> = { present: '#2f6b2a', coming: '#8a5a12', offsite: '#6c7696' };

interface Row {
  box: Phaser.GameObjects.Rectangle;
  title: Phaser.GameObjects.Text;
  date: Phaser.GameObjects.Text;
}

/** "October 3-4, 1862" as "Oct 1862", for the list. */
const monthOf = (date: string): string =>
  date.replace(/^([A-Z][a-z]{2})(.*?)(\d{4}).*$/, (_all, month: string, days: string, year: string) => `${month} ${month === 'Dec' && days.includes('Jan') ? Number(year) - 1 : year}`);

/** "13. Second Bull Run (VA)", for the list. */
const rowTitle = (i: number): string => {
  const where = whereFought(BATTLES[i].id);
  return `${i + 1}. ${BATTLES[i].title}${where ? ` (${where.short})` : ''}`;
};

/** "infantry", "ironclads", or "1 gunboat". */
const nameOf = (type: UnitType, count: number): string => {
  const name = UNIT_STATS[type].label.toLowerCase();
  return count === 1 && !name.endsWith('corps') ? name.replace(/s$/, '') : name;
};

/** Pick any battle and how to play it. */
export class SelectScene extends Phaser.Scene {
  private picked = 0;
  /** Set on a phone, which has a layout of its own. */
  private phone: PhoneScreen | null = null;
  /** Whether it is asking about the battle in progress. */
  private asking = false;
  /** The random battle on offer, when "Random battle" is picked. */
  private seed = newRandomSeed();
  /** What the player set for it. */
  private custom: Custom = {};
  private detail: Phaser.GameObjects.Container | null = null;
  private rows: Row[] = [];
  /** The battles in the list, by number: all of them, or those that fit what is typed in the search box. */
  private list: number[] = [];
  private finder!: Finder;
  /** Where the box goes, and what makes the list anew after something was typed. */
  private finderAt = { x: 32, y: 18, w: 290, h: 44 };
  private refill = () => {};
  private heading: Phaser.GameObjects.Components.Visible | null = null;
  private nothing: Phaser.GameObjects.Text | null = null;
  /** The place in the list of the first battle in view, and of the one under the pointer. */
  private top = 0;
  private hover = -1;
  /** The size of the names in the list, the same for all of them. */
  private nameScale = 1;
  private bar!: Scrollbar;
  private randomMark!: Phaser.GameObjects.Rectangle;
  private tab: keyof typeof TABS = 'map';
  /** The full name of the state, beside the row that the pointer is on. */
  private tip!: Phaser.GameObjects.Text;

  constructor() {
    super('select');
  }

  create(data?: { battle?: string; open?: boolean }) {
    this.detail = null;
    this.opened = false;
    this.asking = false;
    this.list = findBattles('');
    this.heading = null;
    const asked = BATTLES.findIndex((b) => b.id === data?.battle);
    if (asked >= 0) this.picked = asked;
    // back from a random battle: offer the same one again
    if (data?.battle && isRandomBattle(data.battle)) {
      this.picked = BATTLES.length;
      ({ seed: this.seed, custom: this.custom } = readRandomId(data.battle));
    }
    const phone = this.phone = phoneScreen(this, () => ({ battle: this.picked < BATTLES.length ? BATTLES[this.picked].id : this.randomId, open: this.opened }));
    drawBackdrop(this, phone);
    if (!phone) this.heading = drawHeading(this, 'Select battle');
    music.play('title');
    const options = addAudioControls(this, MENU_OPTIONS.x, MENU_OPTIONS.y, MENU_OPTIONS.x - 16, 18, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { size: MENU_OPTIONS, button: !phone });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.hush());
    this.finder = new Finder(this, {
      at: () => this.finderAt,
      hidden: () => this.asking || this.opened || (!!phone && options()),
      heading: () => this.heading,
      changed: () => {
        this.list = findBattles(this.finder.typed);
        this.refill();
      },
    });
    if (phone) {
      onAction(this, 'back', () => this.asking || (this.opened ? this.showPhoneList(phone) : this.finder.open ? this.finder.close() : this.scene.start('title')));
      this.phoneOptions = () => options.toggle(0, 0);
      // asked for one battle, or back from it: straight to its page
      if (data?.battle && data.open !== false) this.showPhoneBattle(phone);
      else this.showPhoneList(phone);
      return;
    }

    panel(this, LIST.x, LIST.y, LIST.w, LIST.h);
    this.buildList();
    this.finderAt = { x: 32, y: 18, w: 290, h: 44 };
    this.finder.button(LIST.x + LIST.w - 44, 18, 44, 44);
    const under = ROW_Y + ROWS * ROW_H + 12;
    if (OFFERS_RANDOM) makeButton(this, ROW_X, under, LIST.w - 32, 44, 'Random battle', () => this.pick(BATTLES.length), { look: 'blue' });
    this.randomMark = this.add.rectangle(ROW_X, under, LIST.w - 32, 44).setOrigin(0).setStrokeStyle(4, 0xffc21a);
    makeButton(this, LIST.x, GAME_H - 64, 160, 46, 'Main menu', () => this.scene.start('title'));
    onAction(this, 'back', () => this.asking || (this.finder.open ? this.finder.close() : this.scene.start('title')));

    panel(this, 400, 80, 850, 560);
    this.tip = this.add.text(0, 0, '', { ...lettering(14, 'bold'), color: INK, backgroundColor: '#ffd84a', padding: { x: 10, y: 6 } }).setDepth(50).setOrigin(0, 0.5).setVisible(false);
    this.pick(this.picked);
  }

  /** On a phone the list and a battle's page each have the whole screen: whether it is the page. */
  private opened = false;
  private phoneOptions = () => {};
  private phoneTop = 0;

  /** Everything a phone shows but the backdrop, made anew. */
  private phonePage(draw: () => void) {
    this.detail?.destroy();
    this.detail = together(this, draw);
  }

  private showPhoneList(phone: PhoneScreen) {
    this.opened = false;
    this.phonePage(() => {
      this.heading = phoneBar(this, phone, 'Select battle', { label: 'Menu', w: 196, picture: 'back', go: () => this.scene.start('title') }, [
        { label: '', w: 78, picture: 'magnifier', go: () => this.finder.toggle() },
        ...(OFFERS_RANDOM ? [{ label: 'Random battle', w: 250, look: 'blue' as const, go: () => this.pickPhone(BATTLES.length, phone) }] : []),
        { label: 'Options', w: 232, picture: 'gear', go: () => this.phoneOptions() },
      ]);
      // over the name of the page
      this.finderAt = { x: phone.left + 220, y: 13, w: phone.w - 220 - 10 - 232 - (OFFERS_RANDOM ? 250 + 12 : 0) - 78 - 2 * 12, h: 58 };
      const x = phone.left + 10;
      const w = phone.w - 20;
      const h = PHONE_BOTTOM - PHONE_TOP;
      panel(this, x, PHONE_TOP, w, h);
      // two battles to a row, and more rows on a tablet
      const visible = Math.max(6, Math.floor((h - 28) / 98));
      const rowH = (h - 28) / visible;
      const cell = (w - 86) / 2;
      let shown = this.add.container(0, 0);
      const holder = this.add.container(0, 0, [shown]);
      const show = (top: number) => {
        this.phoneTop = top;
        shown.destroy();
        shown = this.add.container(0, 0);
        holder.add(shown);
        if (!this.list.length) shown.add(this.nobody(x + w / 2, PHONE_TOP + h / 2, 28));
        this.list.slice(top * 2, (top + visible) * 2).forEach((i, k) => {
          const b = BATTLES[i];
          const bx = x + 16 + (k % 2) * cell;
          const by = PHONE_TOP + 14 + Math.floor(k / 2) * rowH;
          const picked = i === this.picked;
          const box = this.add.rectangle(bx, by, cell - 10, rowH - 9, picked ? 0xffd84a : 0xd9e2f7, picked ? 1 : 0.6).setOrigin(0).setStrokeStyle(2, INK_NUM, picked ? 1 : 0.35).setInteractive();
          onTap(box, () => {
            sfx.play((s, t) => s.beep(t));
            this.pickPhone(i, phone);
          });
          const cy = by + (rowH - 9) / 2;
          const date = this.add.text(bx + cell - 26, cy, monthOf(b.date), { ...lettering(22), color: '#55607f' }).setOrigin(1, 0.5);
          const title = this.add.text(bx + 16, cy, rowTitle(i), { ...lettering(24, 'bold'), color: INK }).setOrigin(0, 0.5);
          title.setScale(Math.min(1, (cell - 60 - date.width) / title.width));
          shown.add([box, title, date]);
        });
      };
      const bar = makeScrollbar(this, x + w - 54, PHONE_TOP + 14, h - 28, { total: Math.ceil(this.list.length / 2), visible, drag: w, onScroll: show });
      this.refill = () => bar.reset(Math.max(1, Math.ceil(this.list.length / 2)), Math.floor(this.list.indexOf(this.picked) / 2) - 2); // with the one picked in view
      const at = Math.max(0, Math.floor(this.list.indexOf(this.picked) / 2));
      // where the list was, or at the battle last looked at
      const top = at >= this.phoneTop && at < this.phoneTop + visible ? this.phoneTop : at - 2;
      show(0);
      bar.scrollTo(top);
    });
  }

  private pickPhone(i: number, phone: PhoneScreen) {
    this.picked = i;
    // after this tap has run its course: the page under it is about to go
    this.time.delayedCall(0, () => this.showPhoneBattle(phone));
  }

  /** One battle on a phone: its map and what it was about, or the armies, over the ways to play it. */
  private showPhoneBattle(phone: PhoneScreen) {
    this.opened = true;
    this.heading = null;
    this.finder.leave();
    const random = this.picked >= BATTLES.length;
    const battle = random ? randomBattleById(this.randomId) : BATTLES[this.picked];
    const game = createGame(battle);
    this.phonePage(() => {
      const other = this.tab === 'map' ? 'armies' : 'map';
      const face = faceOf(battle.id);
      const open = () => this.asking || (face && popPlace(this, face));
      const name = phoneBar(this, phone, battle.title, { label: 'Battles', w: 232, picture: 'back', go: () => this.time.delayedCall(0, () => this.showPhoneList(phone)) }, [
        {
          label: other === 'map' ? 'The map' : 'The armies',
          w: 220,
          look: 'gold',
          go: () => {
            this.tab = other;
            this.time.delayedCall(0, () => this.showPhoneBattle(phone));
          },
        },
        { label: 'Options', w: 232, picture: 'gear', go: () => this.phoneOptions() },
      ]);
      if (face) onTap(name.setInteractive(), open);
      const x = phone.left + 10;
      const w = phone.w - 20;
      const by = PHONE_BOTTOM - 70;
      const h = by - 12 - PHONE_TOP;
      panel(this, x, PHONE_TOP, w, h);
      if (this.tab === 'map') {
        const k = Math.min((h - 36) / (battle.height * TILE), (w * 0.56) / (battle.width * TILE));
        const mx = x + 18;
        const my = PHONE_TOP + 18;
        drawTerrain(this, game).setScale(k).setPosition(mx - MAP_X * k, my - MAP_Y * k);
        for (const o of battle.objectives) {
          if (game.terrain[o.y]?.[o.x] === 'objective') continue;
          this.add.text(mx + (o.x + 0.5) * TILE * k, my + (o.y + 0.5) * TILE * k, '★', { ...lettering(30, 'bold'), color: '#f2d04b' }).setOrigin(0.5).setStroke('#101c44', 5);
        }
        const tx = mx + battle.width * TILE * k + 26;
        const tw = x + w - 24 - tx;
        const where = whereFought(battle.id);
        const facts = [battle.date, ...(random ? [Object.keys(this.custom).length ? 'A custom battle' : 'A random battle'] : []), ...(where ? [where.place] : [])];
        const head = this.add.text(tx, my, facts.join('\n'), { ...lettering(20), color: '#55607f', lineSpacing: 3 }).setWordWrapWidth(face ? tw - PICTURE.w * 0.75 - 20 : tw);
        const ph = PICTURE.h * 0.75;
        if (face) placePicture(this, face, tx + tw - (PICTURE.w * 0.75) / 2 - 3, my + ph / 2 + 3, 0.75, open);
        const top = my + Math.max(head.height, face ? ph + 8 : 0) + 16;
        const room = PHONE_TOP + h - 16 - top - (random ? 88 : 0);
        this.describe(battle, tx, top, tw, room, 24);
        if (random) {
          const again = () => this.time.delayedCall(0, () => this.showPhoneBattle(phone));
          this.makers(tx, PHONE_TOP + h - 92, tw, 76, 23, again);
        }
      } else {
        const armies = this.add.container(0, 0);
        this.showArmies(armies, game);
        const k = Math.min((w - 40) / (DETAIL.right - DETAIL.x), (h - 26) / (DETAIL.bottom - DETAIL.y));
        armies.setScale(k).setPosition(GAME_W / 2 - ((DETAIL.x + DETAIL.right) / 2) * k, PHONE_TOP + 14 - DETAIL.y * k);
      }
      const gap = 12;
      const small = Math.round(w * 0.2);
      const large = (w - 2 * small - 3 * gap) / 2;
      const start = this.starter(battle.id);
      if (battle.onlySide) {
        makeButton(this, x, by, w - small - gap, 70, COMMAND[battle.onlySide].label, () => start(battle.onlySide!), { look: COMMAND[battle.onlySide].look, fontSize: 25 });
        makeButton(this, x + w - small, by, small, 70, 'Watch', () => start('watch'), { fontSize: 23 });
        return;
      }
      makeButton(this, x, by, large, 70, COMMAND.union.label, () => start('union'), { look: 'blue', fontSize: 25 });
      makeButton(this, x + large + gap, by, large, 70, COMMAND.confederate.label, () => start('confederate'), { look: 'red', fontSize: 25 });
      makeButton(this, x + 2 * (large + gap), by, small, 70, 'Two players', () => start('hotseat'), { fontSize: 23 });
      makeButton(this, x + 2 * (large + gap) + small + gap, by, small, 70, 'Watch', () => start('watch'), { fontSize: 23 });
    });
  }

  /** The mouse wheel turns whichever list the pointer is over. */
  private overDetail = () => this.opened || this.input.activePointer.worldX > LIST.x + LIST.w;

  /** The rows are made once, and filled with whichever battles are in view. */
  private buildList() {
    // one size for every name, the largest at which the longest still fits beside its date
    const ruler = this.add.text(0, 0, '', lettering(13)).setVisible(false);
    const widest = (texts: string[]) => Math.max(...texts.map((t) => ruler.setText(t).width));
    const dates = widest(BATTLES.map((b) => monthOf(b.date)));
    ruler.setStyle(lettering(16, 'bold'));
    this.nameScale = Math.min(1, (ROW_W - 28 - dates) / widest(BATTLES.map((_, i) => rowTitle(i))));
    ruler.destroy();
    this.top = 0;
    this.hover = -1;
    this.nothing = this.nobody(ROW_X + ROW_W / 2, ROW_Y + (ROWS * ROW_H) / 2, 18).setVisible(false);
    this.rows = Array.from({ length: Math.min(ROWS, BATTLES.length) }, (_, k) => {
      const y = ROW_Y + k * ROW_H;
      const box = this.add.rectangle(ROW_X, y, ROW_W, ROW_H - 3).setOrigin(0);
      const title = this.add.text(ROW_X + 10, y + (ROW_H - 3) / 2, '', { ...lettering(16, 'bold'), color: INK }).setOrigin(0, 0.5);
      const date = this.add.text(ROW_X + ROW_W - 10, y + (ROW_H - 3) / 2, '', { ...lettering(13), color: '#55607f' }).setOrigin(1, 0.5);
      return { box, title, date };
    });
    this.bar = makeScrollbar(this, ROW_X + ROW_W + 6, ROW_Y, ROWS * ROW_H - 3, {
      total: BATTLES.length,
      visible: ROWS,
      paused: () => this.overDetail(),
      onScroll: (row) => {
        this.top = row;
        this.tip.setVisible(false); // another battle is under the pointer now
        this.drawRows();
      },
    });

    this.refill = () => {
      this.hover = -1;
      this.bar.reset(Math.max(1, this.list.length));
      this.top = 0;
      const at = this.list.indexOf(this.picked);
      if (at >= ROWS) this.bar.scrollTo(at - ROWS + 1);
      this.drawRows();
    };

    // a click picks a battle; dragging, as on a phone, moves the list
    const zone = this.add.zone(ROW_X, ROW_Y, ROW_W, this.rows.length * ROW_H).setOrigin(0).setInteractive({ useHandCursor: true });
    const at = (p: Phaser.Input.Pointer) => Phaser.Math.Clamp(Math.floor((p.worldY - ROW_Y) / ROW_H), 0, this.rows.length - 1) + this.top;
    const battleAt = (p: Phaser.Input.Pointer): number | undefined => this.list[at(p)];
    let from: { y: number; top: number; dragged: boolean } | null = null;
    const pointAt = (i: number) => {
      if (i === this.hover) return;
      this.hover = i;
      this.drawRows();
    };
    zone.on('pointerdown', (p: Phaser.Input.Pointer) => (from = { y: p.worldY, top: this.top, dragged: false }));
    zone.on('pointermove', (p: Phaser.Input.Pointer) => {
      pointAt(at(p));
      const under = battleAt(p);
      const where = under === undefined ? null : whereFought(BATTLES[under].id);
      this.tip.setVisible(!!where && !p.wasTouch).setText(where?.state ?? '').setPosition(LIST.x + LIST.w + 6, ROW_Y + (at(p) - this.top) * ROW_H + (ROW_H - 3) / 2);
    });
    zone.on('pointerout', () => {
      pointAt(-1);
      this.tip.setVisible(false);
    });
    zone.on('pointerup', (p: Phaser.Input.Pointer) => {
      const battle = battleAt(p);
      if (!from || from.dragged || battle === undefined) return;
      sfx.play((s, t) => s.beep(t));
      this.finder.leave();
      this.pick(battle);
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!from) return;
      if (Math.abs(p.worldY - from.y) > DRAG) from.dragged = true;
      if (from.dragged) this.bar.scrollTo(from.top + (from.y - p.worldY) / ROW_H);
    });
    // after the row's own pointerup, which comes first
    this.input.on('pointerup', () => (from = null));
    this.input.on('pointerupoutside', () => (from = null));

    const keys: Record<string, (i: number) => number> = {
      up: (i) => i - 1,
      down: (i) => i + 1,
      pageUp: (i) => i - ROWS,
      pageDown: (i) => i + ROWS,
      first: () => 0,
      last: () => this.list.length - 1,
    };
    for (const [action, to] of Object.entries(keys)) {
      onAction(this, action, (ev) => {
        ev.preventDefault(); // or the page scrolls as well
        if (this.asking || !this.list.length) return;
        // the random battle comes after the last; from one that is not in the list, to the first
        const now = this.picked >= BATTLES.length ? this.list.length : this.list.indexOf(this.picked);
        const next = this.list[now < 0 ? 0 : Phaser.Math.Clamp(to(now), 0, this.list.length - 1)];
        if (next !== this.picked) this.pick(next);
      });
    }
  }

  /** What the list says when nothing fits. */
  private nobody = (x: number, y: number, size: number) => this.add.text(x, y, 'No battle fits that.', { ...lettering(size), color: '#55607f' }).setOrigin(0.5);

  private drawRows() {
    this.nothing?.setVisible(!this.list.length);
    this.rows.forEach(({ box, title, date }, k) => {
      const i = this.list[this.top + k];
      for (const o of [box, title, date]) o.setVisible(i !== undefined);
      if (i === undefined) return;
      const picked = i === this.picked;
      const pointed = this.top + k === this.hover;
      // the battles are in the order in which they were fought, so a number shows their place in the war
      title.setText(rowTitle(i)).setScale(this.nameScale);
      date.setText(monthOf(BATTLES[i].date));
      box.setFillStyle(picked ? 0xffd84a : pointed ? 0xfff0a0 : 0xd9e2f7, picked || pointed ? 1 : 0.55);
      if (picked) box.setStrokeStyle(2, INK_NUM);
      else box.setStrokeStyle();
    });
  }

  /** Show a battle on the right, and bring it into view on the left. The number after the last is the random one. */
  private pick(i: number) {
    this.picked = i;
    this.randomMark.setVisible(OFFERS_RANDOM && i >= BATTLES.length);
    const at = this.list.indexOf(i);
    if (at >= 0 && at < this.top) this.bar.scrollTo(at);
    else if (at >= this.top + ROWS) this.bar.scrollTo(at - ROWS + 1);
    this.drawRows();
    this.showDetail();
  }

  private showDetail() {
    this.detail?.destroy();
    const random = this.picked >= BATTLES.length;
    const battle = random ? randomBattleById(this.randomId) : BATTLES[this.picked];
    const layer = (this.detail = this.add.container(0, 0));
    const { x } = DETAIL;
    const game = createGame(battle);
    // the tabs; the one that is open is gold
    (Object.keys(TABS) as (keyof typeof TABS)[]).forEach((tab, n) => {
      const open = () => {
        this.tab = tab;
        this.showDetail();
      };
      layer.add(makeButton(this, x + n * 266, 98, 256, 34, TABS[tab], open, { look: tab === this.tab ? 'gold' : 'cream', fontSize: 15 }));
    });
    if (this.tab === 'map') this.showMap(layer, battle, game, random);
    else this.showArmies(layer, game);
    this.showButtons(layer, battle.id);
  }

  /** The battle's map, and what it was about. */
  private showMap(layer: Phaser.GameObjects.Container, battle: Scenario, game: GameState, random: boolean) {
    const { x, y } = DETAIL;
    // the real map, small
    const k = 0.44;
    layer.add(drawTerrain(this, game).setScale(k).setPosition(x - MAP_X * k, y - MAP_Y * k));
    // a star for any objective the map itself does not show, such as a bridge
    for (const o of battle.objectives) {
      if (game.terrain[o.y]?.[o.x] === 'objective') continue;
      const star = this.add.text(x + (o.x + 0.5) * TILE * k, y + (o.y + 0.5) * TILE * k, '★', { ...lettering(22, 'bold'), color: '#f2d04b' });
      layer.add(star.setOrigin(0.5).setStroke('#101c44', 4));
    }
    const tx = x + battle.width * TILE * k + 22;
    const tw = DETAIL.right - tx;
    const title = this.add.text(tx, y - 4, battle.title, { ...lettering(28, 'bold'), color: INK });
    // the longest name decides the size of them all; a random battle can have a longer one still
    const longest = this.add.text(0, 0, '', lettering(28, 'bold'));
    const widths = [title.width, ...BATTLES.map((b) => longest.setText(b.title).width)];
    longest.destroy();
    const face = faceOf(battle.id);
    const [pw, ph] = [PICTURE.w / 2, PICTURE.h / 2];
    const beside = tw - pw - 18; // room for the picture in the corner, also where there is none: the names stay one size
    layer.add(title.setScale(Math.min(1, beside / Math.max(...widths))));
    if (face) {
      const open = () => this.asking || popPlace(this, face);
      layer.add(placePicture(this, face, DETAIL.right - pw / 2 - 3, y + ph / 2 + 3, 0.5, open));
      linkWords(this, layer, title, 0, battle.title.length, `link to ${face.id}`, open);
    }
    const where = whereFought(battle.id);
    const facts = [random ? `${battle.date}  ·  a ${Object.keys(this.custom).length ? 'custom' : 'random'} battle` : battle.date, ...(where ? [where.place] : [])];
    const below = this.add.text(tx, y + 32, facts.join('\n'), { ...lettering(15), color: '#55607f', lineSpacing: 2 }).setWordWrapWidth(face ? beside : tw);
    layer.add(below);
    const top = Math.max(below.y + below.height, face ? y + ph + 6 : 0) + 10;
    layer.add(this.describe(battle, tx, top, tw, DETAIL.bottom - top - (random ? 60 : 0), 16));
    if (random) layer.add(this.makers(tx, DETAIL.bottom - 48, tw, 44, 16, () => this.showDetail()));
  }

  private get randomId() {
    return randomBattleId(this.seed, this.custom);
  }

  /** The buttons that make another random battle, on a new map, and that set what it is like. */
  private makers(x: number, y: number, w: number, h: number, fontSize: number, show: () => void) {
    const half = (w - 10) / 2;
    return [
      makeButton(this, x, y, half, h, 'Make another', () => {
        this.seed = newRandomSeed();
        show();
      }, { fontSize }),
      makeButton(this, x + half + 10, y, half, h, 'Custom', () => {
        openCustomBox(this.custom, (custom) => {
          // from its own id, so that what is not set is not in it
          this.custom = readRandomId(randomBattleId(this.seed, custom)).custom;
          show();
        });
      }, { fontSize }),
    ];
  }

  /** What a battle was about and the conditions it is fought in, always in the same size of letters: a text too long for its room scrolls. */
  private describe(battle: Scenario, x: number, y: number, w: number, room: number, size: number): Phaser.GameObjects.GameObject[] {
    const text = this.add.text(x, y, withChoices([battle.blurb, conditions(battle)].join('\n\n'), battle), { ...lettering(size), color: INK, lineSpacing: 3 }).setWordWrapWidth(w);
    const names = this.add.container(0, 0);
    const link = () => {
      names.removeAll(true);
      linkNames(this, names, text, battle, (p) => this.asking || popPage(this, p));
    };
    if (text.height <= room) {
      link();
      return [text, names];
    }
    const barW = this.phone ? 36 : 22;
    text.setWordWrapWidth(w - barW - 10);
    const lines = text.getWrappedText();
    const visible = Math.floor(room / (text.height / lines.length));
    const show = (top: number) => {
      text.setText(lines.slice(top, top + visible));
      link();
    };
    show(0);
    return [text, names, makeScrollbar(this, x + w - barW, y, room, { total: lines.length, visible, slim: !this.phone, drag: w - barW, paused: () => popupOpen() || !this.overDetail(), onScroll: show })];
  }

  /** Both armies side by side: their units by kind, and everyone in command, there or not. */
  private showArmies(layer: Phaser.GameObjects.Container, game: GameState) {
    const { x, y } = DETAIL;
    const gap = 16;
    const w = (DETAIL.right - x - 26 - gap * 2) / 2;
    const sides: Side[] = ['union', 'confederate'];
    const armies = sides.map((side) => forcesOf(game, side));
    armies.forEach((army, n) => {
      const side = sides[n];
      const left = x + n * (w + gap);
      const later = army.later ? `, ${army.later} of them on the way` : '';
      const head = this.add.text(left, y, `${SIDE_COLORS[side].name}: ${army.units} units${later}`, { ...lettering(16, 'bold'), color: SIDE_COLORS[side].css });
      layer.add(head.setScale(Math.min(1, w / head.width)));
      // a picture of each kind, with how many there are
      const step = Math.min(56, w / army.kinds.length);
      army.kinds.forEach(({ type, count, example }, i) => {
        const at = left + i * step;
        const pic = makeUnitIcon(this, { ...example, type, side } as Unit, at + 13, y + 40, 26);
        const number = this.add.text(at + 29, y + 40, `${count}`, { ...lettering(15, 'bold'), color: INK }).setOrigin(0, 0.5);
        layer.add([pic, number]);
      });
      const words = army.kinds.map(({ type, count }) => `${count} ${nameOf(type, count)}`).join(', ');
      layer.add(this.add.text(left, y + 58, words, { ...lettering(12), color: '#55607f' }).setWordWrapWidth(w));
      layer.add(this.add.rectangle(left, CHAIN.y - 8, w, 1, 0x8a97bd).setOrigin(0));
    });
    if (!armies.some((a) => a.officers.length)) return;

    // the fewer there are, the larger they can be
    const most = Math.max(...armies.map((a) => a.officers.length));
    const k = Phaser.Math.Clamp(CHAIN.rows / most, 1, 1.4);
    const rowH = CHAIN.row * k;
    const px = (size: number) => Math.round(size * k);
    const rows = this.add.container(0, 0);
    layer.add(rows);
    const fill = (top: number) => {
      rows.removeAll(true);
      armies.forEach((army, n) => {
        const left = x + n * (w + gap);
        army.officers.slice(top, top + CHAIN.rows).forEach((o, i) => {
          const at = CHAIN.y + i * rowH + rowH / 2;
          const there = this.add.text(left + w, at, o.where, { ...lettering(px(12), 'bold'), color: PRESENCE[o.presence] }).setOrigin(1, 0.5);
          const from = left + o.depth * px(12);
          const faint = o.presence === 'offsite';
          // the face, faded if they are not here
          rows.add(makePortrait(this, o.person, from + px(13), at, px(33)).setAlpha(faint ? 0.55 : 1));
          const start = from + px(32);
          const room = left + w - there.width - 8 - start;
          const name = this.add.text(start, at - px(8), o.name, { ...lettering(px(14), 'bold'), color: faint ? '#6c7696' : INK }).setOrigin(0, 0.5);
          name.setScale(Math.min(1, room / name.width));
          const stars = this.add.text(start, at + px(9), '★'.repeat(o.stars), { ...lettering(px(10)), color: '#b07d12' }).setOrigin(0, 0.5);
          const skip = o.stars ? stars.width + 5 : 0;
          const post = this.add.text(start + skip, at + px(8), o.post, { ...lettering(px(12)), color: faint ? '#6c7696' : '#55607f' }).setOrigin(0, 0.5);
          post.setScale(Math.min(1, (room - skip) / post.width), 1);
          rows.add([name, stars, post, there]);
          const who = everyone().find((p) => p.character.id === o.person.id);
          if (who) linkWords(this, rows, name, 0, o.name.length, `link to ${o.person.id}`, () => this.asking || popPage(this, who));
        });
      });
    };
    fill(0);
    layer.add(
      makeScrollbar(this, DETAIL.right - 26, CHAIN.y, CHAIN.rows * CHAIN.row, {
        total: most,
        visible: CHAIN.rows,
        slim: true,
        drag: DETAIL.right - DETAIL.x - 30,
        paused: () => !this.overDetail(),
        onScroll: fill,
      }),
    );
  }

  private starter = (id: string) => (mode: PlayMode) => {
    music.unlock();
    const data: BattleOptions = { battle: id, mode, annihilation: getAnnihilation(), advanced: getAdvanced() };
    startOrAsk(this, data, this.phone, (open) => (this.asking = open));
  };

  private showButtons(layer: Phaser.GameObjects.Container, id: string) {
    const { x } = DETAIL;
    const start = this.starter(id);
    const bw = 393;
    const right = x + bw + 16;
    const only = findBattle(id)?.onlySide;
    if (only) {
      layer.add(makeButton(this, x, 484, 2 * bw + 16, 64, COMMAND[only].label, () => start(only), { look: COMMAND[only].look, fontSize: 20 }));
      layer.add(makeButton(this, x, 562, 2 * bw + 16, 52, 'Watch the computer play', () => start('watch')));
      return;
    }
    layer.add(makeButton(this, x, 484, bw, 64, COMMAND.union.label, () => start('union'), { look: 'blue', fontSize: 20 }));
    layer.add(makeButton(this, right, 484, bw, 64, COMMAND.confederate.label, () => start('confederate'), { look: 'red', fontSize: 20 }));
    layer.add(makeButton(this, x, 562, bw, 52, 'Two players (same screen)', () => start('hotseat')));
    layer.add(makeButton(this, right, 562, bw, 52, 'Watch the computer play', () => start('watch')));
  }
}
