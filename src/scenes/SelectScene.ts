import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { createGame } from '../engine/rules';
import { BATTLES, PLANNED, type PlayMode } from '../scenario/index';
import { drawTerrain } from '../ui/draw';
import { addAnnihilationCheckbox, addHistoricalCheckbox, drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls } from '../ui/musicToggle';
import { getAnnihilation, setAnnihilation } from '../ui/settings';
import { FONT, GAME_H, GAME_W, INK, MAP_X, MAP_Y, SIDE_COLORS, TILE } from '../ui/theme';
import { makeButton, panel } from '../ui/widgets';
import type { BattleOptions } from './BattleScene';
import { startBattle } from './resume';

/** Pick any battle and how to play it. */
export class SelectScene extends Phaser.Scene {
  private picked = 0;
  private detail: Phaser.GameObjects.Container | null = null;

  constructor() {
    super('select');
  }

  create() {
    this.detail = null;
    drawBackdrop(this);
    drawHeading(this, 'Select battle');
    music.play('title');
    addAudioControls(this, GAME_W - 134, 14, 16, GAME_H - 64, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.hush());

    const x = 30;
    const w = 350;
    panel(this, x, 80, w, 560);
    // a long list goes in two columns, without the dates (the detail has them)
    const cols = BATTLES.length > 15 ? 2 : 1;
    const perCol = Math.ceil(BATTLES.length / cols);
    const row = Math.min(64, 532 / perCol);
    const h = Math.min(50, row - 6);
    const bw = (w - 32 - (cols - 1) * 8) / cols;
    const place = (i: number) => ({ bx: x + 16 + Math.floor(i / perCol) * (bw + 8), by: 94 + (i % perCol) * row });
    // the battles are in the order in which they were fought, so a number shows their place in the war
    BATTLES.forEach((b, i) => {
      const { bx, by } = place(i);
      makeButton(this, bx, by, bw, h, `${i + 1}. ${cols > 1 ? b.title : `${b.title}  ·  ${b.date}`}`, () => pick(i), { fontSize: cols > 1 ? 14 : 15 });
    });
    const marks = this.add.graphics();
    const pick = (i: number) => {
      this.picked = i;
      marks.clear().lineStyle(5, 0xd9a520, 1).strokeRoundedRect(place(i).bx - 2, place(i).by - 2, bw + 4, h + 4, 8);
      this.showDetail();
    };
    const y = 96 + perCol * row + 10;
    if (PLANNED.length) this.add.text(x + 22, y, 'Coming later', { fontFamily: FONT, fontSize: '17px', color: INK, fontStyle: 'bold' });
    PLANNED.forEach((b, i) => {
      this.add.text(x + 22, y + 34 + i * 30, b.title, { fontFamily: FONT, fontSize: '16px', color: '#6b5d42' });
      this.add.text(x + w - 22, y + 36 + i * 30, b.date, { fontFamily: FONT, fontSize: '14px', color: '#6b5d42', fontStyle: 'italic' }).setOrigin(1, 0);
    });
    makeButton(this, x, GAME_H - 64, 160, 46, 'Main menu', () => this.scene.start('title'));
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start('title'));

    panel(this, 400, 80, 850, 560);
    addHistoricalCheckbox(this, 825, GAME_H - 41);
    addAnnihilationCheckbox(this, 825, 608, getAnnihilation, setAnnihilation);
    pick(this.picked);
  }

  private showDetail() {
    this.detail?.destroy();
    const battle = BATTLES[this.picked];
    const layer = (this.detail = this.add.container(0, 0));
    const x = 424;
    // the real map, small
    const k = 0.44;
    layer.add(drawTerrain(this, createGame(battle)).setScale(k).setPosition(x - MAP_X * k, 104 - MAP_Y * k));
    const tx = x + battle.width * TILE * k + 22;
    const tw = 1226 - tx;
    layer.add(this.add.text(tx, 102, battle.title, { fontFamily: FONT, fontSize: '28px', color: INK, fontStyle: 'bold' }));
    layer.add(this.add.text(tx, 138, `${battle.date}  ·  battle ${this.picked + 1} of ${BATTLES.length}`, { fontFamily: FONT, fontSize: '16px', color: '#6b5d42', fontStyle: 'italic' }));
    layer.add(this.add.text(tx, 170, battle.blurb, { fontFamily: FONT, fontSize: '16px', color: INK, lineSpacing: 4 }).setWordWrapWidth(tw));

    const start = (mode: PlayMode) => {
      music.unlock();
      const data: BattleOptions = { battle: battle.id, mode, annihilation: getAnnihilation() };
      startBattle(this, data);
    };
    const bw = 393;
    const right = x + bw + 16;
    layer.add(makeButton(this, x, 436, bw, 70, 'Command the Union', () => start('union'), { fill: SIDE_COLORS.union.light, fontSize: 20 }));
    layer.add(makeButton(this, right, 436, bw, 70, 'Command the Confederacy', () => start('confederate'), { fill: SIDE_COLORS.confederate.light, fontSize: 20 }));
    layer.add(makeButton(this, x, 524, bw, 54, 'Two players (same screen)', () => start('hotseat')));
    layer.add(makeButton(this, right, 524, bw, 54, 'Watch the computer play', () => start('watch')));
  }
}
