import { GameObjects, Math as PhaserMath, type Input, type Scene, type Types } from 'phaser';
import { sfx } from '../audio/sfx';
import { turnAt, turnOver } from '../replay';
import { lettering } from './theme';
import { touching } from './touch';
import { barParts, partAt, type BarParts } from './playBarParts';

const TALL = 40;
/** Its height where it is always in full, for a finger. */
export const TALL_FULL = 48;
const SLIM = 8;
/** The two buttons, a turn back and a turn on, and the room for the words at the other end. */
const BUTTON = 40;
const BUTTON_FULL = 48;

/** Play, Pause and the speed in the bar itself, where the buttons for them would be over the map. */
export interface PlayKeys {
  paused: () => boolean;
  toggle: () => void;
  /** As it is shown, such as 2x. */
  speed: () => string;
  faster: () => void;
}

export interface Played {
  /** The step the replay is at, and how many there are. */
  at: () => number;
  steps: number;
  /** The step each turn begins with. */
  turns: number[];
  /** Go on from this step. */
  seek: (step: number) => void;
}

/**
 * The bar of a replay: how far it has come, with a mark for each turn. Click or drag it to go anywhere in the battle.
 * It is a thin line until the mouse is on it, or always in full (`full`, and wherever fingers are used).
 */
export class PlayBar extends GameObjects.Container {
  private g: GameObjects.Graphics;
  private words: GameObjects.Text;
  private zone: GameObjects.Zone;
  /** At first, so that it stays open under the mouse when the battle is set up anew at another step. */
  private open = true;
  /** Where a drag has come to. */
  private want: number | null = null;
  private drawn = '';
  private tall: number;
  private button: number;
  private parts: BarParts;
  private rate: GameObjects.Text | null = null;

  /** `x` and `bottom`: its lower left corner. */
  constructor(scene: Scene, x: number, bottom: number, private long: number, private played: Played, private full = false, private keys: PlayKeys | null = null) {
    super(scene, x, bottom);
    this.tall = full ? TALL_FULL : TALL;
    this.button = full ? BUTTON_FULL : BUTTON;
    this.parts = barParts(long, this.button, !!keys);
    this.g = scene.add.graphics();
    this.words = scene.add.text(long - 12, -this.tall / 2, '', { ...lettering(15, 'bold'), color: '#fffdf0' }).setOrigin(1, 0.5);
    this.zone = scene.add.zone(0, -this.tall, long, this.tall).setOrigin(0).setInteractive({ useHandCursor: true });
    this.add([this.g, this.words, this.zone]);
    if (keys) this.add((this.rate = scene.add.text(this.parts.speedAt + this.parts.speedW / 2, -this.tall / 2, '', { ...lettering(15, 'bold'), color: '#fffdf0' }).setOrigin(0.5)));
    this.zone.on('pointerdown', (p: Input.Pointer, _x: number, _y: number, ev: Types.Input.EventData) => {
      if (!this.open && !this.near(p)) return; // on the map above the thin line
      ev.stopPropagation();
      const part = partAt(this.parts, this.button, this.along(p));
      if (part === 'track') return void (this.want = this.stepAt(p));
      if (!part) return;
      sfx.play((s, t) => s.beep(t));
      if (part === 'play') this.keys?.toggle();
      else if (part === 'speed') this.keys?.faster();
      else this.turn(part === 'back' ? -1 : 1);
    });
    const move = (p: Input.Pointer) => {
      if (this.want !== null) this.want = this.stepAt(p);
    };
    const drop = () => {
      const to = this.want;
      this.want = null;
      if (to !== null) this.played.seek(to);
    };
    const { input } = scene;
    input.on('pointermove', move).on('pointerup', drop).on('pointerupoutside', drop);
    this.once('destroy', () => input.off('pointermove', move).off('pointerup', drop).off('pointerupoutside', drop));
    this.refresh();
  }

  turn(by: 1 | -1) {
    const { turns, steps, at, seek } = this.played;
    seek(turnOver(turns, steps, at(), by));
  }

  private get track() {
    return this.parts.track;
  }
  private get from() {
    return this.parts.from;
  }

  /** How far along the bar the pointer is. The bar never scrolls with the map, so it goes by the screen. */
  private along = (p: Input.Pointer) => (p.x - this.x) / this.scaleX;

  private stepAt(p: Input.Pointer): number {
    return Math.round(PhaserMath.Clamp((this.along(p) - this.from) / this.track, 0, 1) * this.played.steps);
  }

