// The tabs that stand on the top edge of a box with more than one page.

import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { INK, lettering } from './theme';
import { onTap } from './touch';
import { makeButton, picture, type Picture } from './widgets';

const KEY = 'tabs';
const URL_ = new URL('../assets/menu/tabs.png', import.meta.url).href;
/** One tab in the picture: the open one, with the closed one under it. */
const TAB = { w: 128, h: 40 };
const LAP = 6; // how far they reach into the box, over its frame
const W = 124;

export function loadTabs(scene: Phaser.Scene) {
  if (!scene.textures.exists(KEY)) scene.load.image(KEY, URL_);
}

export interface Tab {
  label: string;
  picture: Picture;
  /** Draws the page, into a container that is destroyed when another is opened. */
  page: (into: Phaser.GameObjects.Container) => void;
}

/** Tabs side by side from `x`, on the box whose top edge is at `edge`. The first page is open. The open tab is lighter and its name underlined, so that it does not take color to tell. */
export function makeTabs(scene: Phaser.Scene, into: Phaser.GameObjects.Container, x: number, edge: number, tabs: Tab[]): void {
  const row = scene.add.container(0, 0);
  let page: Phaser.GameObjects.Container | null = null;
  into.add(row);
  const art = scene.textures.exists(KEY);
  if (art) {
    const texture = scene.textures.get(KEY);
    if (!texture.has('open')) {
      texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
      texture.add('open', 0, 0, 0, TAB.w, TAB.h);
      texture.add('closed', 0, 0, TAB.h, TAB.w, TAB.h);
    }
  }
  const open = (n: number) => {
    row.removeAll(true);
    page?.destroy();
    into.add((page = scene.add.container(0, 0)));
    tabs.forEach((tab, i) => {
      const left = x + i * W;
      const top = edge - TAB.h + LAP;
      if (!art) {
        row.add(makeButton(scene, left, top, W - 6, TAB.h - LAP, tab.label, () => open(i), { fontSize: 16, look: i === n ? 'gold' : 'cream' }));
        return;
      }
      const image = scene.add.image(left, top, KEY, i === n ? 'open' : 'closed').setOrigin(0).setName(`tab ${tab.label}`);
      const label = scene.add.text(left + 48, top + 22, tab.label, { ...lettering(17, 'bold'), color: INK }).setOrigin(0, 0.5);
      label.setScale(Math.min(1, (W - 62) / label.width));
      row.add([image, label]);
      const pic = picture(scene, tab.picture, left + 28, top + 22, 1);
      if (pic) row.add(pic);
      if (i === n) row.add(scene.add.rectangle(left + 48, top + 33, label.displayWidth, 2, 0x2b2419).setOrigin(0));
      else {
        // a finger that lands a little above or below it still counts
        image.setInteractive({ useHandCursor: true, hitArea: new Phaser.Geom.Rectangle(0, -14, W, TAB.h + 28), hitAreaCallback: (r: Phaser.Geom.Rectangle, px: number, py: number) => r.contains(px, py) });
        image.on('pointerover', () => image.setTint(0xfff0c8).setFrame('open')).on('pointerout', () => image.clearTint().setFrame('closed'));
        onTap(image, () => {
          sfx.play((s, t) => s.beep(t));
          open(i);
        });
      }
    });
    tabs[n].page(page);
  };
  open(0);
}
