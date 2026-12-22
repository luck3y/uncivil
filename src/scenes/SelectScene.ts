import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { createGame } from '../engine/rules';
import { BATTLES, type PlayMode } from '../scenario/index';
import { isRandomBattle, newRandomSeed, randomBattleById, randomBattleId, RANDOM_PREFIX } from '../scenario/random';
import { drawTerrain } from '../ui/draw';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls } from '../ui/musicToggle';
import { getAdvanced, getAnnihilation } from '../ui/settings';
import { lettering, GAME_H, GAME_W, INK, INK_NUM, MAP_X, MAP_Y, TILE } from '../ui/theme';
import { makeButton, makeScrollbar, panel, type Scrollbar } from '../ui/widgets';
import type { BattleOptions } from './BattleScene';
import { startBattle } from './resume';

/** The panel with the list of battles, and the rows in it. The list scrolls, so it can grow as long as it likes. */
const LIST = { x: 30, y: 80, w: 350, h: 560 };
const ROW_X = LIST.x + 16;
const ROW_Y = LIST.y + 16;
const ROW_W = LIST.w - 74; // leaves room for the scrollbar
const ROW_H = 39;
const ROWS = 12;
/** How far a finger or the mouse moves before it is dragging the list, and not picking a battle. */
const DRAG = 10;

interface Row {
  box: Phaser.GameObjects.Rectangle;
  title: Phaser.GameObjects.Text;
  date: Phaser.GameObjects.Text;
}

/** "October 3-4, 1862" as "Oct 1862", for the list. */
const monthOf = (date: string): string => date.replace(/^([A-Z][a-z]{2}).*?(\d{4}).*$/, '$1 $2');

/** Pick any battle and how to play it. */
export class SelectScene extends Phaser.Scene {
  private picked = 0;
  /** The random battle on offer, when "Random battle" is picked. */
  private seed = newRandomSeed();
  private detail: Phaser.GameObjects.Container | null = null;
  private rows: Row[] = [];
  /** The first battle in view, and the one under the pointer. */
  private top = 0;
  private hover = -1;
  private bar!: Scrollbar;
  private randomMark!: Phaser.GameObjects.Rectangle;

  constructor() {
    super('select');
  }

  create(data?: { battle?: string }) {
    this.detail = null;
    const asked = BATTLES.findIndex((b) => b.id === data?.battle);
    if (asked >= 0) this.picked = asked;
    // back from a random battle: offer the same one again
    if (data?.battle && isRandomBattle(data.battle)) {
      this.picked = BATTLES.length;
      this.seed = Number(data.battle.slice(RANDOM_PREFIX.length)) || newRandomSeed();
    }
    drawBackdrop(this);
    drawHeading(this, 'Select battle');
    music.play('title');
    addAudioControls(this, GAME_W - 134, 14, 16, GAME_H - 64, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.hush());

    panel(this, LIST.x, LIST.y, LIST.w, LIST.h);
    this.buildList();
    const under = ROW_Y + ROWS * ROW_H + 12;
    makeButton(this, ROW_X, under, LIST.w - 32, 44, 'Random battle', () => this.pick(BATTLES.length), { look: 'blue' });
    this.randomMark = this.add.rectangle(ROW_X, under, LIST.w - 32, 44).setOrigin(0).setStrokeStyle(4, 0xf0b92c);
    makeButton(this, LIST.x, GAME_H - 64, 160, 46, 'Main menu', () => this.scene.start('title'));
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start('title'));

