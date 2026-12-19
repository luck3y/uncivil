import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { FONT, INK, PAPER, PAPER_DARK } from './theme';

export interface Button extends Phaser.GameObjects.Container {
  setEnabled(on: boolean): Button;
}

/** A paper-style button. */
export function makeButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  onClick: () => void,
  opts: { fill?: number; textColor?: string; fontSize?: number } = {},
): Button {
  const c = scene.add.container(x, y) as Button;
  const g = scene.add.graphics();
  const fill = opts.fill ?? PAPER;
  const draw = (hover: boolean, enabled: boolean) => {
    g.clear();
    g.fillStyle(0x000000, 0.3).fillRoundedRect(2, 3, w, h, 6);
    g.fillStyle(enabled ? (hover ? 0xfff6d8 : fill) : PAPER_DARK, 1).fillRoundedRect(0, 0, w, h, 6);
    g.lineStyle(2, 0x2b2419, enabled ? 1 : 0.4).strokeRoundedRect(0, 0, w, h, 6);
  };
  let enabled = true;
  draw(false, true);
  const t = scene.add
    .text(w / 2, h / 2, label, { fontFamily: FONT, fontSize: `${opts.fontSize ?? 16}px`, color: opts.textColor ?? INK, fontStyle: 'bold' })
    .setOrigin(0.5);
  c.add([g, t]);
  c.setSize(w, h);
  const zone = scene.add.zone(w / 2, h / 2, w, h).setInteractive({ useHandCursor: true });
  c.add(zone);
  zone.on('pointerover', () => enabled && draw(true, true));
  zone.on('pointerout', () => draw(false, enabled));
  zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    if (!enabled) return;
    sfx.play((s, t) => s.click(t));
    onClick();
  });
  c.setEnabled = (on: boolean) => {
    enabled = on;
    draw(false, on);
    t.setAlpha(on ? 1 : 0.45);
    return c;
  };
  return c;
}

export function panel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, alpha = 1): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.35 * alpha).fillRoundedRect(x + 3, y + 4, w, h, 8);
  g.fillStyle(PAPER, alpha).fillRoundedRect(x, y, w, h, 8);
  g.lineStyle(2, 0x2b2419, 1).strokeRoundedRect(x, y, w, h, 8);
  g.lineStyle(1, 0x8b7d5a, 0.6).strokeRoundedRect(x + 5, y + 5, w - 10, h - 10, 5);
  return g;
}
