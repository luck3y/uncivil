import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { createGame } from '../engine/rules';
import { BATTLES, PLANNED, type PlayMode } from '../scenario/index';
import { isRandomBattle, newRandomSeed, randomBattleById, randomBattleId, RANDOM_PREFIX } from '../scenario/random';
import { drawTerrain } from '../ui/draw';
import { addAdvancedCheckbox, addAnnihilationCheckbox, addHistoricalCheckbox, drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls } from '../ui/musicToggle';
import { getAdvanced, getAnnihilation, setAdvanced, setAnnihilation } from '../ui/settings';
import { lettering, GAME_H, GAME_W, INK, MAP_X, MAP_Y, TILE } from '../ui/theme';
import { makeButton, panel } from '../ui/widgets';
import type { BattleOptions } from './BattleScene';
import { startBattle } from './resume';

/** Pick any battle and how to play it. */
export class SelectScene extends Phaser.Scene {
  private picked = 0;
  /** The random battle on offer, when "Random battle" is picked. */
  private seed = newRandomSeed();
  private detail: Phaser.GameObjects.Container | null = null;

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

    const x = 30;
    const w = 350;
    panel(this, x, 80, w, 560);
    // a long list goes in two columns, without the dates (the detail has them)
    const cols = BATTLES.length > 15 ? 2 : 1;
    // the last place in the list is for a random battle
    const perCol = Math.ceil((BATTLES.length + 1) / cols);
    const row = Math.min(64, 532 / perCol);
    const h = Math.min(50, row - 6);
    const bw = (w - 32 - (cols - 1) * 8) / cols;
    const place = (i: number) => ({ bx: x + 16 + Math.floor(i / perCol) * (bw + 8), by: 94 + (i % perCol) * row });
    // the battles are in the order in which they were fought, so a number shows their place in the war
    BATTLES.forEach((b, i) => {
      const { bx, by } = place(i);
      makeButton(this, bx, by, bw, h, `${i + 1}. ${cols > 1 ? b.title : `${b.title}  ·  ${b.date}`}`, () => pick(i), { fontSize: cols > 1 ? 14 : 15 });
    });
    const last = place(BATTLES.length);
    makeButton(this, last.bx, last.by, bw, h, 'Random battle', () => pick(BATTLES.length), { fontSize: cols > 1 ? 14 : 15, look: 'blue' });
    const marks = this.add.graphics();
    const pick = (i: number) => {
      this.picked = i;
      marks.clear().lineStyle(4, 0xf0b92c, 1).strokeRect(place(i).bx, place(i).by, bw, h);
      this.showDetail();
    };
    const y = 96 + perCol * row + 10;
    if (PLANNED.length) this.add.text(x + 22, y, 'Coming later', { ...lettering(17, 'bold'), color: INK });
    PLANNED.forEach((b, i) => {
      this.add.text(x + 22, y + 34 + i * 30, b.title, { ...lettering(16), color: '#6b5d42' });
      this.add.text(x + w - 22, y + 36 + i * 30, b.date, { ...lettering(14), color: '#6b5d42' }).setOrigin(1, 0);
    });
    makeButton(this, x, GAME_H - 64, 160, 46, 'Main menu', () => this.scene.start('title'));
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start('title'));

    panel(this, 400, 80, 850, 560);
    addHistoricalCheckbox(this, 470, GAME_H - 41);
    addAdvancedCheckbox(this, 1015, GAME_H - 41, getAdvanced, setAdvanced);
    addAnnihilationCheckbox(this, 825, 608, getAnnihilation, setAnnihilation);
    pick(this.picked);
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
