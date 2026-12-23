import * as Phaser from 'phaser';
import { liveCrabs } from '../engine/crab';
import { evaluate } from '../engine/eval';
import { strength } from '../engine/rules';
import type { GameState, Side } from '../engine/types';
import { lettering, SIDE_COLORS } from './theme';
import { onPoint, touching } from './touch';

const W = 8;
const CRAB_COLOR = 0xd9622b;
/** How much more a crab's strength counts than an army's: it hits much harder than it is hit. */
const CRAB_WEIGHT = 2;

/** While crabs are up: the armies' share against them, both armies together against every crab. */
export function crabShare(state: GameState): number {
  const crabs = liveCrabs(state).reduce((s, c) => s + c.hp, 0) * CRAB_WEIGHT;
  const armies = strength(state, 'union') + strength(state, 'confederate');
  return armies + crabs > 0 ? armies / (armies + crabs) : 0.5;
}

/**
 * The eval bar (an advanced rule): a thin bar down the map's left edge, mostly in the margin so that it covers no units, filled from each end in a side's colour,
 * like a chess engine's evaluation. `bottom` is the side whose share grows up from the foot of the bar, the
 * player's own where there is one. The leading side's chance shows beside its end, and hovering over the bar
 * names it. Call the returned function whenever the battle may have changed; the bar slides to its new place.
 *
 * While a giant crab is up the bar shows the crabs, from the top, against everyone else, both armies together, from
 * the foot; it shows even when the eval bar rule is off (`always` false), and goes away again with the last crab.
 */
export function makeEvalBar(scene: Phaser.Scene, state: () => GameState, x: number, y: number, h: number, bottom: Side, depth: number, always: boolean) {
  const top: Side = bottom === 'union' ? 'confederate' : 'union';
  const g = scene.add.graphics().setDepth(depth);
  const label = scene.add.text(x + W + 4, 0, '', { ...lettering(13, 'bold'), color: '#fff8e0' }).setStroke('#1b1712', 4).setDepth(depth);
  let shown = 0.5; // the bottom side's share, as drawn
  let hover = false;
  let crabs = false; // drawn as the crabs against everyone

  const draw = () => {
    const on = always || crabs;
    for (const o of [g, label, zone]) o.setVisible(on);
    if (!on) return;
    const split = y + h * (1 - shown);
    g.clear();
    g.fillStyle(0x1b1712, 0.85).fillRect(x - 2, y - 2, W + 4, h + 4);
    if (crabs) {
      // the crabs at the top; everyone else below, half in each army's colour
      g.fillStyle(CRAB_COLOR, 1).fillRect(x, y, W, split - y);
      g.fillStyle(SIDE_COLORS.union.main, 1).fillRect(x, split, W / 2, y + h - split);
      g.fillStyle(SIDE_COLORS.confederate.main, 1).fillRect(x + W / 2, split, W / 2, y + h - split);
    } else {
      g.fillStyle(SIDE_COLORS[top].main, 1).fillRect(x, y, W, split - y);
      g.fillStyle(SIDE_COLORS[bottom].main, 1).fillRect(x, split, W, y + h - split);
    }
    g.fillStyle(0xffffff, 0.18).fillRect(x, y, 3, h); // a little light down one side
    g.fillStyle(0xfff8e0, 0.9).fillRect(x - 2, y + h / 2 - 1, W + 4, 2); // even
    const ahead = shown >= 0.5; // the foot of the bar leads
    const pct = Math.round(Math.max(shown, 1 - shown) * 100);
    if (crabs) {
      label.setText(hover ? `${ahead ? 'Everyone else' : 'The crabs'} ${pct}% to win` : `${pct}%`).setColor(ahead ? '#fff8e0' : '#ffb98a');
    } else {
      const lead = ahead ? bottom : top;
      label.setText(hover ? `${SIDE_COLORS[lead].name} ${pct}% to win` : `${pct}%`).setColor(lead === 'union' ? '#bcd3ff' : '#ffc2b8');
    }
    label.setY(ahead ? y + h - label.height - 4 : y + 4);
  };

  const zone = scene.add.zone(x - 2, y - 2, W + (touching() ? 14 : 8), h + 4).setOrigin(0).setDepth(depth).setInteractive({ cursor: 'help' });
  const point = (on: boolean) => () => {
    hover = on;
    draw();
  };
  onPoint(zone, point(true), point(false));

  const update = () => {
    const s = state();
    const was = crabs;
    crabs = liveCrabs(s).length > 0;
    if (!always && !crabs) return draw(); // hidden: nothing to work out
    let target: number;
    if (crabs) target = crabShare(s);
    else {
      const v = evaluate(s);
      target = (bottom === 'union' ? v + 1 : 1 - v) / 2;
    }
    if (crabs !== was) shown = 0.5; // a different contest: it starts from even
    scene.tweens.killTweensOf(proxy);
    scene.tweens.add({ targets: proxy, share: target, duration: 450, ease: 'Sine.easeInOut', onUpdate: () => ((shown = proxy.share), draw()) });
  };
  const proxy = { share: shown };
  draw();
  return update;
}
