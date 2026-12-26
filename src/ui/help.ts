import * as Phaser from 'phaser';
import { lettering, INK, PAPER } from './theme';
import { inWords, onPoint, touching } from './touch';

const TIP_W = 250;

/**
 * Small (i) icons that explain what something does. Hovering over one, or tapping it on a touch screen, shows a
 * short description in a paper box beside it. Everything goes into `layer`: call `raise` once the rest of the
 * layer is built, so the icons get the pointer first and the box is drawn on top.
 */
export function makeHelp(scene: Phaser.Scene, layer: Phaser.GameObjects.Container, width = TIP_W) {
  const box = scene.add.graphics();
  const words = scene.add.text(12, 10, '', { ...lettering(14), color: INK, lineSpacing: 2 }).setWordWrapWidth(width - 24);
  const tip = scene.add.container(0, 0, [box, words]).setVisible(false);
  const zones: Phaser.GameObjects.Zone[] = [];

  const hide = () => {
    tip.setVisible(false);
  };

  /** Show `text` beside the point (ax, cy): to its left or its right, kept on screen, or in the part of the scene that is in view. */
  const show = (ax: number, cy: number, side: 'left' | 'right', text: string, view = { left: 0, top: 0, right: scene.scale.width, bottom: scene.scale.height }) => {
    words.setText(inWords(text));
    const th = words.height + 20;
    box.clear();
    box.fillStyle(0x101c44, 1).fillRoundedRect(4, 4, width, th, 6);
    box.fillStyle(PAPER, 1).fillRoundedRect(0, 0, width, th, 6);
    box.lineStyle(2, 0x101c44, 1).strokeRoundedRect(0, 0, width, th, 6);
    const tx = Phaser.Math.Clamp(side === 'left' ? ax - width : ax, view.left + 8, view.right - width - 8);
    const ty = Phaser.Math.Clamp(cy - th / 2, view.top + 8, Math.max(view.top + 8, view.bottom - th - 8));
    tip.setPosition(tx, ty).setVisible(true);
  };

  /** Show `text` with its lower left corner at (x, foot). */
  const over = (x: number, foot: number, text: string) => {
    show(x, 0, 'right', text);
    tip.setY(foot - words.height - 20);
  };

  /** An (i) at (cx, cy). Its description appears on `side`, starting `gap` pixels from the icon. */
  const info = (cx: number, cy: number, text: string, side: 'left' | 'right' = 'left', gap = 14) => {
    const dot = scene.add.graphics();
    dot.fillStyle(0x2f6fe0, 1).fillCircle(cx, cy, 7.5);
    dot.lineStyle(1.5, 0x101c44, 1).strokeCircle(cx, cy, 7.5);
    const i = scene.add.text(cx, cy, 'i', { ...lettering(13, 'bold'), color: '#fff8e0' }).setOrigin(0.5);
    const size = touching() ? 34 : 22; // a finger needs more room than a pointer
    const zone = scene.add.zone(cx, cy, size, size).setInteractive({ cursor: 'help' });
    const ax = side === 'left' ? cx - gap : cx + gap;
    onPoint(zone, () => show(ax, cy, side, text), hide);
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      show(ax, cy, side, text);
    });
    layer.add([dot, i, zone]);
    zones.push(zone);
  };

  const raise = () => {
    for (const z of zones) layer.remove(z).add(z);
    layer.remove(tip).add(tip);
  };

  return { info, show, over, hide, raise };
}
