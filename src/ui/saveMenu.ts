// The main menu's Profile panel: who is playing, and their progress: save it to a file, load it back, or start afresh.

import * as Phaser from 'phaser';
import { getTimeFormat } from './settings';
import { badName, currentProfile, MAX_PROFILES, NAME_MAX, nobodyHasPlayed, profiles, renameProfile } from '../profiles';
import { applySave, deleteProfile, describe, downloadSave, newProfile, pickFile, playAs, readSave, resetGame } from '../saves';
import { randomName } from '../randomName';
import { askName } from './nameBox';
import { GAME_H, GAME_W, INK, lettering } from './theme';
import { enlarge } from './phoneMenu';
import { wanted as onPhone } from './phoneSize';
import { dialogPanel, makeButton, plaque } from './widgets';
import { onAction } from './controls';

const FAINT = '#55607f';

/** Set before the main menu is drawn again, so that it opens this panel as soon as it appears. */
let wanted = false;
const openOnMenu = () => {
  wanted = true;
};
/** Whether a name was given and the browser would not keep it. Then it is not asked for again until the page is opened anew. */
let forgetful = false;

/**
 * Everybody plays as somebody, so that there is always a place to save to: ask for a name if nobody is playing. What was
 * done before goes with it. `onOpen` and `onClose` take the input from the game and give it back.
 */
export async function askWho(scene: Phaser.Scene, onOpen: () => void, onClose: () => void): Promise<void> {
  if (currentProfile() || forgetful) return;
  const list = profiles();
  const fresh = nobodyHasPlayed();
  if (list.length && fresh) return playAs(scene, list[0].id);
  if (list.length >= MAX_PROFILES) return; // no room for one more
  onOpen();
  const name = await askName('Who is playing?', 'Play', NAME_MAX, badName, 'Player 1', `Your battles, campaigns and medals are saved under this name, in this browser.${fresh ? '' : ' What you have done so far goes with it.'} You can change it later, under Profile.`, randomName);
  onClose();
  if (!name) return;
  newProfile(scene, name);
  forgetful = !currentProfile();
}

/** Whether the panel was asked for, and forget the request. */
export function takeRequest(): boolean {
  const w = wanted;
  wanted = false;
  return w;
}