    panel(this, 400, 80, 850, 560);
    this.pick(this.picked);
  }

  /** The rows are made once, and filled with whichever battles are in view. */
  private buildList() {
    this.top = 0;
    this.hover = -1;
    this.rows = Array.from({ length: Math.min(ROWS, BATTLES.length) }, (_, k) => {
      const y = ROW_Y + k * ROW_H;
      const box = this.add.rectangle(ROW_X, y, ROW_W, ROW_H - 3).setOrigin(0);
      const title = this.add.text(ROW_X + 10, y + (ROW_H - 3) / 2, '', { ...lettering(16, 'bold'), color: INK }).setOrigin(0, 0.5);
      const date = this.add.text(ROW_X + ROW_W - 10, y + (ROW_H - 3) / 2, '', { ...lettering(13), color: '#6b5d42' }).setOrigin(1, 0.5);
      return { box, title, date };
    });
    this.bar = makeScrollbar(this, ROW_X + ROW_W + 6, ROW_Y, ROWS * ROW_H - 3, {
      total: BATTLES.length,
      visible: ROWS,
      onScroll: (row) => {
        this.top = row;
        this.drawRows();
      },
    });

    // a click picks a battle; dragging, as on a phone, moves the list
    const zone = this.add.zone(ROW_X, ROW_Y, ROW_W, this.rows.length * ROW_H).setOrigin(0).setInteractive({ useHandCursor: true });
    const at = (p: Phaser.Input.Pointer) => Phaser.Math.Clamp(Math.floor((p.worldY - ROW_Y) / ROW_H), 0, this.rows.length - 1) + this.top;
    let from: { y: number; top: number; dragged: boolean } | null = null;
    const pointAt = (i: number) => {
      if (i === this.hover) return;
      this.hover = i;
      this.drawRows();
    };
    zone.on('pointerdown', (p: Phaser.Input.Pointer) => (from = { y: p.worldY, top: this.top, dragged: false }));
    zone.on('pointermove', (p: Phaser.Input.Pointer) => pointAt(at(p)));
    zone.on('pointerout', () => pointAt(-1));
    zone.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (!from || from.dragged) return;
      sfx.play((s, t) => s.beep(t));
      this.pick(at(p));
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
      UP: (i) => i - 1,
      DOWN: (i) => i + 1,
      PAGE_UP: (i) => i - ROWS,
      PAGE_DOWN: (i) => i + ROWS,
      HOME: () => 0,
      END: () => BATTLES.length - 1,
    };
    for (const [key, to] of Object.entries(keys)) {
      this.input.keyboard?.on(`keydown-${key}`, (ev: KeyboardEvent) => {
        ev.preventDefault(); // or the page scrolls as well
        const next = Phaser.Math.Clamp(to(this.picked), 0, BATTLES.length - 1);
        if (next !== this.picked) this.pick(next);
      });
    }
  }

  private drawRows() {
    this.rows.forEach(({ box, title, date }, k) => {
      const i = this.top + k;
      const picked = i === this.picked;
      // the battles are in the order in which they were fought, so a number shows their place in the war
      title.setText(`${i + 1}. ${BATTLES[i].title}`).setScale(1);
      date.setText(monthOf(BATTLES[i].date));
      title.setScale(Math.min(1, (ROW_W - 32 - date.width) / title.width));
      box.setFillStyle(picked ? 0xffd84a : i === this.hover ? 0xfff6d8 : 0xe0d1a8, picked || i === this.hover ? 1 : 0.55);
      if (picked) box.setStrokeStyle(2, INK_NUM);
      else box.setStrokeStyle();
    });
  }

  /** Show a battle on the right, and bring it into view on the left. The number after the last is the random one. */
  private pick(i: number) {
    this.picked = i;
    this.randomMark.setVisible(i >= BATTLES.length);
    if (i < this.top) this.bar.scrollTo(i);
    else if (i < BATTLES.length && i >= this.top + ROWS) this.bar.scrollTo(i - ROWS + 1);
    this.drawRows();
    this.showDetail();
  }

  private showDetail() {
    this.detail?.destroy();
    const random = this.picked >= BATTLES.length;
    const battle = random ? randomBattleById(randomBattleId(this.seed)) : BATTLES[this.picked];
    const layer = (this.detail = this.add.container(0, 0));
    const x = 424;
    // the real map, small
    const k = 0.44;
    const game = createGame(battle);
    layer.add(drawTerrain(this, game).setScale(k).setPosition(x - MAP_X * k, 104 - MAP_Y * k));
    // a star for any objective the map itself does not show, such as a bridge
    for (const o of battle.objectives) {
      if (game.terrain[o.y]?.[o.x] === 'objective') continue;
      const star = this.add.text(x + (o.x + 0.5) * TILE * k, 104 + (o.y + 0.5) * TILE * k, '★', { ...lettering(22, 'bold'), color: '#f2d04b' });
      layer.add(star.setOrigin(0.5).setStroke('#2b2419', 4));
    }
    const tx = x + battle.width * TILE * k + 22;
    const tw = 1226 - tx;
    const title = this.add.text(tx, 102, battle.title, { ...lettering(28, 'bold'), color: INK });
    title.setScale(Math.min(1, tw / title.width));
    layer.add(title);
    layer.add(this.add.text(tx, 138, random ? `${battle.date}  ·  a random battle` : `${battle.date}  ·  battle ${this.picked + 1} of ${BATTLES.length}`, { ...lettering(16), color: '#6b5d42' }));
    layer.add(this.add.text(tx, 170, battle.blurb, { ...lettering(random ? 14 : 16), color: INK, lineSpacing: 4 }).setWordWrapWidth(tw));
    if (random) {
      layer.add(
        makeButton(this, tx, 376, tw, 44, 'Make another', () => {
          this.seed = newRandomSeed();
          this.showDetail();
        }),
      );
    }

    const start = (mode: PlayMode) => {
      music.unlock();
      const data: BattleOptions = { battle: battle.id, mode, annihilation: getAnnihilation(), advanced: getAdvanced() };
      startBattle(this, data);
    };
    const bw = 393;
    const right = x + bw + 16;
    layer.add(makeButton(this, x, 436, bw, 70, 'Command the Union', () => start('union'), { look: 'blue', fontSize: 20 }));
    layer.add(makeButton(this, right, 436, bw, 70, 'Command the Confederacy', () => start('confederate'), { look: 'red', fontSize: 20 }));
    layer.add(makeButton(this, x, 524, bw, 54, 'Two players (same screen)', () => start('hotseat')));
    layer.add(makeButton(this, right, 524, bw, 54, 'Watch the computer play', () => start('watch')));
  }
}
