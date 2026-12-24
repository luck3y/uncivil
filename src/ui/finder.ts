// The magnifying glass of a menu screen, and the box to type in that it opens.

import * as Phaser from 'phaser';
import { makeSearchBox, type SearchBox } from './search';
import { makeButton, picture } from './widgets';

interface FinderOptions {
  /** Where the box goes, in the game's own measure. */
  at: () => { x: number; y: number; w: number; h: number };
  /** Something else has the screen: the box is out of sight until it is gone. */
  hidden: () => boolean;
  /** What the box takes the place of. */
  heading?: () => Phaser.GameObjects.Components.Visible | null;
  /** Something was typed, or the box was put away and `typed` is empty again. */
  changed: () => void;
}

/** Make one each time that the scene is created; it goes away with the scene. */
export class Finder {
  typed = '';
  private box: SearchBox | null = null;

  constructor(private scene: Phaser.Scene, private opts: FinderOptions) {
    const place = () => this.place();
    scene.events.on(Phaser.Scenes.Events.UPDATE, place);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, place);
      this.box?.remove();
      this.box = null;
    });
  }

  get open(): boolean {
    return !!this.box;
  }

  /** Open the box, or put it away, and everything is back in the list. */
  toggle() {
    if (this.opts.hidden()) return;
    if (this.box) this.close();
    else
      this.box = makeSearchBox((typed) => {
        this.typed = typed;
        this.opts.changed();
      }, () => this.toggle());
    this.place();
  }

  close() {
    if (!this.box) return;
    this.box.remove();
    this.box = null;
    this.typed = '';
    this.opts.changed();
  }

  /** The keys are the game's again. */
  leave() {
    this.box?.leave();
  }

  /** Keep the box where it belongs on the canvas, whatever size that is on the page. */
  private place() {
    this.opts.heading?.()?.setVisible(!this.box);
    if (!this.box) return;
    if (this.opts.hidden()) return this.box.place(null);
    const { scene } = this;
    const r = scene.game.canvas.getBoundingClientRect();
    const k = r.width / scene.scale.width;
    const { x, y, w, h } = this.opts.at();
    this.box.place({ x: r.left + (x - scene.cameras.main.scrollX) * k, y: r.top + y * k, w: w * k, h: h * k });
  }

  /** The button that opens it. */
  button(x: number, y: number, w: number, h: number, k = 1) {
    const { scene } = this;
    const glass = picture(scene, 'magnifier', x + w / 2, y + h / 2, k);
    makeButton(scene, x, y, w, h, glass ? '' : '?', () => this.toggle());
    if (glass) scene.children.bringToTop(glass.setDepth(1));
  }
}