export function openSaveMenu(scene: Phaser.Scene): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0).setDepth(300);
  const w = 760;
  const h = 466;
  const x = (GAME_W - w) / 2;
  const y = (GAME_H - h) / 2 + 10;
  let deaf = () => {};
  const close = () => {
    deaf();
    layer.destroy();
  };
  const shade = scene.add.rectangle(-400, -400, GAME_W + 800, GAME_H + 800, 0x000000, 0.55).setOrigin(0).setInteractive();
  shade.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    close();
  });
  const paper = scene.add.zone(x, y, w, h).setOrigin(0).setInteractive();
  paper.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => ev.stopPropagation());
  const me = currentProfile();
  layer.add([shade, paper, dialogPanel(scene, x, y, w, h), plaque(scene, GAME_W / 2, y, `Profile: ${me?.name ?? 'none'}`, 'brown', { size: 26, centred: true })]);
  const body = scene.add.container(0, 0);
  layer.add(body);
  const text = (ty: number, s: string, size: number, color = INK, style = '') =>
    scene.add.text(GAME_W / 2, ty, s, { ...lettering(size, style), color, align: 'center', lineSpacing: 3 }).setOrigin(0.5, 0).setWordWrapWidth(w - 60);

  /** Draw the menu again for whoever is playing now, with this panel open. */
  const again = () => {
    openOnMenu();
    scene.scene.restart();
  };
  /** Ask for a name with the game's own keys and clicks turned off. */
  const ask = async (title: string, ok: string, id?: string, before = '') => {
    scene.input.enabled = false;
    const name = await askName(title, ok, NAME_MAX, (n) => badName(n, id), before, '', (now) => randomName(now, id));
    // a moment later, or the click on the box's button would count here too
    setTimeout(() => (scene.input.enabled = true), 60);
    return layer.active ? name : null;
  };
  const create = async () => {
    const name = await ask('Name of the new profile', 'Create it');
    if (!name) return;
    newProfile(scene, name);
    again();
  };
  const rename = async () => {
    const name = me && (await ask('New name', 'Rename', me.id, me.name));
    if (!name) return;
    renameProfile(me.id, name);
    again();
  };

  const main = (status = '') => {
    body.removeAll(true);
    const list = profiles();
    body.add(text(y + 34, describe(scene), 16));

    // who can play, on the left
    const left = x + 32;
    const colW = 336;
    const top = y + 72;
    if (!list.length) {
      body.add(
        scene.add
          .text(left, top + 4, `${nobodyHasPlayed() ? '' : 'What you have done so far goes with the first profile you make.\n\n'}Give yourself a name, and somebody else can play here without touching your campaign and medals. Each profile has its own.`, { ...lettering(18), color: INK, lineSpacing: 4 })
          .setWordWrapWidth(colW - 10),
      );
    }
    const who: [string | null, string][] = list.map((p) => [p.id, p.name]);
    if (list.length && (!me || !nobodyHasPlayed())) who.push([null, 'none']);
    const fits = Math.min(57, 278 / who.length);
    who.forEach(([id, name], i) => {
      const on = id === (me?.id ?? null);
      body.add(
        makeButton(scene, left, top + i * fits, colW, Math.min(48, fits - 7), on ? `${name} (playing)` : name, () => {
          if (on) return;
          playAs(scene, id);
          again();
        }, { look: on ? 'gold' : undefined, fontSize: 18 }),
      );
    });

    // what can be done, on the right
    const does: [string, () => void, 'gold'?][] = [
      ...(list.length < MAX_PROFILES ? [['New profile', () => void create(), list.length ? undefined : 'gold'] as [string, () => void, 'gold'?]] : []),
      ['Save to a file', () => main(`Saved as ${downloadSave(scene)}`)],
      ['Load from a file', () => void load()],
      ...(me ? [['Rename', () => void rename()] as [string, () => void]] : []),
    ];
    does.forEach(([label, go, look], i) => body.add(makeButton(scene, x + w - 32 - 320, top + i * 57, 320, 48, label, go, { look, fontSize: 18 })));

    // what can't be undone, away from the rest
    const undoes: [string, () => void][] = [
      [me ? 'Reset this profile' : 'Reset game', () => confirm(me ? `Reset ${me.name}?` : 'Reset the game?', 'This forgets the campaigns, medals, campaign medals and any battle in progress. It cannot be undone unless you have a save file.', 'Reset it', () => { resetGame(scene); })],
      ...(me
        ? [['Delete this profile', () => confirm(`Delete ${me.name}?`, 'The profile goes, and with it its campaigns, medals, campaign medals, replays, options and any battle in progress. Sound, colors and keys stay as they are. It cannot be undone, except for what is in a save file.', 'Delete it', () => { deleteProfile(scene); again(); })] as [string, () => void]]
        : []),
    ];
    undoes.forEach(([label, go], i) => body.add(makeButton(scene, left + i * 222, y + h - 74, 210, 48, label, go, { look: 'red', fontSize: 17 })));

    body.add(text(y + h - 118, status || 'The game saves by itself, in this browser. A file is an extra copy to keep.\nOptions are kept for each player; sound, colors and keys are shared.', 15, status ? INK : FAINT, status ? 'bold' : ''));
    body.add(makeButton(scene, x + w - 32 - 210, y + h - 74, 210, 48, 'Close', close, { fontSize: 18 }));
  };

  const load = async () => {
    const got = await pickFile();
    if (!layer.active) return;
    if (got === null) return;
    const f = got ? readSave(got) : 'That file could not be read.';
    if (typeof f === 'string') return main(f);
    const when = f.saved ? new Date(f.saved).toLocaleString(undefined, { hourCycle: getTimeFormat() === '24' ? 'h23' : 'h12' }) : 'an unknown date';
    confirm('Load this save?', `Saved ${when}:\n${describe(scene, f)}\n\nIt replaces ${me ? `the campaigns, medals and any battle in progress of ${me.name}` : 'your campaigns, medals and any battle in progress'}.${f.battle ? ' Its battle starts straight away.' : ''}`, 'Load it', () => applySave(scene, f));
  };

  const confirm = (title: string, message: string, yes: string, go: () => void) => {
    body.removeAll(true);
    body.add([text(y + 60, title, 22, INK, 'bold'), text(y + 110, message, 17)]);
    body.add(makeButton(scene, x + 40, y + h - 80, 240, 46, yes, go, { look: 'red', fontSize: 18 }));
    body.add(makeButton(scene, x + w - 200, y + h - 80, 160, 46, 'Cancel', () => main(), { fontSize: 18 }));
  };

  main();
  if (onPhone()) enlarge(layer, 1.42, y + h / 2 - 8);
  deaf = onAction(scene, 'back', close);
  return layer;
}
