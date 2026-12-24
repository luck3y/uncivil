import { GameObjects, Math as PhaserMath, type Scene } from 'phaser';
import { onDial, type Moment } from '../engine/clock';
import { INK, lettering } from './theme';
import { onPoint } from './touch';

// made by art/pixellab/build_time_dial.py
const URLS = {
  small: new URL('../assets/effects/time-dial-small.png', import.meta.url).href,
  large: new URL('../assets/effects/time-dial.png', import.meta.url).href,
  parts: new URL('../assets/effects/time-dial-parts.png', import.meta.url).href,
};
const PAPER_FILL = 0xedddbc;
const [W, H] = [88, 48];
/** The middle of the half circle in the small picture and in the large one, and how far out the sun and the moon go. */
const SMALL = { x: 43.5, y: 41, orbit: 21 };
const LARGE = { x: 128, y: 137, orbit: 55 };

export function loadTimeDial(scene: Scene) {
  if (scene.textures.exists('dial-small')) return;
  scene.load.spritesheet('dial-small', URLS.small, { frameWidth: W, frameHeight: H });
  scene.load.spritesheet('dial-large', URLS.large, { frameWidth: 256, frameHeight: 240 });
  scene.load.spritesheet('dial-parts', URLS.parts, { frameWidth: 48, frameHeight: 96 });
}

/** The sky's frame: by day, at dawn and dusk, or at night. */
const skyOf = (m: Moment) => (m.moon ? 2 : m.part === 'dawn' || m.part === 'evening' ? 1 : 0);
/** Where something at `turn` (0-1, from the left over the top to the right) is. */
const at = (c: { x: number; y: number }, turn: number, r: number) => new PhaserMath.Vector2(c.x - Math.cos(Math.PI * turn) * r, c.y - Math.sin(Math.PI * turn) * r);

/** A half-round clock dial: its hand shows the hour, from VI over XII to VI, and the sun or the moon is where it stands in the sky. The part of the day is beside it. */
export class TimeDial extends GameObjects.Container {
  static readonly WIDTH = W + 72;
  private face: GameObjects.Image;
  private art: GameObjects.Graphics;
  private label: GameObjects.Text;
  private shown = '';
  private now: Moment | null = null;

  /** `x` is its middle, `y` its top. */
  constructor(scene: Scene, x: number, y: number) {
    super(scene, x, y);
    const left = -TimeDial.WIDTH / 2;
    this.face = scene.add.image(left, 0, 'dial-small', 0).setOrigin(0);
    this.art = scene.add.graphics().setPosition(left, 0);
    this.label = scene.add.text(left + W + 4, 23, '', { ...lettering(13, 'bold'), color: '#efe3c2', lineSpacing: -1 }).setOrigin(0, 0.5);
    this.add([this.face, this.art, this.label]);
  }

  show(m: Moment | null) {
    this.setVisible(!!m);
    this.now = m;
    if (!m) return;
    const key = `${m.part} ${m.moon} ${m.sky} ${m.hour}`;
    if (key === this.shown) return;
    this.shown = key;
    this.label.setText((m.part[0].toUpperCase() + m.part.slice(1)).replace(' ', '\n'));
    this.face.setFrame(skyOf(m));
    const g = this.art.clear();
    const orb = at(SMALL, m.sky, SMALL.orbit);
    if (m.moon) {
      g.fillStyle(0xf2f4fb, 1).fillCircle(orb.x, orb.y, 5.5);
      g.fillStyle(0x081636, 1).fillCircle(orb.x + 2.5, orb.y - 1.5, 4.5);
    } else {
      g.fillStyle(0xe8a040, 1).fillCircle(orb.x, orb.y, 6.5);
      g.fillStyle(0xffe27a, 1).fillCircle(orb.x, orb.y, 5);
    }
    if (m.hour === undefined) return;
    const turn = onDial(m.hour, m.moon);
    const [foot, tip] = [at(SMALL, turn, 10), at(SMALL, turn, 35)];
    for (const [width, color] of [[4.5, 0x1a100a], [2, 0xfff3cf]]) g.lineStyle(width, color, 1).lineBetween(foot.x, foot.y, tip.x, tip.y);
  }

  /** The dial in full, below the top bar, while the mouse is on this one. */
  enlarge(): this {
    const zone = this.scene.add.zone(this.x - TimeDial.WIDTH / 2, 0, TimeDial.WIDTH, 44).setOrigin(0).setInteractive();
    let big: GameObjects.Container | null = null;
    const hide = () => {
      big?.destroy();
      big = null;
    };
    onPoint(zone, () => {
      hide();
      if (this.now) big = this.large(this.now);
    }, hide);
    zone.once('destroy', hide);
    return this;
  }

  private large(m: Moment): GameObjects.Container {
    const { scene } = this;
    const orb = at(LARGE, m.sky, LARGE.orbit);
    // half of the sun or the moon is below the horizon as it rises and sets
    const up = Math.max(0, Math.min(96, LARGE.y - 1 - (orb.y - 48)));
    const things: GameObjects.GameObject[] = [
      scene.add.image(0, 0, 'dial-large', skyOf(m)).setOrigin(0),
      scene.add.image(orb.x - 24, orb.y - 48, 'dial-parts', m.moon ? 2 : 1).setOrigin(0).setCrop(0, 0, 48, up),
    ];
    if (m.hour !== undefined) things.push(scene.add.image(LARGE.x, LARGE.y, 'dial-parts', 0).setOrigin(0.5, 1).setAngle(180 * onDial(m.hour, m.moon) - 90));
    const says = scene.add.text(128, 252, `${m.part[0].toUpperCase()}${m.part.slice(1)}${m.clock ? `  ·  about ${m.clock}` : ''}`, { ...lettering(16, 'bold'), color: INK }).setOrigin(0.5, 0);
    const board = scene.add.rectangle(-10, 4, 276, 278, PAPER_FILL).setOrigin(0).setStrokeStyle(1.5, 0x2b2419);
    return scene.add.container(this.x - 128, 48, [board, ...things, says]).setDepth(210);
  }
}
