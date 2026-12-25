// The short animated scenes between the campaigns: a place in pixel art, with the armies going by, the weather, and a
// few words. What is shown is in scenario/openings.ts.

import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { mentionsInLines } from '../scenario/mentions';
import { everyone, type Person } from '../scenario/people';
import { OPENINGS, type Column, type Extra, type Place, type Shot } from '../scenario/openings';
import { hasEffects } from './effects';
import { CARD_MIDDLE, personCard } from './personCard';
import { enlarge, type PhoneScreen } from './phoneMenu';
import { SCENE_H, SCENE_W } from './storyScene';
import { GAME_H, GAME_W, INK, INK_NUM, lettering, SIDE_COLORS } from './theme';
import { onTap } from './touch';
import { makeButton, panel } from './widgets';
import { onAction } from './controls';

const PLACES: Place[] = ['camp', 'road', 'river', 'bluff', 'mountains', 'burning', 'winter', 'trenches', 'harbor', 'valley', 'prairie', 'richmond'];
const PICTURES = import.meta.glob<string>('../assets/scenes/story-*.png', { eager: true, query: '?url', import: 'default' });
const WALKS = import.meta.glob<string>('../assets/scenes/{*-march,*-colors,intro-*}.png', { eager: true, query: '?url', import: 'default' });
/** The pictures are shown this many times as large. */
const K = 3;
const LAND_Y = 184;
/** How far outside the picture the largest of them is out of sight. */
const EDGE = 90;
const DARK = 0x14110d;
/** Chimneys and campfires, for the smoke, by place. */
const CHIMNEYS: Partial<Record<Place, [number, number][]>> = { camp: [[176, 140], [300, 134]], winter: [[41, 110], [97, 98], [267, 107]], richmond: [[120, 114], [277, 97], [297, 94]] };
const GUNS: Partial<Record<Place, [number, number][]>> = { bluff: [[166, 80], [228, 78], [276, 80]], mountains: [[118, 46], [210, 74], [270, 84]], harbor: [[52, 104], [300, 104], [170, 94]] };

/**
 * Those larger than a man, in pixels of the picture: the size of a frame, the row they stand on, how much of the road
 * they take, and how far one round of their steps carries them. On the map everything fits one tile, and enlarging
 * that art looked bad beside the soldiers, so these are drawn for the scenes (art/pixellab/build_intro.py).
 */
const BIG: Partial<Record<string, { w: number; h: number; ground: number; long: number; stride?: number }>> = {
  rider: { w: 64, h: 64, ground: 62, long: 50, stride: 50 },
  wagon: { w: 120, h: 56, ground: 54, long: 112, stride: 36 },
  ambulance: { w: 120, h: 56, ground: 54, long: 116, stride: 36 },
  gunboat: { w: 136, h: 68, ground: 67, long: 132 },
  ironclad: { w: 136, h: 68, ground: 67, long: 124 },
  monitor: { w: 136, h: 68, ground: 67, long: 118 },
};
/** Where the smoke comes out of each boat. */
const FUNNELS: Partial<Record<string, [number, number][]>> = {
  'union-gunboat': [[73, 38]],
  'union-ironclad': [[71, 31], [80, 31]],
  'union-monitor': [[32, 49], [40, 49]],
  'confederate-gunboat': [[78, 14], [91, 14]],
  'confederate-ironclad': [[75, 28]],
};
/** `intro-union-rider` is a rider. */
const kindOf = (key: string) => (key.startsWith('intro-') ? key.slice(key.lastIndexOf('-') + 1) : '');
const nameOf = (path: string) => path.replace(/^.*\/|\.png$/g, '');

/** Ask for the pictures when they are about to be needed. */
export function loadInterlude(scene: Phaser.Scene, shots: Shot[]) {
  const places = new Set(shots.map((s) => s.place));
  for (const place of PLACES) {
    const url = PICTURES[`../assets/scenes/story-${place}.png`];
    if (places.has(place) && url && !scene.textures.exists(`story-${place}`)) scene.load.image(`story-${place}`, url);
  }
  for (const [path, url] of Object.entries(WALKS)) {
    const key = nameOf(path);
    if (!scene.textures.exists(key)) scene.load.spritesheet(key, url, BIG[kindOf(key)] ? { frameWidth: BIG[kindOf(key)]!.w, frameHeight: BIG[kindOf(key)]!.h } : { frameWidth: 32, frameHeight: key.endsWith('colors') ? 48 : 32 });
  }
  return new Promise<void>((done) => {
    if (!scene.load.list.size && !scene.load.isLoading()) return done();
    scene.load.once(Phaser.Loader.Events.COMPLETE, () => done());
    scene.load.start();
  });
}

