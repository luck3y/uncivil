import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { BULL_RUN } from '../scenario/bullrun';
import { addAudioControls } from '../ui/musicToggle';
import { FONT, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import type { Unit, UnitType, Side } from '../engine/types';
import { makeUnitCounter } from '../ui/draw';
import { getUnitStyle, setUnitStyle, type UnitStyle } from '../ui/settings';
import { makeButton, panel } from '../ui/widgets';

export type PlayMode = 'union' | 'confederate' | 'hotseat' | 'watch';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  create() {
    const g = this.add.graphics();
    // backdrop: dusky sky over rolling fields
    g.fillGradientStyle(0x3a2f24, 0x3a2f24, 0x8a6a3e, 0x8a6a3e, 1);
    g.fillRect(0, 0, GAME_W, GAME_H * 0.62);
    g.fillStyle(0x5d6a33, 1).fillRect(0, GAME_H * 0.62, GAME_W, GAME_H * 0.38);
    g.fillStyle(0x4b5729, 1);
    for (let i = 0; i < 7; i++) g.fillEllipse(120 + i * 190, GAME_H * 0.63, 340, 70);
    g.fillStyle(0x2f3a1a, 1);
    for (let i = 0; i < 26; i++) g.fillCircle(30 + i * 50, GAME_H * 0.6 - (i % 3) * 6, 18 + (i % 4) * 3);

    this.add
      .text(GAME_W / 2, 92, 'UNCIVIL', { fontFamily: FONT, fontSize: '84px', color: '#efe3c2', fontStyle: 'bold' })
      .setOrigin(0.5)
      .setStroke('#1b1712', 8);
    this.add
      .text(GAME_W / 2, 160, `${BULL_RUN.title}  ·  ${BULL_RUN.date}`, { fontFamily: FONT, fontSize: '28px', color: '#efe3c2', fontStyle: 'italic' })
      .setOrigin(0.5)
      .setStroke('#1b1712', 5);

    panel(this, GAME_W / 2 - 430, 210, 860, 120);
    this.add
      .text(GAME_W / 2, 270, BULL_RUN.blurb, { fontFamily: FONT, fontSize: '17px', color: INK, align: 'center', lineSpacing: 4 })
      .setOrigin(0.5)
      .setWordWrapWidth(810);

    music.play('title');
    addAudioControls(this, GAME_W - 134, 14, 16, GAME_H - 64);
    this.add
      .text(GAME_W - 16, 50, 'Click anywhere to start the sound', { fontFamily: FONT, fontSize: '12px', color: '#cdbf98', fontStyle: 'italic' })
      .setOrigin(1, 0)
      .setName('musicHint');
    this.input.once('pointerdown', () => this.children.getByName('musicHint')?.destroy());

    const start = (mode: PlayMode) => {
      music.unlock();
      this.scene.start('battle', { mode });
    };
    const bw = 360;
    const bx = GAME_W / 2 - bw - 12;
    makeButton(this, bx, 360, bw, 60, 'Command the Union', () => start('union'), {
      fill: SIDE_COLORS.union.light,
      fontSize: 20,
    });
    makeButton(this, GAME_W / 2 + 12, 360, bw, 60, 'Command the Confederacy', () => start('confederate'), {
      fill: SIDE_COLORS.confederate.light,
      fontSize: 20,
    });
    makeButton(this, bx, 434, bw, 44, 'Two players (same screen)', () => start('hotseat'));
    makeButton(this, GAME_W / 2 + 12, 434, bw, 44, 'Watch the computer play', () => start('watch'));

    this.buildStyleToggle();

    this.add
      .text(
        GAME_W / 2,
        GAME_H - 34,
        'A turn-based tactics game. Leaders and units are historical; dialog is dramatized. All art is drawn in code.',
        { fontFamily: FONT, fontSize: '14px', color: '#efe3c2' },
      )
      .setOrigin(0.5)
      .setStroke('#1b1712', 4);
  }

  /** Modern / Traditional unit style switch with a live preview of all six units. */
  private buildStyleToggle() {
    const y = 500;
    const w = 540;
    const x = (GAME_W - w) / 2;
    panel(this, x, y, w, 128, 0.92);
    this.add.text(x + 22, y + 18, 'Unit style', { fontFamily: FONT, fontSize: '17px', color: INK, fontStyle: 'bold' });

    let preview: Phaser.GameObjects.Container | null = null;
    const options: { id: UnitStyle; label: string }[] = [
      { id: 'modern', label: 'Modern' },
      { id: 'traditional', label: 'Traditional' },
    ];
    const segW = 130;
    const segH = 32;
    const segX = x + w - 22 - segW * 2;
    const segG = this.add.graphics();
    const labels = options.map((o, i) =>
      this.add
        .text(segX + segW * i + segW / 2, y + 14 + segH / 2, o.label, { fontFamily: FONT, fontSize: '15px', color: INK, fontStyle: 'bold' })
        .setOrigin(0.5),
    );
    const caption = this.add.text(x + 22, y + 42, '', { fontFamily: FONT, fontSize: '13px', color: '#6b5d42', fontStyle: 'italic' });

    const render = () => {
      const cur = getUnitStyle();
      segG.clear();
      options.forEach((o, i) => {
        const sx = segX + segW * i;
        const on = o.id === cur;
        segG.fillStyle(on ? 0x2b2419 : 0xefe3c2, 1).fillRoundedRect(sx, y + 14, segW, segH, i === 0 ? { tl: 6, bl: 6, tr: 0, br: 0 } : { tl: 0, bl: 0, tr: 6, br: 6 });
        labels[i].setColor(on ? '#efe3c2' : INK);
      });
      segG.lineStyle(2, 0x2b2419, 1).strokeRoundedRect(segX, y + 14, segW * 2, segH, 6);
      caption.setText(cur === 'modern' ? 'Illustrated soldiers, horsemen and guns.' : 'Classic wargame counters with NATO-style symbols.');

      preview?.destroy();
      preview = this.add.container(0, 0);
      const types: UnitType[] = ['infantry', 'cavalry', 'artillery'];
      const sides: Side[] = ['union', 'confederate'];
      let i = 0;
      for (const side of sides) {
        for (const type of types) {
          const fake = { id: `p${i}`, side, type, x: 0, y: 0, hp: 100, acted: false } as Unit;
          const v = makeUnitCounter(this, fake);
          v.setPosition(x + 60 + i * 84 + (side === 'confederate' ? 12 : 0), y + 88);
          preview.add(v);
          i++;
        }
      }
    };
    options.forEach((o, i) => {
      const zone = this.add.zone(segX + segW * i + segW / 2, y + 14 + segH / 2, segW, segH).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => {
        sfx.play((s, t) => s.click(t));
        setUnitStyle(o.id);
        render();
      });
    });
    render();
  }
}
