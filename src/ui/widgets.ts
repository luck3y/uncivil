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
    sfx.play((s, t) => s.beep(t));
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

export interface Slider extends Phaser.GameObjects.Container {
  /** Redraw after the value or dimming changed elsewhere. */
  refresh(): void;
}

/** A horizontal 0-1 slider. Click or drag anywhere on the track. */
export function makeSlider(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  opts: { get: () => number; set: (v: number) => void; dimmed?: () => boolean; onRelease?: () => void },
): Slider {
  const c = scene.add.container(x, y) as Slider;
  const g = scene.add.graphics();
  c.add(g);
  const draw = () => {
    const at = w * opts.get();
    const dim = opts.dimmed?.() ?? false;
    g.clear();
    g.fillStyle(PAPER_DARK, 1).fillRoundedRect(0, -4, w, 8, 4);
    if (at > 1) g.fillStyle(dim ? 0x8b7d5a : 0x2f4e8c, 1).fillRoundedRect(0, -4, at, 8, Math.min(4, at / 2));
    g.lineStyle(1.5, 0x2b2419, 1).strokeRoundedRect(0, -4, w, 8, 4);
    g.fillStyle(PAPER, 1).fillCircle(at, 0, 9);
    g.lineStyle(2, 0x2b2419, 1).strokeCircle(at, 0, 9);
  };
  let dragging = false;
  const follow = (p: Phaser.Input.Pointer) => {
    // whole percents; c.parentContainer is only ever placed at 0,0
    opts.set(Math.round(Phaser.Math.Clamp((p.worldX - x) / w, 0, 1) * 100) / 100);
    draw();
  };
  const onMove = (p: Phaser.Input.Pointer) => dragging && follow(p);
  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    opts.onRelease?.();
  };
  const zone = scene.add.zone(w / 2, 0, w + 24, 28).setInteractive({ useHandCursor: true });
  c.add(zone);
  zone.on('pointerdown', (p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    dragging = true;
    follow(p);
  });
  scene.input.on('pointermove', onMove);
  scene.input.on('pointerup', onUp);
  scene.input.on('pointerupoutside', onUp);
  c.once('destroy', () => {
    scene.input?.off('pointermove', onMove);
    scene.input?.off('pointerup', onUp);
    scene.input?.off('pointerupoutside', onUp);
  });
  c.refresh = draw;
  draw();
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
