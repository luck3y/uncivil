import { GameObjects, Math as PhaserMath, type Input, type Scene, type Types } from 'phaser';
import { sfx } from '../audio/sfx';
import { turnAt, turnOver } from '../replay';
import { lettering } from './theme';
import { touching } from './touch';

const TALL = 40;
const SLIM = 8;
/** The two buttons, a turn back and a turn on, and the room for the words at the other end. */
const BUTTON = 40;
const WORDS = 150;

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

  /** `x` and `bottom`: its lower left corner. */
  constructor(scene: Scene, x: number, bottom: number, private long: number, private played: Played, private full = false) {
    super(scene, x, bottom);
    this.g = scene.add.graphics();
    this.words = scene.add.text(long - 12, -TALL / 2, '', { ...lettering(15, 'bold'), color: '#efe3c2' }).setOrigin(1, 0.5);
    this.zone = scene.add.zone(0, -TALL, long, TALL).setOrigin(0).setInteractive({ useHandCursor: true });
    this.add([this.g, this.words, this.zone]);
    this.zone.on('pointerdown', (p: Input.Pointer, _x: number, _y: number, ev: Types.Input.EventData) => {
      if (!this.open && !this.near(p)) return; // on the map above the thin line
      ev.stopPropagation();
      const at = this.along(p);
      if (at < 2 * BUTTON) {
        sfx.play((s, t) => s.beep(t));
        return this.turn(at < BUTTON ? -1 : 1);
      }
      this.want = this.stepAt(p);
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

  private from = 2 * BUTTON + 14;
  private get track() {
    return this.long - WORDS - this.from;
  }

  /** How far along the bar the pointer is. The bar never scrolls with the map, so it goes by the screen. */
  private along = (p: Input.Pointer) => (p.x - this.x) / this.scaleX;

  private stepAt(p: Input.Pointer): number {
    return Math.round(PhaserMath.Clamp((this.along(p) - this.from) / this.track, 0, 1) * this.played.steps);
  }

  private near(p: Input.Pointer): boolean {
    return p.x >= this.x && p.x <= this.x + this.long && p.y >= this.y - (this.open ? TALL + 4 : SLIM + 4);
  }

  /** Each frame. */
  refresh() {
    this.open = this.full || touching() || this.want !== null || this.near(this.scene.input.activePointer);
    const { turns, steps, at } = this.played;
    const step = this.want ?? at();
    const key = `${this.open} ${step}`;
    if (key === this.drawn) return;
    this.drawn = key;
    const part = (n: number) => n / Math.max(1, steps);
    const g = this.g.clear();
    this.words.setVisible(this.open).setText(`Turn ${turnAt(turns, step)} of ${turns.length}`);
    // a hand only where a press does something
    if (this.zone.input) this.zone.input.cursor = this.open ? 'pointer' : 'default';
    if (!this.open) {
      g.fillStyle(0x2b2419, 1).fillRect(0, -SLIM, this.long, SLIM);
      g.fillStyle(0x6b5d42, 1).fillRect(0, -SLIM + 2, this.long, SLIM - 4);
      g.fillStyle(0xffd84a, 1).fillRect(0, -SLIM + 2, this.long * part(step), SLIM - 4);
      return;
    }
    const mid = -TALL / 2;
    g.fillStyle(0x2b2419, 0.95).fillRect(0, -TALL, this.long, TALL).lineStyle(1.5, 0x8b7d5a, 1).lineBetween(0, -TALL, this.long, -TALL);
    // a turn back, a turn on: an arrow against a line
    for (const by of [-1, 1]) {
      const x = by < 0 ? BUTTON / 2 : BUTTON * 1.5;
      g.fillStyle(0xefe3c2, 1).fillTriangle(x + by * 6, mid, x - by * 7, mid - 9, x - by * 7, mid + 9);
      g.fillRect(x + by * 8 - 1.5, mid - 9, 3, 18);
    }
    const x = (n: number) => this.from + this.track * part(n);
    g.fillStyle(0x6b5d42, 1).fillRect(this.from, mid - 4, this.track, 8);
    g.fillStyle(0xffd84a, 1).fillRect(this.from, mid - 4, this.track * part(step), 8);
    for (const t of turns.slice(1)) g.fillStyle(t <= step ? 0x5a3e1c : 0xcdbf98, 1).fillRect(x(t) - 1, mid - 8, 2, 16);
    g.fillStyle(0x1a100a, 1).fillCircle(x(step), mid, 10).fillStyle(0xfff3cf, 1).fillCircle(x(step), mid, 8);
  }
}