  /** Whether the pointer is on it, and not on the map behind it. */
  covers = (p: Input.Pointer): boolean => this.visible && this.open && this.near(p);

  private near(p: Input.Pointer): boolean {
    return p.x >= this.x && p.x <= this.x + this.long * this.scaleX && p.y >= this.y - (this.open ? this.tall + 4 : SLIM + 4) * this.scaleY;
  }

  /** The step that a click would go to, with a mouse on the track. */
  private aimed(): number | null {
    const p = this.scene.input.activePointer;
    if (!this.open || this.want !== null || p.wasTouch || p.isDown || !this.near(p)) return null;
    const at = this.along(p);
    return at >= this.from - 8 && at <= this.from + this.track + 8 ? this.stepAt(p) : null;
  }

  /** Each frame. */
  refresh() {
    this.open = this.full || touching() || this.want !== null || this.near(this.scene.input.activePointer);
    const { turns, steps, at } = this.played;
    const step = this.want ?? at();
    const aim = this.aimed();
    const key = `${this.open} ${step} ${aim} ${this.keys?.paused()} ${this.keys?.speed()}`;
    if (key === this.drawn) return;
    this.drawn = key;
    const part = (n: number) => n / Math.max(1, steps);
    const g = this.g.clear();
    this.words.setVisible(this.open).setText(aim === null ? `Turn ${turnAt(turns, step)} of ${turns.length}` : `Go to turn ${turnAt(turns, aim)}`);
    // a hand only where a press does something
    if (this.zone.input) this.zone.input.cursor = this.open ? 'pointer' : 'default';
    if (!this.open) {
      g.fillStyle(0x101c44, 1).fillRect(0, -SLIM, this.long, SLIM);
      g.fillStyle(0x55607f, 1).fillRect(0, -SLIM + 2, this.long, SLIM - 4);
      g.fillStyle(0xffd84a, 1).fillRect(0, -SLIM + 2, this.long * part(step), SLIM - 4);
      return;
    }
    const { tall, button } = this;
    const mid = -tall / 2;
    // solid, so that the map doesn't show between its marks
    g.fillStyle(0x101c44, 1).fillRect(0, -tall, this.long, tall).lineStyle(1.5, 0x6fa0ea, 1).lineBetween(0, -tall, this.long, -tall);
    // a turn back, a turn on: an arrow against a line
    const { lead, speedAt, speedW } = this.parts;
    if (this.keys) {
      // Play or Pause, in gold: the one thing here that is pressed all the time
      g.fillStyle(0xf0a818, 1).fillRoundedRect(5, -tall + 7, lead - 10, tall - 10, 7).fillStyle(0xffd21f, 1).fillRoundedRect(5, -tall + 5, lead - 10, tall - 12, 7);
      g.fillStyle(0x101c44, 1);
      const cx = lead / 2;
      if (this.keys.paused()) g.fillTriangle(cx + 9, mid - 1, cx - 6, mid - 11, cx - 6, mid + 9);
      else g.fillRect(cx - 8, mid - 10, 6, 18).fillRect(cx + 2, mid - 10, 6, 18);
      g.lineStyle(1.5, 0x6fa0ea, 1).strokeRoundedRect(speedAt, -tall + 8, speedW, tall - 16, 6);
      this.rate?.setText(this.keys.speed());
    }
    for (const by of [-1, 1]) {
      const x = lead + (by < 0 ? button / 2 : button * 1.5);
      g.fillStyle(0xfffdf0, 1).fillTriangle(x + by * 6, mid, x - by * 7, mid - 9, x - by * 7, mid + 9);
      g.fillRect(x + by * 8 - 1.5, mid - 9, 3, 18);
    }
    const x = (n: number) => this.from + this.track * part(n);
    g.fillStyle(0x55607f, 1).fillRect(this.from, mid - 4, this.track, 8);
    g.fillStyle(0xffd84a, 1).fillRect(this.from, mid - 4, this.track * part(step), 8);
    for (const t of turns.slice(1)) g.fillStyle(t <= step ? 0x5a3e1c : 0xb4c3ea, 1).fillRect(x(t) - 1, mid - 8, 2, 16);
    if (aim !== null) g.lineStyle(2, 0xfffdf0, 1).strokeCircle(x(aim), mid, 7);
    g.fillStyle(0x101c44, 1).fillCircle(x(step), mid, 10).fillStyle(0xffd21f, 1).fillCircle(x(step), mid, 8);
  }
}