/** A gun on the road: the gun, its limber, and two pairs of horses with their drivers. */
const GUN = { w: 172, h: 64, ground: 62, horses: [56, 106], long: 160, stride: 50 };

/** The gun of a side on its way, with the riders' steps, or null without them. */
function gunTeam(scene: Phaser.Scene, side: string): string | null {
  const name = `${side}-gun-team`;
  if (scene.textures.exists(name)) return name;
  if (!scene.textures.exists(`intro-${side}-rider`)) return null;
  const riders = scene.textures.get(`intro-${side}-rider`).getSourceImage() as HTMLImageElement;
  const steps = Math.floor(riders.width / 64);
  const texture = scene.textures.createCanvas(name, GUN.w * steps, GUN.h)!;
  const g = texture.context;
  for (let n = 0; n < steps; n++) {
    const dot = (x: number, y: number, color: string, w = 1, h = 1) => {
      g.fillStyle = color;
      g.fillRect(n * GUN.w + Math.round(x), Math.round(y), w, h);
    };
    /** A line two pixels thick, with a dark edge around it. */
    const beam = (x0: number, y0: number, x1: number, y1: number, color: string, thick = 2) => {
      const long = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (const edge of [1, 0])
        for (let i = 0; i <= long; i++) dot(x0 + ((x1 - x0) * i) / long - edge, y0 + ((y1 - y0) * i) / long - edge, edge ? '#120d09' : color, thick + 2 * edge, thick + 2 * edge);
    };
    const wheel = (cx: number, cy: number, turn: number) => {
      const R = 11;
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 6 + turn;
        for (let d = -R; d <= R; d++) dot(cx + Math.cos(a) * d, cy + Math.sin(a) * d, '#6b4a2c');
      }
      for (let y = -R - 1; y <= R + 1; y++)
        for (let x = -R - 1; x <= R + 1; x++) {
          const d = Math.hypot(x, y);
          if (d > R + 1.2 || d < R - 2.6) continue;
          dot(cx + x, cy + y, d > R + 0.2 || d < R - 1.7 ? '#120d09' : '#8a6238');
        }
      dot(cx - 2, cy - 2, '#120d09', 5, 5);
      dot(cx - 1, cy - 1, '#9a8f80', 3, 3);
    };
    const axle = GUN.ground - 12;
    // from one spoke to the next but one in a round of steps
    const turn = (n * Math.PI) / 3 / steps;
    // the traces, from the limber to the horses in front
    beam(52, axle - 1, 138, axle - 9, '#3a2a1c', 1);
    // the trail, hooked to the limber, and the gun pointing back the way it came
    beam(16, axle - 3, 38, axle + 3, '#5d6b4a', 3);
    beam(3, axle - 7, 25, axle - 8, side === 'union' ? '#c9963a' : '#b07c34', 4);
    dot(3, axle - 7, '#f0c468', 21);
    dot(1, axle - 9, '#120d09', 3, 8);
    dot(2, axle - 8, '#c9963a', 1, 6);
    // the ammunition chest on the limber
    beam(38, axle - 1, 54, axle - 1, '#5d6b4a', 2);
    dot(38, axle - 14, '#120d09', 17, 13);
    dot(39, axle - 13, '#6f7f58', 15, 11);
    dot(39, axle - 13, '#8c9c70', 15, 2);
    dot(39, axle - 7, '#4b573a', 15);
    dot(45, axle - 9, '#120d09', 3, 3);
    wheel(17, axle, turn);
    wheel(46, axle, turn + 0.2);
    // the drivers rode; the second pair is not in step with the first
    GUN.horses.forEach((x, k) => g.drawImage(riders, ((n + k * 3) % steps) * 64, 0, 64, 64, n * GUN.w + x, 0, 64, 64));
  }
  texture.refresh();
  for (let n = 0; n < steps; n++) texture.add(n, 0, n * GUN.w, 0, GUN.w, GUN.h);
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return name;
}

