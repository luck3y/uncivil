import * as Phaser from 'phaser';
import { evaluate } from '../engine/eval';
import type { GameState, Side } from '../engine/types';
import { lettering, SIDE_COLORS } from './theme';

const W = 12;

/**
 * The eval bar (an advanced rule): a thin bar down the map's left edge, filled from each end in a side's colour,
 * like a chess engine's evaluation. `bottom` is the side whose share grows up from the foot of the bar, the
 * player's own where there is one. The leading side's chance shows beside its end, and hovering over the bar
 * names it. Call the returned function whenever the battle may have changed; the bar slides to its new place.
 */
export function makeEvalBar(scene: Phaser.Scene, state: () => GameState, x: number, y: number, h: number, bottom: Side, depth: number) {
  const top: Side = bottom === 'union' ? 'confederate' : 'union';
  const g = scene.add.graphics().setDepth(depth);
  const label = scene.add.text(x + W + 4, 0, '', { ...lettering(13, 'bold'), color: '#fff8e0' }).setStroke('#1b1712', 4).setDepth(depth);
  let shown = 0.5; // the bottom side's share, as drawn
  let hover = false;

  const draw = () => {
    const split = y + h * (1 - shown);
    g.clear();
    g.fillStyle(0x1b1712, 0.85).fillRect(x - 2, y - 2, W + 4, h + 4);
    g.fillStyle(SIDE_COLORS[top].main, 1).fillRect(x, y, W, split - y);
    g.fillStyle(SIDE_COLORS[bottom].main, 1).fillRect(x, split, W, y + h - split);
    g.fillStyle(0xffffff, 0.18).fillRect(x, y, 3, h); // a little light down one side
    g.fillStyle(0xfff8e0, 0.9).fillRect(x - 2, y + h / 2 - 1, W + 4, 2); // even
    const lead = shown >= 0.5 ? bottom : top;
    const pct = Math.round(Math.max(shown, 1 - shown) * 100);
    label.setText(hover ? `${SIDE_COLORS[lead].name} ${pct}% to win` : `${pct}%`).setColor(lead === 'union' ? '#bcd3ff' : '#ffc2b8');
    label.setY(lead === bottom ? y + h - label.height - 4 : y + 4);
  };

  const zone = scene.add.zone(x - 2, y - 2, W + 8, h + 4).setOrigin(0).setDepth(depth).setInteractive({ cursor: 'help' });
  zone.on('pointerover', () => {
    hover = true;
    draw();
  });
  zone.on('pointerout', () => {
    hover = false;
    draw();
  });

  const update = () => {
    const v = evaluate(state());
    const target = (bottom === 'union' ? v + 1 : 1 - v) / 2;
    scene.tweens.killTweensOf(proxy);
    scene.tweens.add({ targets: proxy, share: target, duration: 450, ease: 'Sine.easeInOut', onUpdate: () => ((shown = proxy.share), draw()) });
  };
  const proxy = { share: shown };
  draw();
  return update;
}
