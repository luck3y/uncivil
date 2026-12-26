import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { shareLeft, wholePercent } from '../engine/rules';
import type { GameState, Side } from '../engine/types';
import { endOf, type Replay } from '../replay';
import { dropReplay, fileName, keepReplay, KEPT, readReplay, replayFile, replays } from '../replays';
import { download, pickFile } from '../saves';
import { drawTerrain } from '../ui/draw';
import { canFilm, Film, shoot } from '../ui/film';
import { askFilm, filmProgress, megabytes } from '../ui/filmBox';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls, MENU_OPTIONS } from '../ui/musicToggle';
import { phoneBar, phoneScreen, PHONE_BOTTOM, PHONE_TOP, type PhoneScreen } from '../ui/phoneMenu';
import { inTime } from '../ui/settings';
import { GAME_H, INK, INK_NUM, lettering, MAP_X, MAP_Y, SIDE_COLORS, TILE } from '../ui/theme';
import { onTap } from '../ui/touch';
import { makeButton, makeScrollbar, panel } from '../ui/widgets';
import { watchReplay } from './resume';
import { onAction, type Heard } from '../ui/controls';
import { Finder } from '../ui/finder';
import { findReplays, foughtUnder, outcome, played, titleOf, whenOf } from '../ui/replayWords';

const LIST = { x: 30, y: 80, w: 380, h: 560 };
const BOX = { x: 424, y: 80, w: 826, h: 560 };
const FAINT = '#55607f';

/** The latest battles, to be watched again: a list of them, and beside it what the one picked was like. */
export class ReplaysScene extends Phaser.Scene {
  private phone: PhoneScreen | null = null;
  /** The replays in the list: all of them, or those that fit what is typed in the search box. */
  private list: Replay[] = [];
  private finder!: Finder;
  private picked = 0;
  private listRow = 0;
  private page: Phaser.GameObjects.GameObject[] = [];
  /** The battle picked, as it stood at the end. */
  private ends = new Map<Replay, GameState | null>();
  /** Delete was pressed once. */
  private sure = false;
  private says = '';

  constructor() {
    super('replays');
  }