/** One of those who go by: a walking figure, or a unit's pose when there is no walk for it. */
interface Walker {
  image: Phaser.GameObjects.Image;
  frames: number;
  faces: 1 | -1;
  boat: boolean;
  /** How much of the road it takes, in pixels of the picture. */
  long: number;
  /** How far a round of its frames carries it. A man's steps are not measured so exactly. */
  stride?: number;
  /** Where its smoke comes out, from the middle of the waterline. */
  funnels: [number, number][];
}

/** What a man on foot takes of the road. */
const MAN = 12;

function makeWalker(scene: Phaser.Scene, who: Exclude<Extra, null>, i: number): Walker | null {
  const side = who.startsWith('union') ? 'union' : 'confederate';
  const kind = who.slice(side.length + 1);
  /** A figure whose row `foot` is on the line. */
  const figure = (key: string, h: number, foot: number) => {
    scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    return { image: scene.add.image(0, 0, key, 0).setOrigin(0.5, (foot + 1) / h).setScale(K), frames: scene.textures.get(key).frameTotal - 1, faces: 1 as const };
  };
  // the soldiers' feet are two rows above the end of their picture, and so are the others'
  // a gun with its crew is for a battle, not for the road
  const gun = kind === 'artillery' && gunTeam(scene, side);
  if (gun) return { ...figure(gun, GUN.h, GUN.ground + 2), boat: false, long: GUN.long, stride: GUN.stride, funnels: [] };
  const own = `intro-${who}`;
  const big = BIG[kind];
  if (big && scene.textures.exists(own)) {
    const funnels = (FUNNELS[who] ?? []).map(([fx, fy]): [number, number] => [fx - big.w / 2, fy - big.h]);
    const boat = funnels.length > 0;
    return { ...figure(own, big.h, boat ? big.ground : big.ground + 2), boat, long: big.long, stride: big.stride, funnels };
  }
  if (kind === 'march' || kind === 'colors') {
    const h = kind === 'colors' ? 48 : 32;
    if (scene.textures.exists(who)) return { ...figure(who, h, h - 1), boat: false, long: MAN, funnels: [] };
  }
  // no walk of their own: they stand in a pose, and hop along
  const type = kind === 'rider' ? 'cavalry' : kind === 'monitor' ? 'ironclad' : kind === 'march' || kind === 'colors' ? 'infantry' : kind;
  const key = `${side}-${type}-poses`;
  if (!scene.textures.exists(key)) return null;
  const texture = scene.textures.get(key);
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  const count = Math.floor(texture.getSourceImage().width / 32);
  for (let n = 0; n < count; n++) if (!texture.has(`p${n}`)) texture.add(`p${n}`, 0, n * 32, 0, 32, 32);
  const image = scene.add.image(0, 0, key, `p${type === 'ambulance' ? 0 : i % count}`).setOrigin(0.5, 1).setScale(K);
  return { image, frames: 0, faces: side === 'union' ? -1 : 1, boat: type === 'ironclad' || type === 'gunboat', long: MAN, funnels: [] };
}

/** Underline the names of those who have a page on the People screen, over the words they stand in. A click opens it. */
function linkNames(scene: Phaser.Scene, words: Phaser.GameObjects.Text, people: Person[], open: (p: Person) => void): Phaser.GameObjects.Container {
  const links = scene.add.container(0, 0);
  const lines = words.getWrappedText();
  const high = words.getTextMetrics().fontSize + words.lineSpacing;
  const wide = (s: string) => words.context.measureText(s).width;
  for (const { id, line, from, to } of mentionsInLines(words.text, lines)) {
    const person = people.find((p) => p.character.id === id);
    if (!person) continue;
    const side = person.character.side;
    const color = side === 'neutral' ? INK : SIDE_COLORS[side].css;
    const x = words.x + wide(lines[line].slice(0, from));
    const y = words.y + line * high;
    const name = scene.add.text(x, y, lines[line].slice(from, to), { fontFamily: words.style.fontFamily, fontSize: words.style.fontSize, color });
    const under = scene.add.rectangle(x, y + name.height - 1, name.width, 2, Phaser.Display.Color.HexStringToColor(color).color).setOrigin(0, 1);
    // a little larger than the name, for a finger
    const zone = scene.add.zone(x - 5, y - 3, name.width + 10, name.height + 6).setOrigin(0).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => under.setScale(1, 2)).on('pointerout', () => under.setScale(1));
    onTap(zone, () => open(person));
    links.add([name, under, zone]);
  }
  return links;
}

