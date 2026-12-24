import { GameObjects, Math as PhaserMath, type Scene } from 'phaser';
import { shadowOf, type Moment } from '../engine/clock';
import { lettering } from './theme';

const KEY = 'sundial';
const URL_ = new URL('../assets/effects/sundial.png', import.meta.url).href;
const [W, H] = [72, 44];
/** The face within the picture: its middle, where the fin stands, and how far the hour lines reach. */
const FACE = { x: 36, y: 19, rx: 27, ry: 12 };
const NIGHT = 0x5b6da0;

export function loadSundial(scene: Scene) {
  if (!scene.textures.exists(KEY)) scene.load.spritesheet(KEY, URL_, { frameWidth: W, frameHeight: H });
}

/** A sundial whose shadow goes round with the hours, and the part of the day beside it. At night it lies in the dark, with the moon where it stands in the sky. */
export class SunDial extends GameObjects.Container {
  static readonly WIDTH = W + 72;
  private stone: GameObjects.Image;
  private art: GameObjects.Graphics;
  private fin: GameObjects.Image;
  private label: GameObjects.Text;
  private shown = '';

  /** `x` is its middle, `y` its top. */
  constructor(scene: Scene, x: number, y: number) {
    super(scene, x, y);
    const left = -SunDial.WIDTH / 2;
    this.stone = scene.add.image(left, 0, KEY, 0).setOrigin(0);
    this.art = scene.add.graphics().setPosition(left, 0);
    this.fin = scene.add.image(left, 0, KEY, 1).setOrigin(0);
    this.label = scene.add.text(left + W + 6, H / 2, '', { ...lettering(13, 'bold'), color: '#efe3c2', lineSpacing: -1 }).setOrigin(0, 0.5);
    this.add([this.stone, this.art, this.fin, this.label]);
  }

  show(m: Moment | null) {
    this.setVisible(!!m);
    if (!m) return;
    const key = `${m.part} ${m.moon} ${m.sky}`;
    if (key === this.shown) return;
    this.shown = key;
    this.label.setText((m.part[0].toUpperCase() + m.part.slice(1)).replace(' ', '\n'));
    for (const part of [this.stone, this.fin]) if (m.moon) part.setTint(NIGHT); else part.clearTint();
    const g = this.art.clear();
    if (m.moon) {
      // over the rim from left to right, a crescent
      const [x, y] = [FACE.x - 28 * Math.cos(Math.PI * m.sky), 18 - 9 * Math.sin(Math.PI * m.sky)];
      g.fillStyle(0x141a30, 1).fillCircle(x, y, 8);
      g.fillStyle(0xf2f4fb, 1).fillCircle(x, y, 6.5);
      g.fillStyle(0x141a30, 1).fillCircle(x + 3, y - 1.5, 5.5);
      return;
    }
    const s = shadowOf(m.sky);
    const tip = { x: FACE.x + s.x * FACE.rx, y: FACE.y - s.y * FACE.ry };
    // as wide as the fin where it starts, and narrow at its end
    const long = Math.hypot(tip.x - FACE.x, tip.y - FACE.y) || 1;
    const [ax, ay] = [-(tip.y - FACE.y) / long, (tip.x - FACE.x) / long];
    const at = (p: { x: number; y: number }, by: number) => new PhaserMath.Vector2(p.x + ax * by, p.y + ay * by);
    g.fillStyle(0x24170d, 0.8).fillPoints([at(FACE, 4), at(tip, 1.2), at(tip, -1.2), at(FACE, -4)], true);
  }
}