  create(data?: { picked?: number; says?: string }) {
    this.page = [];
    this.ends.clear();
    this.sure = false;
    this.says = data?.says ?? '';
    this.list = replays();
    this.picked = Phaser.Math.Clamp(data?.picked ?? 0, 0, Math.max(0, this.list.length - 1));
    if (!data?.picked) this.listRow = 0;
    const phone = (this.phone = phoneScreen(this, () => ({ picked: this.place() })));
    drawBackdrop(this, phone);
    let heading: Phaser.GameObjects.Text | null = phone ? null : drawHeading(this, 'Replays');
    music.play('title');
    const options = addAudioControls(this, MENU_OPTIONS.x, MENU_OPTIONS.y, MENU_OPTIONS.x - 16, 18, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { size: MENU_OPTIONS, button: !phone });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.hush());
    this.finder = new Finder(this, {
      at: () => (phone ? { x: phone.left + 220, y: 13, w: phone.w - 220 - 10 - 232 - 230 - 78 - 3 * 12, h: 58 } : { x: 32, y: 18, w: 320, h: 44 }),
      hidden: () => !this.input.enabled || (!!phone && options()),
      heading: () => heading,
      changed: () => this.refind(),
    });
    const back = () => this.scene.start('title');
    onAction(this, 'back', () => (this.finder.open ? this.finder.close() : back()));
    onAction(this, 'next', () => this.watch());
    const turn = (by: number) => (ev: Heard) => {
      ev.preventDefault(); // or the page scrolls as well
      if (this.list[this.picked + by]) this.go(this.picked + by);
    };
    onAction(this, 'up', turn(-1));
    onAction(this, 'down', turn(1));
    if (phone) {
      heading = phoneBar(this, phone, 'Replays', { label: 'Menu', w: 196, picture: 'back', go: back }, [
        { label: '', w: 78, picture: 'magnifier', go: () => this.finder.toggle() },
        { label: 'Load a file', w: 230, look: 'blue', go: () => void this.loadFile() },
        { label: 'Options', w: 232, picture: 'gear', go: () => options.toggle(0, 0) },
      ]);
    } else {
      this.finder.button(LIST.x + LIST.w - 44, 18, 44, 44);
      makeButton(this, 30, GAME_H - 64, 160, 46, 'Main menu', back);
      makeButton(this, 204, GAME_H - 64, 206, 46, 'Load from a file', () => void this.loadFile(), { look: 'blue' });
    }
    this.draw();
  }

  /** Which of all the replays the one picked is, whatever is typed. */
  private place(): number {
    const r = this.list[this.picked];
    return r ? Math.max(0, replays().findIndex((o) => o.when === r.when && o.seed === r.seed)) : 0;
  }

  /** Something else is typed: what fits, with the same replay picked if it is still there. */
  private refind() {
    const r = this.list[this.picked];
    this.list = findReplays(replays(), this.finder.typed);
    this.picked = r ? Math.max(0, this.list.findIndex((o) => o.when === r.when && o.seed === r.seed)) : 0;
    this.listRow = 0;
    this.sure = false;
    this.says = '';
    this.draw();
  }

  private go(i: number) {
    this.finder.leave();
    this.picked = i;
    this.sure = false;
    this.says = '';
    // after this click has run its course: the page under it is about to go
    this.time.delayedCall(0, () => this.draw());
  }

  private watch() {
    const r = this.list[this.picked];
    if (!r || !this.end(r)) return;
    music.unlock();
    watchReplay(this, r, { scene: 'replays', data: { picked: this.place() }, label: 'Back to the replays' });
  }

  /** Ask what a video of it is to show, make it, and hand it to the player. */
  private async saveVideo() {
    const r = this.list[this.picked];
    if (!r || !this.end(r)) return;
    const { game } = this;
    const say = (says: string) => {
      const here = game.scene.getScene('replays') as ReplaysScene;
      if (!here.scene.isActive()) return void setTimeout(() => say(says), 200); // on its way back from the battle
      here.says = says;
      here.draw();
    };
    this.input.enabled = false;
    const able = await canFilm();
    const options = able && (await askFilm(r, titleOf(r)));
    this.input.enabled = true;
    if (!able) return say('This browser cannot make videos. Try a new version of Chrome or Edge.');
    if (!options) return;
    const film = new Film(options);
    const box = filmProgress();
    const from = { scene: 'replays', data: { picked: this.place() }, label: '' };
    try {
      const video = await shoot(game, film, () => watchReplay(this, r, from, film), () => {
        for (const s of game.scene.getScenes(true)) if (s !== this) s.scene.start(from.scene, from.data);
      }, (n) => box.tell(n), () => box.stopped());
      box.close();
      if (!video) return say('No video was saved.');
      const name = `${fileName(r)}.mp4`;
      download(name, video);
      say(`Saved ${name}, ${megabytes(video.size)}.`);
    } catch (e) {
      console.error(e);
      box.close();
      say('The video could not be made.');
    }
  }

  private async loadFile() {
    const text = await pickFile('.json,.txt,application/json,text/plain');
    if (text === null || !this.scene.isActive()) return;
    const r = await readReplay(text);
    if (!this.scene.isActive()) return;
    if (typeof r === 'string') this.says = r;
    else {
      const kept = keepReplay(r);
      this.finder.close(); // it may not fit what is typed
      this.list = replays();
      const at = this.list.findIndex((o) => o.when === r.when && o.seed === r.seed);
      if (kept && at >= 0) this.picked = at;
      this.says = kept && at >= 0 ? 'Loaded.' : 'The browser has no room for it.';
    }
    this.sure = false;
    this.draw();
  }

  /** The battle as it stood at the end, played through once out of sight. */
  private end(r: Replay): GameState | null {
    if (!this.ends.has(r)) {
      let s: GameState | null = null;
      try {
        s = endOf(r);
      } catch {
        /* it cannot be shown */
      }
      this.ends.set(r, s);
    }
    return this.ends.get(r)!;
  }

  private draw() {
    for (const o of this.page) o.destroy();
    const before = new Set(this.children.list);
    const { phone } = this;
    if (phone) {
      const h = PHONE_BOTTOM - PHONE_TOP;
      this.drawList(phone.left + 10, PHONE_TOP, 470, h, Math.max(5, Math.floor((h - 28) / 100))); // more on a tablet
      this.drawDetail(phone.left + 490, PHONE_TOP, phone.w - 500, h);
    } else {
      this.drawList(LIST.x, LIST.y, LIST.w, LIST.h, 10);
      this.drawDetail(BOX.x, BOX.y, BOX.w, BOX.h);
    }
    this.page = this.children.list.filter((o) => !before.has(o));
  }

  private drawList(x: number, y: number, w: number, h: number, visible: number) {
    panel(this, x, y, w, h);
    const size = this.phone ? 23 : 17;
    if (!this.list.length) {
      this.add.text(x + w / 2, y + h / 2, this.finder.typed && replays().length ? 'No replay fits that.' : 'No replays yet', { ...lettering(size + 2, 'bold'), color: FAINT }).setOrigin(0.5);
      return;
    }
    const room = h - 28;
    const rowH = room / visible;
    const rowW = w - 28 - (this.phone ? 46 : 38);
    const holder = this.add.container(0, 0);
    const show = (top: number) => {
      this.listRow = top;
      holder.removeAll(true);
      this.list.slice(top, top + visible).forEach((r, k) => {
        const i = top + k;
        const by = y + 14 + k * rowH;
        const bh = rowH - (this.phone ? 8 : 4);
        const picked = i === this.picked;
        const box = this.add.rectangle(x + 14, by, rowW, bh).setOrigin(0).setInteractive({ useHandCursor: true });
        const fill = (over: boolean) => box.setFillStyle(picked ? 0xffd84a : over ? 0xfff0a0 : 0xd9e2f7, picked || over ? 1 : 0.55);
        fill(false);
        if (picked) box.setStrokeStyle(2, INK_NUM);
        box.on('pointerover', () => fill(true)).on('pointerout', () => fill(false));
        onTap(box, () => {
          sfx.play((s, t) => s.beep(t));
          this.go(i);
        });
        const line = (at: number, text: string, bold: boolean) => {
          const t = this.add.text(x + 24, by + bh * at, text, { ...lettering(bold ? size : size - 2, bold ? 'bold' : ''), color: bold ? INK : FAINT }).setOrigin(0, 0.5);
          return t.setScale(Math.min(1, (rowW - 20) / t.width));
        };
        holder.add([box, line(0.3, titleOf(r), true), line(0.72, `${outcome(r)}  ·  ${whenOf(r)}`, false)]);
      });
    };
    const last = Math.max(0, this.list.length - visible);
    const start = Phaser.Math.Clamp(this.listRow, this.picked - visible + 1, this.picked);
    show(0);
    makeScrollbar(this, x + w - (this.phone ? 54 : 44), y + 14, room - 4, { total: this.list.length, visible, drag: rowW + 8, onScroll: show }).scrollTo(Phaser.Math.Clamp(start, 0, last));
  }

  private drawDetail(x: number, y: number, w: number, h: number) {
    panel(this, x, y, w, h);
    const phone = !!this.phone;
    const r = this.list[this.picked];
    const by = y + h - (phone ? 82 : 66);
    const bh = phone ? 66 : 48;
    const note = (ty: number) => this.says && this.add.text(x + 24, ty, this.says, { ...lettering(phone ? 22 : 16, 'bold'), color: '#8f2a1c' }).setOrigin(0, 1).setWordWrapWidth(w - 48);
    if (!r) {
      if (this.finder.typed && replays().length) return;
      this.add
        .text(x + w / 2, y + h / 2, `Every battle you finish is kept here, up to the last ${KEPT}, so that you can watch it again move by move.\n\nFight one, or load a replay that somebody gave you.`, { ...lettering(phone ? 26 : 20), color: INK, align: 'center', lineSpacing: 5 })
        .setOrigin(0.5)
        .setWordWrapWidth(w - 120);
      note(y + h - 20);
      return;
    }
    const end = this.end(r);
    const sc = end?.scenario;
    this.add.text(x + 24, y + 16, titleOf(r), { ...lettering(phone ? 30 : 28, 'bold'), color: INK });
    this.add.text(x + w - 24, y + 24, whenOf(r), { ...lettering(phone ? 20 : 16), color: FAINT }).setOrigin(1, 0);
    const top = y + (phone ? 60 : 62);
    let tx = x + 24;
    let tw = w - 48;
    let from = top; // where the words begin
    const bottom = by - (this.says ? 32 : 8);
    const under = foughtUnder(r).join('\n');
    let told = false;
    let second: Phaser.GameObjects.Text | null = null; // the words of the right column
    if (end && sc) {
      // the ground it was fought on, and who was left on it
      const beside = Math.min((w * (phone ? 0.58 : 0.52)) / (sc.width * TILE), (by - top - (phone ? 50 : 60)) / (sc.height * TILE));
      // a tablet is high enough for a larger map, with the words in two columns under it
      const above = Math.min((w - 48) / (sc.width * TILE), (by - top - 280) / (sc.height * TILE));
      const tall = phone && above > beside * 1.2;
      const k = tall ? above : beside;
      if (tall) tx = x + (w - sc.width * TILE * k) / 2;
      drawTerrain(this, end).setScale(k).setPosition(tx - MAP_X * k, top - MAP_Y * k);
      const g = this.add.graphics().lineStyle(2, 0x101c44, 1);
      const mark = (side: Side, cx: number, cy: number) => {
        const s = Math.max(5, TILE * k * 0.32);
        g.fillStyle(SIDE_COLORS[side].main, 1);
        // the Union square and the Confederates round, as on the units
        if (side === 'union') g.fillRect(cx - s, cy - s, 2 * s, 2 * s).strokeRect(cx - s, cy - s, 2 * s, 2 * s);
        else g.fillCircle(cx, cy, s).strokeCircle(cx, cy, s);
      };
      for (const u of end.units) mark(u.side, tx + (u.x + 0.5) * TILE * k, top + (u.y + 0.5) * TILE * k);
      const ky = top + sc.height * TILE * k + (phone ? 20 : 18);
      const key = { ...lettering(phone ? 19 : 16), color: FAINT };
      if (!phone || tall || !this.says) { // a phone has room for one line there
        const a = this.add.text(tx, ky, 'At the end:', key).setOrigin(0, 0.5);
        mark('union', tx + a.width + 18, ky);
        const b = this.add.text(tx + a.width + 32, ky, 'Union', key).setOrigin(0, 0.5);
        mark('confederate', b.x + b.width + 18, ky);
        this.add.text(b.x + b.width + 32, ky, 'Confederate', key).setOrigin(0, 0.5);
      }
      // a phone has the rules under the map if they fit there, which leaves the other words large
      if (tall) [tx, tw, from] = [x + 24, (w - 72) / 2, ky + 24];
      if (phone && (tall || !this.says)) {
        const t = this.add.text(tall ? tx + tw + 24 : tx, tall ? from : ky + 18, under, { ...lettering(20), color: INK, lineSpacing: 1 }).setWordWrapWidth(tall ? tw : sc.width * TILE * k);
        told = (tall ? [20, 19, 18] : [24, 23, 22, 21, 20, 19, 18]).some((size) => t.setFontSize(lettering(size).fontSize).height <= bottom - t.y);
        if (!told) t.destroy();
        else if (tall) second = t;
      }
      if (!tall) {
        tx += sc.width * TILE * k + 24;
        tw = x + w - 24 - tx;
      }
    }
    const words: { t: Phaser.GameObjects.Text; size: number; space: number }[] = [];
    const text = (s: string, size: number, color = INK, style = '', space = 10) => {
      words.push({ t: this.add.text(tx, from, s, { ...lettering(size, style), color, lineSpacing: 2 }).setWordWrapWidth(tw), size, space });
    };
    const [large, plain, small] = phone ? [28, 21, 19] : [28, 20, 18];
    text(outcome(r), large, r.result ? SIDE_COLORS[r.result.winner].css : FAINT, 'bold', 4);
    text(r.result ? `${SIDE_COLORS[r.result.winner].name} victory on turn ${r.turn}. ${inTime(r.result.detail)}` : `It stopped on turn ${r.turn}.`, plain);
    if (end) {
      const left = (s: Side) => `${SIDE_COLORS[s].name}: ${wholePercent(shareLeft(end, s))}% still standing`;
      text(`${left('union')}\n${left('confederate')}`, plain);
    }
    text(`${played(r)}.`, plain);
    if (!told) text(under, small);
    if (sc?.oldMap) text('Fought on an older version of the map.', small, FAINT);
    if (!end) text('This version of the game cannot show it.', small, '#8f2a1c');
    // a little smaller where there is much to say, and larger on a phone or a tablet with room for it
    for (const less of [...(phone ? [-4, -3, -2, -1] : []), 0, 1, 2, 3, 4]) {
      let ty = from;
      for (const { t, size, space } of words) {
        t.setFontSize(lettering(size - less).fontSize).setY(ty);
        ty += t.height + space - Math.max(0, less);
      }
      // both columns in letters of one size
      second?.setFontSize(lettering(plain - less).fontSize);
      if (ty <= bottom && (!second || second.y + second.height <= bottom)) break;
    }
    note(by - 6);

    // a phone is too slow at making videos, and shows the battle in another way
    const buttons = phone ? 3 : 5; // the video has one on a computer, and there the first is as wide as two
    const each = (w - 48 - (phone ? 24 : 36)) / buttons;
    const font = phone ? 22 : 17;
    const at = (n: number) => x + 24 + (phone ? n * (each + 12) : (n + 2) * each + (n + 1) * 12);
    if (!phone) makeButton(this, at(0), by, each, bh, 'Save as video', () => void this.saveVideo(), { fontSize: font }).setEnabled(!!end);
    makeButton(this, x + 24, by, phone ? each : each * 2, bh, 'Watch it', () => this.watch(), { look: 'gold', fontSize: phone ? font : font + 3 }).setEnabled(!!end);
    makeButton(this, at(1), by, each, bh, 'Save to a file', () => {
      const { name, text: body } = replayFile(r);
      download(name, body);
      this.says = 'Saved.';
      this.time.delayedCall(0, () => this.draw());
    }, { fontSize: font });
    makeButton(this, at(2), by, each, bh, this.sure ? 'Really delete?' : 'Delete', () => {
      if (this.sure) {
        dropReplay(r);
        this.list = findReplays(replays(), this.finder.typed);
        this.picked = Math.min(this.picked, Math.max(0, this.list.length - 1));
      }
      this.sure = !this.sure;
      this.says = '';
      this.time.delayedCall(0, () => this.draw());
    }, { fontSize: font });
  }
}