/** Play the opening of a campaign, after the scene `before` it if there is one. Resolves when the player has seen it, or skipped it. */
export async function playOpening(scene: Phaser.Scene, plan: string, phone: PhoneScreen | null, last = 'To the war', before?: Shot): Promise<void> {
  const shots = [...(before ? [before] : []), ...(OPENINGS[plan] ?? [])];
  if (!shots.length) return;
  await loadInterlude(scene, shots);
  if (!scene.scene.isActive()) return;
  return new Promise((done) => {
    const w = SCENE_W * K;
    const h = SCENE_H * K;
    const x = (GAME_W - w) / 2;
    const y = 16;
    const layer = scene.add.container(0, 0).setDepth(6000);
    let update: (t: number, dt: number) => void = () => {};
    let time = 0;
    // somebody's page from the People screen, over the scene, which waits for it
    let card: Phaser.GameObjects.Container | null = null;
    const closeCard = () => {
      card?.destroy();
      card = null;
    };
    const people = everyone();
    const openCard = (p: Person) => {
      if (card) return;
      sfx.play((s, t) => s.beep(t));
      // nobody named in these scenes sings
      card = personCard(scene, p, { close: closeCard, sing: () => {} }).setDepth(6500);
      if (phone) enlarge(card, 1.25, CARD_MIDDLE);
    };
    const tick = (_: number, dt: number) => card || update((time += dt / 1000), dt / 1000);
    let shot = -1;
    let stage: Phaser.GameObjects.Container | null = null;

    layer.add(scene.add.rectangle(-400, 0, GAME_W + 800, GAME_H, DARK).setOrigin(0).setInteractive());
    const pictures = scene.add.container(0, 0);
    // whoever is outside the picture is behind these
    const frame = scene.add.graphics();
    frame.fillStyle(DARK, 1).fillRect(-400, 0, 400 + x, GAME_H).fillRect(x + w, 0, 400 + x, GAME_H).fillRect(-400, 0, GAME_W + 800, y).fillRect(-400, y + h, GAME_W + 800, GAME_H);
    frame.lineStyle(4, INK_NUM, 1).strokeRect(x - 2, y - 2, w + 4, h + 4);
    const below = y + h + 10;
    // a phone has room on both sides for larger words and buttons
    const [left, right] = phone ? [phone.left + 14, phone.right - 14] : [x - 4, x + w + 4];
    const bw = phone ? 270 : 226;
    const sizes = phone ? [33, 31, 29, 27] : [21, 20, 19, 18, 17];
    const words = scene.add.text(left + 26, below + (phone ? 10 : 14), '', { ...lettering(sizes[0]), color: INK, lineSpacing: phone ? -2 : 1 }).setWordWrapWidth(right - left - bw - (phone ? 220 : 78));
    const buttons = scene.add.container(0, 0);
    let links: Phaser.GameObjects.Container | null = null;
    layer.add([pictures, frame, panel(scene, left, below, right - left, 112), words, buttons]);

    const finish = () => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
      for (const stop of deaf) stop();
      closeCard();
      layer.destroy();
      done();
    };
    const next = () => {
      if (++shot >= shots.length) return finish();
      stage?.destroy();
      time = 0;
      const made = makeStage(scene, shots[shot], x, y);
      stage = made.stage;
      update = made.update;
      update(0, 0);
      pictures.add(stage);
      words.setText(shots[shot].text).setAlpha(0);
      for (const size of sizes) if (words.setFontSize(size).height <= 90) break;
      links?.destroy();
      layer.add((links = linkNames(scene, words, people, openCard).setAlpha(0)));
      scene.tweens.add({ targets: [words, links], alpha: 1, duration: 500 });
      buttons.removeAll(true);
      const end = shot === shots.length - 1;
      if (phone) {
        buttons.add(makeButton(scene, right - bw - 16, below + 16, bw, 80, end ? last : 'Next', next, { look: 'gold', fontSize: 25 }));
        if (!end) buttons.add(makeButton(scene, right - bw - 146, below + 16, 120, 80, 'Skip', finish, { fontSize: 22 }));
      } else {
        buttons.add(makeButton(scene, right - bw - 24, below + (end ? 32 : 12), bw, 48, end ? last : 'Next', next, { look: 'gold', fontSize: 19 }));
        if (!end) buttons.add(makeButton(scene, right - bw - 24, below + 66, bw, 36, 'Skip', finish, { fontSize: 16 }));
      }
    };
    scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    layer.once(Phaser.GameObjects.Events.DESTROY, () => scene.events.off(Phaser.Scenes.Events.UPDATE, tick));
    const deaf = [onAction(scene, 'next', () => (card ? closeCard() : next())), onAction(scene, 'back', () => (card ? closeCard() : finish()))];
    next();
  });
}

