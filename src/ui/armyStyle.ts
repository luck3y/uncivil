// The window where the look of the units is chosen (Army style, in the options): a button for each style, and every kind of
// unit of both sides in the one chosen. It is the same on a computer and on a phone, so everything in it is large.

import type * as Phaser from 'phaser';
import { UNIT_STATS } from '../engine/data';
import type { Side, Unit, UnitType } from '../engine/types';
import { STYLE_NAMES, STYLE_NOTES, UNIT_STYLES } from './armySets';
import { makeUnitCounter } from './draw';
import { getUnitMotion, getUnitStyle, setUnitMotion, setUnitStyle } from './settings';
import { lettering } from './theme';
import { dialogPanel, makeButton, plaque } from './widgets';

const W = 1120;
const H = 596;
const LEFT = 640 - W / 2;
const ACROSS = 7;
const COLUMNS = 5;

/** Adds the window to `to`, in the middle of a screen `height` tall. `changed` is called after every choice. */
export function openArmyStyle(scene: Phaser.Scene, to: Phaser.GameObjects.Container, height: number, changed: () => void) {
  const y = Math.max(20, Math.round((height - H) / 2));
  const layer = scene.add.container(0, 0);
  to.add(layer);
  const stop = (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => ev.stopPropagation();
  const shade = scene.add.rectangle(-400, -400, 2080, 1700, 0x000000, 0.55).setOrigin(0).setInteractive();
  shade.on('pointerdown', (p: Phaser.Input.Pointer, px: number, py: number, ev: Phaser.Types.Input.EventData) => {
    stop(p, px, py, ev);
    layer.destroy();
  });
  const back = scene.add.rectangle(LEFT, y, W, H, 0x000000, 0).setOrigin(0).setInteractive();
  back.on('pointerdown', stop);
  // the units stand on grass, as on the map
  const grass = scene.add.graphics();
  grass.fillStyle(0x2b2419, 1).fillRoundedRect(LEFT + 24, y + 180, W - 48, 326, 8);
  grass.fillStyle(0x6b8a45, 1).fillRoundedRect(LEFT + 26, y + 182, W - 52, 322, 7);
  layer.add([shade, back, dialogPanel(scene, LEFT, y, W, H), plaque(scene, 640, y, 'Army style', 'brown', { size: 22, centred: true }), grass]);

  let page = scene.add.container(0, 0);
  layer.add(page);
  const draw = () => {
    page.destroy();
    page = scene.add.container(0, 0);
    layer.add(page);
    const step = (W - 48) / ACROSS;
    UNIT_STYLES.forEach((s, i) => {
      const button = makeButton(scene, LEFT + 24 + (i % ACROSS) * step + 4, y + 32 + Math.floor(i / ACROSS) * 60, step - 8, 54, STYLE_NAMES[s], () => {
        setUnitStyle(s);
        draw();
        changed();
      }, { look: s === getUnitStyle() ? 'gold' : 'cream', fontSize: 17 });
      page.add(button);
    });
    page.add(scene.add.text(640, y + 164, STYLE_NOTES[getUnitStyle()], { ...lettering(17), color: '#6b5d42' }).setOrigin(0.5));

    const wide = (W - 52) / COLUMNS;
    (Object.keys(UNIT_STATS) as UnitType[]).forEach((type, i) => {
      const cx = LEFT + 26 + ((i % COLUMNS) + 0.5) * wide;
      const cy = y + 232 + Math.floor(i / COLUMNS) * 107;
      // facing each other, as in battle
      (['confederate', 'union'] as Side[]).forEach((side, k) => {
        const unit = { id: `style-${type}`, side, type, x: 0, y: 0, hp: 100, acted: false } as Unit;
        page.add(makeUnitCounter(scene, unit).setPosition(cx + (k ? 48 : -48), cy).setScale(1.35));
      });
      page.add(scene.add.text(cx, cy + 43, UNIT_STATS[type].label, { ...lettering(17, 'bold'), color: '#fff8e0' }).setOrigin(0.5).setStroke('#1a1a1a', 4));
    });

    const foot = y + H - 78;
    page.add(
      makeButton(scene, LEFT + 28, foot, 300, 54, `Units that move: ${getUnitMotion() ? 'on' : 'off'}`, () => {
        setUnitMotion(!getUnitMotion());
        draw();
        changed();
      }, { fontSize: 17 }),
    );
    page.add(makeButton(scene, LEFT + W - 208, foot, 180, 54, 'Close', () => layer.destroy(), { look: 'blue', fontSize: 19 }));
  };
  draw();
  return layer;
}
