// The page of a place: its picture, where it is, the battles it was in, and what happened there.

import type * as Phaser from 'phaser';
import { withChoices } from '../scenario/formationNames';
import { findBattle } from '../scenario';
import type { Page } from '../scenario/placeNames';
import type { Place } from '../scenario/places';
import { clipped, endOf } from './clipped';
import { linkFormations, linkWords } from './links';
import { openPage } from './newspaper';
import { CARD_MIDDLE } from './personCard';
import { PICTURE, placePicture } from './placePictures';
import { canShowUnits, showUnits } from './showUnits';
import { GAME_H, GAME_W, INK, lettering } from './theme';
import { makeButton, panel } from './widgets';

const FAINT = '#55607f';

export function placeCard(scene: Phaser.Scene, p: Place, on: { close: () => void; /** A click on the name of a formation. */ open: (who: Page) => void; /** To the next place or the one before, where there is a list of them. */ turn?: (by: number) => void }): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0).setDepth(50).setName(p.id);
  const [w, h] = [820, 560];
  const x = (GAME_W - w) / 2;
  const y = CARD_MIDDLE - h / 2;
  const shade = scene.add.rectangle(-400, -400, GAME_W + 800, GAME_H + 800, 0x000000, 0.55).setOrigin(0).setInteractive();
  shade.on('pointerdown', on.close);
  const paper = scene.add.zone(x, y, w, h).setOrigin(0).setInteractive();
  const [pw, ph] = [PICTURE.w * 2, PICTURE.h * 2];
  layer.add([shade, paper, panel(scene, x, y, w, h), placePicture(scene, p, x + 32 + pw / 2, y + 32 + ph / 2, 2)]);

  const tx = x + 32 + pw + 26;
  const tw = x + w - 30 - tx;
  let ty = y + 30;
  const beside = (s: string, size: number, color: string, style = '') => {
    const t = scene.add.text(tx, ty, s, { ...lettering(size, style), color, lineSpacing: 2 }).setWordWrapWidth(tw);
    layer.add(t);
    ty += t.height + 10;
    return t;
  };
  beside(p.name, 30, INK, 'bold');
  beside(p.where, 18, FAINT, 'italic');
  beside(p.battles.length > 1 ? `In ${p.battles.length} battles` : 'In one battle', 17, INK, 'bold');
  // as large as they can be beside the picture
  const ruler = scene.add.text(0, 0, '').setVisible(false);
  const high = (size: number) => p.battles.reduce((n, b) => n + 10 + ruler.setStyle({ ...lettering(size), lineSpacing: 2 }).setWordWrapWidth(tw).setText(`${b.title}, ${b.date}`).height, 0);
  const size = [20, 19, 18, 17].find((s) => ty + high(s) <= y + 32 + ph) ?? 16;
  ruler.destroy();
  for (const b of p.battles) {
    const t = beside(`${b.title}, ${b.date}`, size, INK);
    // the armies as they stood there
    if (canShowUnits(scene)) linkWords(scene, layer, t, 0, b.title.length, `armies at ${b.id}`, () => showUnits(scene, { battle: b.id }));
  }

  const battle = p.battles.length === 1 ? findBattle(p.battles[0].id) ?? null : null;
  const by = y + h - 72;
  const top = y + 32 + ph + 20;
  const bottom = by - 12;
  const lay = (narrow: number) => [scene.add.text(x + 32, top, withChoices(p.about, battle), { ...lettering(19), color: INK, lineSpacing: 2 }).setWordWrapWidth(w - 64 - narrow)];
  let body = lay(0);
  if (endOf(body) > bottom) {
    body.forEach((t) => t.destroy());
    body = lay(44);
  }
  const names = scene.add.container(0, 0);
  layer.add([...body, names]);
  const link = () => linkFormations(scene, names, body, top, bottom, () => battle, on.open);
  const bar = clipped(scene, body, top, bottom, x + w - 62, w - 80, link);
  if (!bar) link();
  if (bar) layer.add(bar);

  const { turn } = on;
  layer.add([
    ...(turn ? [makeButton(scene, x + 30, by, 120, 48, 'Previous', () => turn(-1)), makeButton(scene, x + 162, by, 120, 48, 'Next', () => turn(1))] : []),
    makeButton(scene, turn ? x + 294 : x + 30, by, 364, 48, p.own ? 'Find out more on Wikipedia' : 'The battle on Wikipedia', () => openPage(p.wikipedia), { look: 'gold', fontSize: 18 }),
    makeButton(scene, x + w - 150, by, 120, 48, 'Close', on.close),
  ]);
  return layer;
}