/** Everything in one scene, and what moves it: `update` takes the seconds since it began. */
function makeStage(scene: Phaser.Scene, shot: Shot, x: number, y: number): { stage: Phaser.GameObjects.Container; update: (t: number, dt: number) => void } {
  const stage = scene.add.container(0, 0);
  const key = `story-${shot.place}`;
  const px = (v: number) => Math.round(v) * K; // whole pixels of the picture
  if (scene.textures.exists(key)) {
    scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    stage.add(scene.add.image(x, y, key).setOrigin(0).setScale(K));
  } else stage.add(scene.add.rectangle(x, y, SCENE_W * K, SCENE_H * K, 0x4a5a48).setOrigin(0));
  const fx = new Set(shot.with ?? []);
  const night = fx.has('night');
  const parts: ((t: number, dt: number) => void)[] = [];

  // far off: smoke from the chimneys, and guns
  const smoke = scene.add.graphics();
  stage.add(smoke);
  const puffs: { x: number; y: number; age: number; dark: boolean }[] = [];
  const stacks: (() => [number, number])[] = fx.has('chimneys') ? (CHIMNEYS[shot.place] ?? []).map((p) => () => p) : [];
  let puffAt = 0;

  if (fx.has('guns') && hasEffects(scene)) {
    const spots = GUNS[shot.place] ?? [];
    const flash = scene.add.image(0, 0, 'effects', 4).setVisible(false).setScale(1.5);
    stage.add(flash);
    let fired = -1;
    parts.push((t) => {
      const n = Math.floor(t / 1.7);
      const since = t % 1.7;
      const at = spots[(n * 5 + 1) % Math.max(1, spots.length)];
      flash.setVisible(!!at && since > 0.4 && since < 1);
      if (!at || since <= 0.4) return;
      flash.setPosition(x + px(at[0]), y + px(at[1])).setFlipX(shot.place === 'bluff').setFrame(4 + Math.min(3, Math.floor((since - 0.4) / 0.15)));
      if (fired !== n) {
        fired = n;
        sfx.play((s, at) => s.thunder(at));
      }
    });
  }

  const columns = [...shot.columns].sort((a, b) => (a.y ?? LAND_Y) - (b.y ?? LAND_Y));
  for (const c of columns) addColumn(scene, stage, c, x, y, parts, stacks);

  parts.push((t, dt) => {
    if (stacks.length && t > puffAt) {
      puffAt = t + 0.2;
      for (const from of stacks) {
        const [sx, sy] = from();
        if (sx > -10 && sx < SCENE_W + 10) puffs.push({ x: sx, y: sy, age: 0, dark: shot.place === 'river' || shot.place === 'bluff' || shot.place === 'harbor' });
      }
    }
    smoke.clear();
    for (const p of puffs) {
      p.age += dt;
      const size = 2 + Math.floor(p.age * 2);
      smoke.fillStyle(p.dark ? 0x4a4744 : 0xd8d4c8, Math.max(0, 0.85 - p.age * 0.26));
      smoke.fillRect(x + px(p.x + p.age * 4 - size / 2), y + px(p.y - p.age * 9 - size / 2), size * K, size * K);
    }
    while (puffs[0]?.age > 3.2) puffs.shift();
  });

  if (night) stage.add(scene.add.rectangle(x, y, SCENE_W * K, SCENE_H * K, 0x0a1230, shot.place === 'burning' || shot.place === 'harbor' ? 0.12 : 0.42).setOrigin(0));
  if (fx.has('rain') && !night) stage.add(scene.add.rectangle(x, y, SCENE_W * K, SCENE_H * K, 0x2a3442, 0.3).setOrigin(0));

  if (fx.has('fire')) {
    const glow = scene.add.rectangle(x, y, SCENE_W * K, SCENE_H * K, 0xff7a1c, 0.1).setOrigin(0);
    const sparks = scene.add.graphics();
    stage.add([glow, sparks]);
    parts.push((t) => {
      glow.setAlpha(0.5 + 0.3 * Math.sin(t * 7) + 0.2 * Math.sin(t * 11.3));
      sparks.clear();
      for (let i = 0; i < 40; i++) {
        const life = (t * (0.12 + (i % 5) * 0.03) + i * 0.137) % 1;
        sparks.fillStyle(i % 3 ? 0xffa53a : 0xffe08a, 1 - life);
        sparks.fillRect(x + px(((i * 61) % SCENE_W) + Math.sin(t * 2 + i) * 5), y + px(136 - life * 120), K, K);
      }
    });
  }
  if (fx.has('snow') || fx.has('rain')) {
    const snow = fx.has('snow');
    const fall = scene.add.graphics();
    stage.add(fall);
    parts.push((t) => {
      fall.clear().fillStyle(snow ? 0xffffff : 0xb8c8dc, snow ? 0.9 : 0.45);
      for (let i = 0; i < (snow ? 110 : 150); i++) {
        const speed = snow ? 14 + (i % 4) * 6 : 210 + (i % 3) * 40;
        const fy = (i * 47.3 + t * speed) % SCENE_H;
        const fx0 = i * 83.7 + (snow ? Math.sin(t + i) * 5 : -t * 40);
        fall.fillRect(x + px((((fx0 % SCENE_W) + SCENE_W) % SCENE_W)), y + px(fy), K, snow ? K : K * 4);
      }
    });
  }
  return { stage, update: (t, dt) => parts.forEach((p) => p(t, dt)) };
}

