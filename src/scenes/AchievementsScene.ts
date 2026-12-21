import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import type { Side } from '../engine/types';
import { ANNIHILATION_GOALS, goalsFor, honorFor, MAX_STARS, medalFor, MEDAL_BATTLES, starsFor } from '../medals';
import { TUTORIAL } from '../scenario/index';
import { makeCampaignMedal, makeMedal, makeMedalBox, makeStars } from '../ui/medal';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls } from '../ui/musicToggle';
import { lettering, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import { makeButton, panel, plaque } from '../ui/widgets';
import { startBattle } from './resume';

/** Three rows of medals, as many to a row as it takes. */
const COLS = Math.ceil(MEDAL_BATTLES.length / 3);
const CELL_W = Math.min(148, Math.floor(1184 / COLS));
const CELL_H = 184;
const LEFT = 48;
const TOP = 86;
const FAINT = '#6b5d42';

/** A medal for every battle won, with the best score of one to three stars. */
export class AchievementsScene extends Phaser.Scene {
  private detail: Phaser.GameObjects.Container | null = null;

  constructor() {
    super('achievements');
  }

  create() {
    this.detail = null;
    drawBackdrop(this);
    drawHeading(this, 'Achievements');
    music.play('title');
    addAudioControls(this, GAME_W - 134, 14, 16, GAME_H - 64, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.hush());
    panel(this, 30, 76, 1220, 568);

    const won = MEDAL_BATTLES.filter((b) => starsFor(b.id));
    const stars = won.reduce((sum, b) => sum + starsFor(b.id), 0);
    this.add
      .text(GAME_W / 2, GAME_H - 41, `Medals: ${won.length} of ${MEDAL_BATTLES.length}   Stars: ${stars} of ${MEDAL_BATTLES.length * MAX_STARS}`, { ...lettering(22, 'bold'), color: '#fff8e0' })
      .setOrigin(0.5)
      .setStroke('#1b1712', 5);

    MEDAL_BATTLES.forEach((b, i) => {
      const x = LEFT + (i % COLS) * CELL_W + CELL_W / 2;
      const y = TOP + Math.floor(i / COLS) * CELL_H;
      const earned = starsFor(b.id);
      const mark = this.add.graphics().lineStyle(4, 0xf0b92c, 1).strokeRect(x - CELL_W / 2 + 3, y, CELL_W - 6, CELL_H - 4).setVisible(false);
      makeMedal(this, b.id, earned, x, y + 68, 2);
      const name = this.add.text(x, y + 142, b.title, { ...lettering(14, 'bold'), color: earned ? INK : FAINT }).setOrigin(0.5);
      name.setScale(Math.min(1, (CELL_W - 12) / name.width));
      makeStars(this, earned, x, y + 164, 1.5);
      const zone = this.add.zone(x, y + CELL_H / 2, CELL_W - 6, CELL_H - 4).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => mark.setVisible(true));
      zone.on('pointerout', () => mark.setVisible(false));
      zone.on('pointerdown', () => {
        music.unlock();
        sfx.play((s, t) => s.beep(t));
        this.showDetail(i);
      });
    });

    makeButton(this, 30, GAME_H - 64, 160, 46, 'Main menu', () => this.scene.start('title'));
    makeButton(this, GAME_W - 250, GAME_H - 64, 220, 46, 'Medal box', () => this.showBox(), { look: 'gold', fontSize: 19 });
    const step = (by: number) => this.detail && this.detail.name !== 'box' && this.showDetail((Number(this.detail.name) + by + MEDAL_BATTLES.length) % MEDAL_BATTLES.length);
    this.input.keyboard?.on('keydown-LEFT', () => step(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => step(1));
    this.input.keyboard?.on('keydown-ESC', () => (this.detail ? this.closeDetail() : this.scene.start('title')));
  }

  private closeDetail() {
    this.detail?.destroy();
    this.detail = null;
  }

  /** The campaign medals, one for winning a whole campaign as each side. */
  private showBox() {
    this.closeDetail();
    const layer = (this.detail = this.add.container(0, 0).setDepth(50).setName('box'));
    const w = 1000;
    const h = 500;
    const x = (GAME_W - w) / 2;
    const y = 100;
    const shade = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.55).setOrigin(0).setInteractive();
    shade.on('pointerdown', () => this.closeDetail());
    layer.add([shade, this.add.zone(x, y, w, h).setOrigin(0).setInteractive(), panel(this, x, y, w, h)]);
    layer.add(makeMedalBox(this, x + 150, y + 150, 4));
    layer.add(this.add.text(x + 150, y + 290, 'Campaign medals', { ...lettering(24, 'bold'), color: INK }).setOrigin(0.5));
    layer.add(this.add.text(x + 150, y + 320, 'Win a whole campaign to earn the medal of your side.', { ...lettering(16), color: FAINT, align: 'center' }).setOrigin(0.5, 0).setWordWrapWidth(240));
    (['union', 'confederate'] as Side[]).forEach((side, k) => {
      const cx = x + 450 + k * 330;
      const honor = honorFor(side);
      const name = SIDE_COLORS[side].name;
      layer.add(makeCampaignMedal(this, side, !!honor, cx, y + 160, 3));
      layer.add(plaque(this, cx, y + 300, `${name} campaign`, side === 'union' ? 'blue' : 'red', { size: 17, centred: true }));
      const them = side === 'union' ? 'confederate' : 'union';
      const says = honor ? `Won with ${honor[side]} points to ${honor[them]}.` : `Not won yet. Lead the ${name} side through a campaign and finish ahead on points.`;
      layer.add(this.add.text(cx, y + 330, says, { ...lettering(17), color: honor ? INK : FAINT, align: 'center' }).setOrigin(0.5, 0).setWordWrapWidth(290));
    });
    layer.add(makeButton(this, x + w / 2 - 70, y + h - 70, 140, 48, 'Close', () => this.closeDetail()));
  }

  private showDetail(i: number) {
    this.closeDetail();
    const b = MEDAL_BATTLES[i];
    const lesson = b.id === TUTORIAL.id;
    const layer = (this.detail = this.add.container(0, 0).setDepth(50).setName(String(i)));
    const w = 820;
    const h = 460;
    const x = (GAME_W - w) / 2;
    const y = 120;
    const shade = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.55).setOrigin(0).setInteractive();
    shade.on('pointerdown', () => this.closeDetail());
    const earned = starsFor(b.id);
    layer.add([shade, this.add.zone(x, y, w, h).setOrigin(0).setInteractive(), panel(this, x, y, w, h)]);
    layer.add([makeMedal(this, b.id, earned, x + 140, y + 160, 4), ...makeStars(this, earned, x + 140, y + 322, 3)]);

    const tx = x + 270;
    const tw = w - 270 - 30;
    const text = (ty: number, s: string, size: number, color: string, style = '') => {
      const t = this.add.text(tx, ty, s, { ...lettering(size, style), color, lineSpacing: 2 }).setWordWrapWidth(tw);
      layer.add(t);
      return t;
    };
    text(y + 26, b.title, 30, INK, 'bold');
    text(y + 66, b.date, 17, FAINT);
    const medal = medalFor(b.id);
    if (lesson) {
      text(y + 112, medal ? 'You finished the tutorial at the camp of instruction.' : 'Finish the tutorial to win this medal.', 18, INK);
    } else {
      (['union', 'confederate'] as Side[]).forEach((side, k) => {
        const ty = y + 108 + k * 100;
        const win = medal?.[side];
        const goals = goalsFor(b.id, side)!;
        layer.add(plaque(this, tx, ty + 14, SIDE_COLORS[side].name, side === 'union' ? 'blue' : 'red', { size: 16 }));
        layer.add(makeStars(this, win?.stars ?? 0, tx + 220, ty + 14, 2));
        text(ty + 36, win ? (win.left === undefined ? 'Won.' : `Best win: ${win.left}% of your army left.`) : 'Not won yet.', 17, INK);
        text(ty + 60, `Two stars for keeping ${goals[0]}%, three for ${goals[1]}%.`, 16, FAINT);
      });
      text(y + 312, `One star for any win. In annihilation battles, ${ANNIHILATION_GOALS[0]}% and ${ANNIHILATION_GOALS[1]}% are enough.`, 14, FAINT);
    }

    const by = y + h - 72;
    const move = (d: number) => this.showDetail((i + d + MEDAL_BATTLES.length) % MEDAL_BATTLES.length);
    layer.add([
      makeButton(this, x + 30, by, 120, 48, 'Previous', () => move(-1)),
      makeButton(this, x + 162, by, 120, 48, 'Next', () => move(1)),
      makeButton(this, x + 294, by, 364, 48, lesson ? 'Play the tutorial' : 'Go to this battle', () => (lesson ? startBattle(this, { battle: b.id, mode: 'union' }) : this.scene.start('select', { battle: b.id })), { look: 'gold', fontSize: 18 }),
      makeButton(this, x + w - 150, by, 120, 48, 'Close', () => this.closeDetail()),
    ]);
  }
}
