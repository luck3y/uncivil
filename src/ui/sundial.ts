import { GameObjects, Math as PhaserMath, type Scene } from 'phaser';
import type { Moment } from '../engine/clock';
import { lettering } from './theme';

const HALF = 60;
const RISE = 30;
const BASE = 37;

/** A half circle from sunrise to sunset with the sun at its place, or from dusk to dawn with the moon, and the part of the day in the middle. */
export class SunDial extends GameObjects.Container {
  static readonly WIDTH = 2 * HALF + 14;
  private art: GameObjects.Graphics;
  private label: GameObjects.Text;
  private shown = '';

  /** `x` is its middle, `y` its top. */
  constructor(scene: Scene, x: number, y: number) {
    super(scene, x, y);
    this.art = scene.add.graphics();
    this.label = scene.add.text(0, BASE - 1, '', { ...lettering(12), color: '#efe3c2' }).setOrigin(0.5, 1);
    this.add([this.art, this.label]);
  }

  show(m: Moment | null) {
    this.setVisible(!!m);
    if (!m) return;
    const key = `${m.part} ${m.moon} ${m.sky}`;
    if (key === this.shown) return;
    this.shown = key;
    this.label.setText(m.part[0].toUpperCase() + m.part.slice(1));
    const g = this.art.clear();
    const at = (t: number) => ({ x: -HALF * Math.cos(Math.PI * t), y: BASE - RISE * Math.sin(Math.PI * t) });
    const color = m.moon ? 0x7f8fb8 : 0xb8923e;
    g.fillStyle(m.moon ? 0x18203a : 0x4a3a1c, 1).fillPoints(Array.from({ length: 33 }, (_, i) => new PhaserMath.Vector2(at(i / 32))), true);
    g.lineStyle(2, color, 1).strokePoints(Array.from({ length: 33 }, (_, i) => new PhaserMath.Vector2(at(i / 32))));
    g.lineBetween(-HALF - 6, BASE, HALF + 6, BASE);
    const { x, y } = at(m.sky);
    if (m.moon) {
      // a crescent, so that it is told from the sun by its shape too
      g.fillStyle(0x2b2419, 1).fillCircle(x, y, 7);
      g.fillStyle(0xe8ecf6, 1).fillCircle(x, y, 6);
      g.fillStyle(0x2b2419, 1).fillCircle(x + 3, y - 1.5, 5);
      return;
    }
    g.lineStyle(1.5, 0xffd84a, 1);
    for (let i = 0; i < 8; i++) {
      const [c, s] = [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)];
      g.lineBetween(x + c * 5, y + s * 5, x + c * 8, y + s * 8);
    }
    g.fillStyle(0xffd84a, 1).fillCircle(x, y, 5);
  }
}
