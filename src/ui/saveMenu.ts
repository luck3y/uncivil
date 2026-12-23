// The main menu's Save / Load panel: download everything as a file, load it back, or start afresh.

import * as Phaser from 'phaser';
import { applySave, describe, downloadSave, pickFile, readSave, resetGame, type SaveFile } from '../saves';
import { GAME_H, GAME_W, INK, lettering } from './theme';
import { enlarge } from './phoneMenu';
import { wanted as onPhone } from './phoneView';
import { dialogPanel, makeButton, plaque } from './widgets';

const FAINT = '#6b5d42';

/** Set by a battle's Save button, so that the main menu opens this panel as soon as it appears. */
let wanted = false;
export const openOnMenu = () => {
  wanted = true;
};
/** Whether the panel was asked for, and forget the request. */
export function takeRequest(): boolean {
  const w = wanted;
  wanted = false;
  return w;
}

export function openSaveMenu(scene: Phaser.Scene): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0).setDepth(300);
  const w = 600;
  const h = 420;
  const x = (GAME_W - w) / 2;
  const y = (GAME_H - h) / 2 + 10;
  const close = () => layer.destroy();
  const shade = scene.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.55).setOrigin(0).setInteractive();
  shade.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    close();
  });
  const paper = scene.add.zone(x, y, w, h).setOrigin(0).setInteractive();
  paper.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => ev.stopPropagation());
  layer.add([shade, paper, dialogPanel(scene, x, y, w, h), plaque(scene, GAME_W / 2, y, 'Save / Load', 'brown', { size: 26, centred: true })]);
  const body = scene.add.container(0, 0);
  layer.add(body);
  const text = (ty: number, s: string, size: number, color = INK, style = '') =>
    scene.add.text(GAME_W / 2, ty, s, { ...lettering(size, style), color, align: 'center', lineSpacing: 3 }).setOrigin(0.5, 0).setWordWrapWidth(w - 60);

  const main = (status = '') => {
    body.removeAll(true);
    body.add([text(y + 40, 'Kept in this browser now', 15, FAINT, 'bold'), text(y + 62, describe(scene), 16)]);
    body.add(
      makeButton(scene, x + 40, y + 108, w - 80, 52, 'Download a save file', () => main(`Saved as ${downloadSave(scene)}`), { look: 'gold', fontSize: 19 }),
    );
    body.add(makeButton(scene, x + 40, y + 172, w - 80, 52, 'Load a save file', () => void load(), { fontSize: 19 }));
    body.add(makeButton(scene, x + 40, y + 236, w - 80, 52, 'Reset game', () => confirm('Reset the game?', 'This forgets your campaign, medals, campaign medals and any battle in progress. It cannot be undone unless you have a save file.', 'Reset everything', () => resetGame(scene)), { look: 'red', fontSize: 19 }));
    body.add(text(y + 302, 'Volumes, music, sounds and options such as Skip dialog stay as they are.', 14, FAINT));
    body.add(text(y + 332, status, 15, INK, 'bold'));
    body.add(makeButton(scene, x + w - 150, y + h - 70, 120, 46, 'Close', close));
  };

  const load = async () => {
    const got = await pickFile();
    if (!layer.active) return;
    if (got === null) return;
    const f = got ? readSave(got) : 'That file could not be read.';
    if (typeof f === 'string') return main(f);
    const when = f.saved ? new Date(f.saved).toLocaleString() : 'an unknown date';
    confirm('Load this save?', `Saved ${when}:\n${describe(scene, f)}\n\nIt replaces your campaign, medals and any battle in progress.${f.battle ? ' Its battle starts straight away.' : ''}`, 'Load it', () => applySave(scene, f as SaveFile));
  };

  const confirm = (title: string, message: string, yes: string, go: () => void) => {
    body.removeAll(true);
    body.add([text(y + 46, title, 22, INK, 'bold'), text(y + 88, message, 16)]);
    body.add(makeButton(scene, x + 40, y + h - 70, 240, 46, yes, go, { look: 'red', fontSize: 18 }));
    body.add(makeButton(scene, x + w - 200, y + h - 70, 160, 46, 'Cancel', () => main(), { fontSize: 18 }));
  };

  main();
  if (onPhone()) enlarge(layer, 1.55, y + h / 2 - 8);
  scene.input.keyboard?.once('keydown-ESC', close);
  return layer;
}
