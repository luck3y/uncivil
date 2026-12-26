// The drop-down of color filters in the options (colorFilter.ts), with how strong the filter is at its foot.
import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { COLOR_FILTERS, getColorFilter, getColorStrength, setColorFilter, setColorStrength } from './colorFilter';
import { GAME_H, INK, lettering } from './theme';
import { makeButton, makeSlider } from './widgets';

const ROW = 38;

/**
 * A button with the filter in use, `w` wide and `h` high with its top left corner at (x, y) of `layer`, which opens the
 * list over everything in `layer`. The list stays open while filters are tried out, until a press of the button or
 * anywhere beside it. `scale` enlarges the list for a phone.
 */
export function addColorChoice(scene: Phaser.Scene, layer: Phaser.GameObjects.Container, x: number, y: number, w: number, h: number, scale = 1) {
  let button: Phaser.GameObjects.Container | null = null;
  let list: Phaser.GameObjects.Container | null = null;
  const name = () => COLOR_FILTERS.find((f) => f.id === getColorFilter())!.name;
  const write = () => {
    const at = button ? layer.getIndex(button) : -1;
    button?.destroy();
    button = makeButton(scene, x, y, w, h, `${name()}  ▾`, () => (list ? close() : open()), { fontSize: Math.round(13 * scale) });
    if (at < 0) layer.add(button);
    else layer.addAt(button, at);
  };
  const close = () => {
    list?.destroy();
    list = null;
  };
  const stop = (o: Phaser.GameObjects.GameObject, act: () => void) =>
    o.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      act();
    });

  const open = () => {
    const lw = w / scale;
    const lh = COLOR_FILTERS.length * ROW + 58;
    const c = scene.add.container(x, Math.min(y + h + 3, GAME_H - lh * scale - 8)).setScale(scale);
    list = c;
    const beside = scene.add.rectangle(-2000, -2000, 4000, 4000, 0, 0).setOrigin(0).setInteractive();
    stop(beside, close);
    const paper = scene.add.graphics();
    paper.fillStyle(0x000000, 0.35).fillRect(4, 4, lw, lh);
    paper.fillStyle(0xfffdf0, 1).fillRect(0, 0, lw, lh).lineStyle(2, 0x101c44, 1).strokeRect(0, 0, lw, lh);
    const inside = scene.add.zone(0, 0, lw, lh).setOrigin(0).setInteractive();
    stop(inside, () => {});
    const mark = scene.add.graphics();
    c.add([beside, paper, inside, mark]);
    const rows = COLOR_FILTERS.map((f, i) => {
      const cy = i * ROW + ROW / 2 + 3;
      const big = scene.add.text(26, f.also ? cy - 7 : cy, f.name, { ...lettering(15, 'bold'), color: INK }).setOrigin(0, 0.5);
      const small = scene.add.text(26, cy + 9, f.also, { ...lettering(12), color: '#55607f' }).setOrigin(0, 0.5);
      small.setScale(Math.min(1, (lw - 32) / Math.max(1, small.width)));
      const zone = scene.add.zone(lw / 2, cy, lw - 4, ROW - 2).setInteractive({ useHandCursor: true });
      stop(zone, () => {
        sfx.play((s, t) => s.beep(t));
        setColorFilter(f.id);
        write();
        draw();
      });
      c.add([big, small, zone]);
      return { f, big, small, cy };
    });
    // how strong it is, for those whose color vision is weak rather than missing
    const sy = COLOR_FILTERS.length * ROW + 14;
    const word = scene.add.text(12, sy, '', { ...lettering(13, 'bold'), color: INK }).setOrigin(0, 0.5);
    const slider = makeSlider(scene, 18, sy + 24, lw - 36, {
      get: getColorStrength,
      set: (v) => {
        setColorStrength(Math.round(v * 20) / 20);
        draw();
      },
      dimmed: () => getColorFilter() === 'off',
      reach: 30,
    });
    c.add([scene.add.rectangle(8, sy - 11, lw - 16, 1, 0x8a97bd).setOrigin(0), word, slider]);
    const draw = () => {
      const now = getColorFilter();
      mark.clear();
      for (const { f, big, small, cy } of rows) {
        const on = f.id === now;
        // the band and the dot: not told by color alone
        if (on) mark.fillStyle(0x2f4e8c, 1).fillRect(3, cy - ROW / 2 + 1, lw - 6, ROW - 2).fillStyle(0xfff8e0, 1).fillRect(11, cy - 4, 8, 8);
        big.setColor(on ? '#fff8e0' : INK);
        small.setColor(on ? '#d9e2f7' : '#55607f');
      }
      word.setText(`Strength: ${Math.round(getColorStrength() * 100)}%`).setAlpha(now === 'off' ? 0.5 : 1);
      slider.refresh();
    };
    draw();
    layer.add(c);
  };
  write();
}