function addColumn(scene: Phaser.Scene, stage: Phaser.GameObjects.Container, c: Column, x: number, y: number, parts: ((t: number, dt: number) => void)[], stacks: (() => [number, number])[]) {
  const gap = c.gap ?? 20;
  const speed = c.speed ?? 22;
  // a second line behind the first is not in step with it
  const lag = c.y && c.way ? 47 : 0;
  const shadow = scene.add.graphics();
  stage.add(shadow);
  const walkers = c.who.flatMap((who, i) => {
    const w = who && makeWalker(scene, who, i);
    if (!w) return [];
    stage.add(w.image);
    for (const [fx, fy] of w.funnels) stacks.push(() => [(w.image.x - x) / K + (w.image.flipX ? -fx : fx), (w.image.y - y) / K + fy]);
    return [{ ...w, i }];
  });
  // where each is in the column: one after another, with the large ones given the room they take
  const longs = c.who.map((_, i) => walkers.find((w) => w.i === i)?.long ?? MAN);
  const back = [0];
  for (let i = 1; i <= longs.length; i++) back.push(back[i - 1] + Math.max(gap, 8 + Math.round((longs[i - 1] + (longs[i] ?? longs[0])) / 2)));
  // the column comes round again when all of it has gone by
  const round = Math.max(SCENE_W + 2 * EDGE, back[longs.length]);
  parts.push((t) => {
    shadow.clear().fillStyle(0x000000, 0.28);
    for (const { image, frames, faces, boat, long, stride, i } of walkers) {
      // some are already in the picture when it opens
      const along = c.way ? ((t * speed + SCENE_W * 0.8 + EDGE - 42 - lag - back[i]) % round + round) % round - EDGE : (c.x ?? 40) + back[i];
      const at = c.way < 0 ? SCENE_W - along : along;
      const step = stride ? (t * speed * frames) / stride + i * 3 : t * 7 + i * 0.5;
      const hop = boat ? Math.round(Math.sin(t * 1.6 + i)) : c.way && frames < 2 && Math.floor(step) % 2 ? 1 : 0;
      const line = c.y ?? LAND_Y;
      image.setPosition(x + Math.round(at) * K, y + (line - hop) * K).setFlipX(c.way !== 0 && c.way !== faces);
      if (frames > 1) image.setFrame(c.way ? Math.floor(step) % frames : 0);
      if (!boat) shadow.fillRect(image.x - Math.round(Math.max(18, long * 0.9) / 2) * K, y + (line - 3) * K, Math.round(Math.max(18, long * 0.9)) * K, 2 * K);
    }
  });
}
