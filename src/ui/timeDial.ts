import { GameObjects, Math as PhaserMath, type Scene } from 'phaser';
import { onDial, type Moment } from '../engine/clock';
import { drawMoon } from './moon';

// made by art/pixellab/build_time_dial.py
const URL_ = new URL('../assets/effects/time-dial.png', import.meta.url).href;
const KEY = 'time-dial';
const [W, H] = [88, 48];
/** The middle of the half circle in the picture, and how far out the sun and the moon go. */
const MID = { x: 43.5, y: 41 };
const ORBIT = 21;

export function loadTimeDial(scene: Scene) {
  if (!scene.textures.exists(KEY)) scene.load.spritesheet(KEY, URL_, { frameWidth: W, frameHeight: H });
}

/** The sky's frame: by day, at dawn and dusk, or at night. */
const skyOf = (m: Moment) => (m.moon ? 2 : m.part === 'dawn' || m.part === 'evening' ? 1 : 0);
/** Where something at `turn` (0-1, from the left over the top to the right) is. */
const at = (turn: number, r: number) => new PhaserMath.Vector2(MID.x - Math.cos(Math.PI * turn) * r, MID.y - Math.sin(Math.PI * turn) * r);

/** A half-round clock dial: its hand shows the hour, from VI over XII to VI, and the sun or the moon is where it stands in the sky. */
export class TimeDial extends GameObjects.Container {
  static readonly WIDTH = W;
  private face: GameObjects.Image;
  private art: GameObjects.Graphics;
  private shown = '';

  /** `x` is its middle, `y` its top. */
  constructor(scene: Scene, x: number, y: number) {
    super(scene, x, y);
    const left = -TimeDial.WIDTH / 2;
    this.face = scene.add.image(left, 0, KEY, 0).setOrigin(0);
    this.art = scene.add.graphics().setPosition(left, 0);
    this.add([this.face, this.art]);
  }

  show(m: Moment | null) {
    this.setVisible(!!m);
    if (!m) return;
    const key = `${m.part} ${m.moon} ${m.sky} ${m.hour} ${m.phase}`;
    if (key === this.shown) return;
    this.shown = key;
    this.face.setFrame(skyOf(m));
    const g = this.art.clear();
    const orb = at(m.sky, ORBIT);
    if (m.moon) {
      // in its real phase, and not at all when it had not risen or had set
      if (m.up) drawMoon(g, orb.x, orb.y, 5.5, m.phase ?? 0.5, 0xf2f4fb, 0x2a3a63);
    } else {
      g.fillStyle(0xe8a040, 1).fillCircle(orb.x, orb.y, 6.5);
      g.fillStyle(0xffe27a, 1).fillCircle(orb.x, orb.y, 5);
    }
    if (m.hour === undefined) return;
    const turn = onDial(m.hour, m.moon);
    const [foot, tip] = [at(turn, 10), at(turn, 35)];
    for (const [width, color] of [[4.5, 0x1a100a], [2, 0xfff3cf]]) g.lineStyle(width, color, 1).lineBetween(foot.x, foot.y, tip.x, tip.y);
  }
}
