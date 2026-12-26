// The window where the look of the units is chosen (Army style, in the options): a button for each style, and every kind of
// unit of both sides in the one chosen. It is the same on a computer and on a phone, so everything in it is large.
// The window for the ground (terrainStyle.ts) has the same frame.

import type * as Phaser from 'phaser';
import { UNIT_STATS } from '../engine/data';
import type { Side, Unit, UnitType } from '../engine/types';
import { wanted as onPhone } from './phoneSize';
import { STYLE_NAMES, STYLE_NOTES, UNIT_STYLES } from './armySets';
import { makeUnitCounter } from './draw';
import { getUnitMotion, getUnitStyle, setUnitMotion, setUnitStyle } from './settings';
import { lettering } from './theme';
import { dialogPanel, makeButton, plaque } from './widgets';

const W = 1120;
const H = 596;
const LEFT = 640 - W / 2;
const COLUMNS = 5;

interface Choice<S extends string> {
  styles: readonly S[];
  names: Record<S, string>;
  notes: Record<S, string>;
  /** Buttons in a row; there is room for two rows. */
  across: number;
  get: () => S;
  set: (style: S) => void;
  /** Called after every choice. */
  changed: () => void;
}

/**
 * A window with a button for each style, in the middle of a screen `height` tall. `show` puts the one chosen on the page, in the
 * box given, and again after each choice.
 */
export function styleWindow<S extends string>(scene: Phaser.Scene, to: Phaser.GameObjects.Container, height: number, title: string, choice: Choice<S>, show: (page: Phaser.GameObjects.Container, box: { x: number; y: number; w: number; h: number }, again: () => void) => void) {
  // on a phone the buttons are taller, for a finger, as far as the screen has room
  const taller = onPhone() ? Math.max(0, Math.min(18, Math.floor((height - H - 40) / 2))) : 0;
  const tall = H + 2 * taller;
  const y = Math.max(20, Math.round((height - tall) / 2));
  const layer = scene.add.container(0, 0);
  to.add(layer);
  const stop = (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => ev.stopPropagation();
  const shade = scene.add.rectangle(-400, -400, 2080, 1700, 0x000000, 0.55).setOrigin(0).setInteractive();
  shade.on('pointerdown', (p: Phaser.Input.Pointer, px: number, py: number, ev: Phaser.Types.Input.EventData) => {
    stop(p, px, py, ev);
    layer.destroy();
  });
  const back = scene.add.rectangle(LEFT, y, W, tall, 0x000000, 0).setOrigin(0).setInteractive();
  back.on('pointerdown', stop);
  const box = { x: LEFT + 26, y: y + 182 + 2 * taller, w: W - 52, h: 322 };
  const frame = scene.add.graphics();
  frame.fillStyle(0x2b2419, 1).fillRoundedRect(box.x - 2, box.y - 2, box.w + 4, box.h + 4, 8);
  layer.add([shade, back, dialogPanel(scene, LEFT, y, W, tall), plaque(scene, 640, y, title, 'brown', { size: 22, centred: true }), frame]);

  let page = scene.add.container(0, 0);
  layer.add(page);
  const draw = () => {
    page.destroy();
    page = scene.add.container(0, 0);
    layer.add(page);
    const step = (W - 48) / choice.across;
    choice.styles.forEach((s, i) => {
      const button = makeButton(scene, LEFT + 24 + (i % choice.across) * step + 4, y + 32 + Math.floor(i / choice.across) * (60 + taller), step - 8, 54 + taller, choice.names[s], () => {
        choice.set(s);
        again();
      }, { look: s === choice.get() ? 'gold' : 'cream', fontSize: 17 });
      page.add(button);
    });
    page.add(scene.add.text(640, y + 164 + 2 * taller, choice.notes[choice.get()], { ...lettering(17), color: '#6b5d42' }).setOrigin(0.5));
    show(page, box, again);
    page.add(makeButton(scene, LEFT + W - 208, y + tall - 78, 180, 54, 'Close', () => layer.destroy(), { look: 'blue', fontSize: 19 }));
  };
  const again = () => {
    draw();
    choice.changed();
  };
  draw();
  return layer;
}

/** Adds the window to `to`, in the middle of a screen `height` tall. `changed` is called after every choice. */
export const openArmyStyle = (scene: Phaser.Scene, to: Phaser.GameObjects.Container, height: number, changed: () => void) =>
  styleWindow(scene, to, height, 'Army style', { styles: UNIT_STYLES, names: STYLE_NAMES, notes: STYLE_NOTES, across: 7, get: getUnitStyle, set: setUnitStyle, changed }, (page, box, again) => {
    // the units stand on grass, as on the map
    page.add(scene.add.graphics().fillStyle(0x6b8a45, 1).fillRoundedRect(box.x, box.y, box.w, box.h, 7));
    const wide = box.w / COLUMNS;
    (Object.keys(UNIT_STATS) as UnitType[]).forEach((type, i) => {
      const cx = box.x + ((i % COLUMNS) + 0.5) * wide;
      const cy = box.y + 50 + Math.floor(i / COLUMNS) * 107;
      // facing each other, as in battle
      (['confederate', 'union'] as Side[]).forEach((side, k) => {
        const unit = { id: `style-${type}`, side, type, x: 0, y: 0, hp: 100, acted: false } as Unit;
        page.add(makeUnitCounter(scene, unit).setPosition(cx + (k ? 48 : -48), cy).setScale(1.35));
      });
      page.add(scene.add.text(cx, cy + 43, UNIT_STATS[type].label, { ...lettering(17, 'bold'), color: '#fff8e0' }).setOrigin(0.5).setStroke('#1a1a1a', 4));
    });
    page.add(
      makeButton(scene, box.x + 2, box.y + box.h + 14, 300, 54, `Units that move: ${getUnitMotion() ? 'on' : 'off'}`, () => {
        setUnitMotion(!getUnitMotion());
        again();
      }, { fontSize: 17 }),
    );
  });
