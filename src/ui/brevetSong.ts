// Joshua Chamberlain sings "The Brevet Major General" from his page on the People screen: the words, with a cannonball
// bouncing from syllable to syllable, and his chin flapping along. The song itself is in audio/brevet.ts.

import * as Phaser from 'phaser';
import { BREVET_SECONDS, BREVET_TUNE, mouthAt, SONG, songTime, type SungLine } from '../audio/brevet';
import { music } from '../audio/music';
import type { Character } from '../engine/types';
import { cutOutMouth } from './cutoutMouth';
import { CROP, makePortrait } from './portraits';
import { GAME_H, GAME_W, INK, lettering } from './theme';
import { makeButton, panel, plaque } from './widgets';

const W = 1000;
const H = 560;
const X = (GAME_W - W) / 2;
const Y = 80;
/** The song turns the page after this many lines. */
const TURN = 11;
const ROW = 36;
const FAINT = '#55607f';

export function brevetSong(scene: Phaser.Scene, who: Character, onClose: () => void, after = () => music.play('title')): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0).setDepth(60);
  const shade = scene.add.rectangle(-400, -400, GAME_W + 800, GAME_H + 800, 0x000000, 0.4).setOrigin(0).setInteractive();
  const portrait = makePortrait(scene, who, X + 116, Y + 150, 176);
  const mouth = cutOutMouth(scene, portrait, who.face ?? who.id, CROP);
  layer.add([shade, panel(scene, X, Y, W, H), portrait]);
  layer.add(plaque(scene, X + 30, Y, 'The Brevet Major General', 'blue'));
  const small = (y: number, s: string) => scene.add.text(X + 28, y, s, { ...lettering(14), color: FAINT, lineSpacing: 2 }).setWordWrapWidth(182);
  layer.add([
    small(Y + 254, "To Arthur Sullivan's tune of 1879. The words are new, and Chamberlain never sang them, as far as anybody knows."),
    small(Y + 368, 'A brevet: an honorary rank. It came with the title, but as a rule with neither the command nor the pay.'),
  ]);
  let page = -1;
  let rows: { line: SungLine; text: Phaser.GameObjects.Text; at: number[] }[] = [];
  const words = scene.add.container(0, 0);
  const ball = scene.add.graphics().fillStyle(0x1a1a1a, 1).fillCircle(0, 0, 7).fillStyle(0x8a8a8a, 1).fillCircle(-2, -3, 2).setVisible(false);
  layer.add([words, ball]);

  const show = (next: number) => {
    page = next;
    words.removeAll(true);
    rows = [];
    let y = Y + 50 + (page ? 40 : 0);
    let all = false;
    for (const line of page ? SONG.slice(TURN) : SONG.slice(0, TURN)) {
      if (line.all !== all) y += 14; // a little room before and after the men
      all = line.all;
      const x = X + 236 + (all ? 24 : 0);
      const text = scene.add.text(x, y, line.text, { ...lettering(22, all ? 'bold' : ''), color: INK });
      const squeeze = Math.min(1, (X + W - 30 - x) / text.width);
      text.setScale(squeeze, 1);
      // the middle of every syllable
      const ruler = scene.add.text(0, 0, '', lettering(22, all ? 'bold' : '')).setVisible(false);
      let from = 0;
      const at = line.notes.map((n) => {
        while (line.text[from] === ' ') from++;
        const width = (to: number) => ruler.setText(line.text.slice(0, to)).width * squeeze;
        const a = width(from);
        from += n.syllable.length;
        return x + (a + width(from)) / 2;
      });
      ruler.destroy();
      rows.push({ line, text, at });
      words.add(text);
      y += ROW;
    }
  };

  let again: Phaser.GameObjects.GameObject | null = null;
  const sing = () => {
    again?.destroy();
    again = null;
    show(0);
    music.playChosen([BREVET_TUNE]);
  };
  const step = () => {
    const now = music.current;
    if (again) return;
    if (!now || now.id !== BREVET_TUNE.id) {
      mouth?.(0);
      return void ball.setVisible(false);
    }
    const t = (now.done * BREVET_SECONDS) / songTime(1);
    mouth?.(mouthAt(t));
    const turn = SONG[TURN].notes[0].t - 3;
    if (t >= turn !== (page === 1)) show(t >= turn ? 1 : 0);
    let on = false;
    for (const { line, text, at } of rows) {
      const first = line.notes[0].t;
      const last = line.notes[line.notes.length - 1];
      const mine = t >= first - 1 && t < last.t + 1;
      text.setColor(mine ? '#8a1f12' : INK);
      if (!mine) continue;
      on = true;
      const i = Phaser.Math.Clamp(Math.floor(t - first), -1, at.length - 1);
      const k = t - first - i;
      const a = at[Math.max(0, i)];
      const b = at[Math.min(at.length - 1, i + 1)];
      ball.setPosition(a + (b - a) * k, text.y - 2 - 13 * Math.sin(Math.PI * Phaser.Math.Clamp(k, 0, 1)));
    }
    ball.setVisible(on);
    if (now.done * BREVET_SECONDS >= BREVET_SECONDS - 0.5) {
      ball.setVisible(false);
      mouth?.(0);
      after();
      again = makeButton(scene, X + W - 330, Y + H - 66, 150, 48, 'Encore!', sing, { look: 'gold' });
      layer.add(again);
    }
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, step);
  layer.once(Phaser.GameObjects.Events.DESTROY, () => scene.events.off(Phaser.Scenes.Events.UPDATE, step));
  layer.add(makeButton(scene, X + W - 160, Y + H - 66, 130, 48, 'Close', onClose));
  sing();
  return layer;
}
