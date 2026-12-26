// The page of somebody on the People screen: their portrait, who they were, their battles, and something they said. The
// People screen opens it over its portraits, and a battle over the field.

import * as Phaser from 'phaser';
import { BONUS_EFFECT, bonusOfCharacter } from '../engine/bonus';
import { commandsOf } from '../scenario/commands';
import { leadsInBattle } from '../scenario/forces';
import { withChoices } from '../scenario/formationNames';
import { BATTLES } from '../scenario';
import type { Person } from '../scenario/people';
import type { Page } from '../scenario/placeNames';
import type { Story } from '../scenario/stories';
import { CRAB_BIOS, CRAB_FACE, CRAB_HEARTS, CRAB_SAYINGS, CRAB_SPEAKER } from './crab';
import { openPage } from './newspaper';
import { isDrawn, makePortrait } from './portraits';
import { GAME_H, GAME_W, INK, lettering, SIDE_COLORS } from './theme';
import { clipped, endOf } from './clipped';
import { linkFormations, linkWords } from './links';
import { canShowUnits, showUnits } from './showUnits';
import { makeButton, panel } from './widgets';

const FAINT = '#55607f';
/** The middle of the card, from the top of the screen. */
export const CARD_MIDDLE = 360;
/** The crab's story of its life that was told last. */
let lastBio = -1;

export interface CardActions {
  close: () => void;
  /** A click on the name of a formation. */
  open: (who: Page) => void;
  /** Chamberlain's own button. */
  sing: () => void;
  /** To the next person or the one before, where there is a list of them. */
  turn?: (by: number) => void;
}

/** Which battle a line about somebody begins with: "Gettysburg: Commanding the II Corps". */
const battleOf = (s: string) => BATTLES.find((b) => s.startsWith(`${b.title}: `)) ?? null;

/** The crab, for as long as anybody has seen it. */
export function crabPerson(): Person {
  return {
    character: { id: CRAB_SPEAKER, name: 'The Giant Enemy Crab', title: 'Hostile to all', side: 'neutral', face: CRAB_FACE },
    tab: 'people',
    years: 'Risen from the deep',
    wikipedia: null,
    about: [
      'Called up by Get crabby, under Advanced in Options. It sides with no one, because only melted butter is on its side.',
      '1,000 health, 4x4 tiles. It pinches, smashes the ground, fires a missile from its mouth, breathes fire and shoots lasers from its eyes.',
      'While it lives the armies stop fighting each other and must fight it.',
    ],
    story: { quote: 'Somewhere out there is a field with your name on it. And my claw on it.', note: 'Not in any history book. The history books were badly researched.' },
  };
}

/** Marks a portrait that has not been generated yet. */
export function drawnTag(scene: Phaser.Scene, x: number, y: number) {
  const text = scene.add.text(0, 0, 'Drawn', { ...lettering(12, 'bold'), color: '#fff8e0' }).setOrigin(0.5);
  return scene.add.container(x, y, [scene.add.rectangle(0, 0, 56, 18, 0x7a2f22).setStrokeStyle(1, 0x101c44), text]);
}

/** Something they said, or a story about them, in the space between their picture and the buttons. */
function addStory(scene: Phaser.Scene, story: Story, x: number, y: number, w: number, bottom: number): Phaser.GameObjects.GameObject[] {
  const texts = [story.quote ? `“${story.quote}”` : '', story.note].map((s, i) =>
    scene.add.text(x, y + 14, s, { ...lettering(19), color: i === 0 ? INK : FAINT, lineSpacing: 2 }).setWordWrapWidth(w),
  );
  const [quote, note] = texts;
  for (const size of [23, 22, 21, 20, 19, 18]) {
    texts.forEach((t) => t.setFontSize(size));
    if (story.quote) note.setY(quote.y + quote.height + 8);
    if (note.y + note.height <= bottom) break;
  }
  if (!story.quote) note.setColor(INK);
  return [scene.add.rectangle(x, y, w, 2, 0x8a97bd).setOrigin(0), ...texts];
}

export function personCard(scene: Phaser.Scene, p: Person, on: CardActions): Phaser.GameObjects.Container {
  const ch = p.character;
  const layer = scene.add.container(0, 0).setDepth(50).setName(ch.id);
  const w = 820;
  const h = 560;
  const x = (GAME_W - w) / 2;
  const y = CARD_MIDDLE - h / 2;
  const shade = scene.add.rectangle(-400, -400, GAME_W + 800, GAME_H + 800, 0x000000, 0.55).setOrigin(0).setInteractive();
  shade.on('pointerdown', on.close);
  const paper = scene.add.zone(x, y, w, h).setOrigin(0).setInteractive();
  layer.add([shade, paper, panel(scene, x, y, w, h), makePortrait(scene, ch, x + 134, y + 164, 264)]);
  if (isDrawn(ch)) layer.add(drawnTag(scene, x + 134, y + 274));

  const tx = x + 268;
  const tw = w - 268 - 30;
  const side = ch.side === 'neutral' ? null : SIDE_COLORS[ch.side];
  const crab = ch.id === CRAB_SPEAKER;
  const commander = p.tab === 'union' || p.tab === 'confederate';
  const text = (ty: number, s: string, size: number, color: string, style = '') =>
    scene.add.text(tx, ty, s, { ...lettering(size, style), color, lineSpacing: 2 }).setWordWrapWidth(tw);
  const name = text(y + 26, ch.name, 30, side?.css ?? INK, 'bold');
  name.setScale(Math.min(1, tw / name.width));
  layer.add([
    name,
    text(y + 68, [side?.name ?? (crab ? "No one's side" : 'Either side'), p.years].filter(Boolean).join('  ·  '), 17, FAINT, 'italic'),
    text(y + 104, crab ? 'In any battle you like' : p.waiting ? (leadsInBattle(ch.id) || commandsOf(ch.id).length ? 'In the war' : 'Waiting for a battle') : !commander ? (p.tab === 'politicians' ? 'In the war years' : 'In the war') : p.about.length > 1 ? `In ${p.about.length} battles` : 'In one battle', 17, INK, 'bold'),
  ]);
  if (commander && canShowUnits(scene) && commandsOf(ch.id).length) {
    const its = scene.add.text(x + w - 30, y + 104, 'Units they led', { ...lettering(17, 'bold'), color: INK }).setOrigin(1, 0);
    layer.add(its);
    linkWords(scene, layer, its, 0, its.text.length, 'units they led', () => showUnits(scene, { led: ch.id, name: ch.name }));
  }
  // the crab tells a different life story each time its page is opened
  let about = p.about;
  let story = p.story;
  if (crab) {
    let pick = Phaser.Math.Between(0, CRAB_BIOS.length - 1);
    if (pick === lastBio) pick = (pick + 1) % CRAB_BIOS.length;
    lastBio = pick;
    about = [p.about[0], ...CRAB_BIOS[pick], Phaser.Utils.Array.GetRandom(CRAB_HEARTS), ...p.about.slice(1)];
    // and something it once said, where the rest of the People screen has a quote
    if (story) story = { ...story, quote: Phaser.Utils.Array.GetRandom(CRAB_SAYINGS) };
  }
  const by = y + h - 72;
  const top = y + 132;
  const bottom = by - 12;
  // everything below the headings scrolls, if it runs past the buttons
  const speaks = { side: ch.side === 'neutral' ? undefined : ch.side, led: commandsOf(ch.id) };
  let listed = top; // where the list ends, over the story
  const lay = (narrow: number, size = 16) => {
    const items: Phaser.GameObjects.GameObject[] = [];
    const wrap = (t: Phaser.GameObjects.Text) => (items.push(t.setWordWrapWidth(tw - narrow)), t);
    let ty = top;
    const bonus = commander ? bonusOfCharacter(ch) : undefined;
    if (bonus) ty += wrap(text(ty, `★ Battle bonus: ${bonus.name}, ${BONUS_EFFECT[bonus.kind]}${bonus.kind === 'guns' ? '' : ' for the units they lead'}, while on the field${bonus.firm ? '. Stands firm: with the rule One reprisal a turn, they still fire back at every attacker' : ''}`, size, '#8a5a00', 'bold')).height + 8;
    for (const s of about) ty += wrap(text(ty, crab ? s : withChoices(s, battleOf(s), speaks), size, INK)).height + 6;
    listed = ty;
    if (story) items.push(...addStory(scene, story, x + 34, Math.max(y + 312, ty), w - 68 - narrow, bottom));
    return items;
  };
  // the list of battles as large as it can be beside the picture
  let body: Phaser.GameObjects.GameObject[] = [];
  for (const size of [20, 19, 18, 17, 16]) {
    body.forEach((o) => o.destroy());
    body = lay(0, size);
    if (listed <= y + 306 && endOf(body) <= bottom) break;
  }
  if (endOf(body) > bottom) {
    body.forEach((o) => o.destroy());
    body = lay(44);
  }
  const names = scene.add.container(0, 0);
  layer.add([...body, names]);
  const link = () => crab || linkFormations(scene, names, body, top, bottom, battleOf, on.open, speaks);
  const bar = clipped(scene, body, top, bottom, x + w - 62, w - 80, link);
  if (!bar) link();
  if (bar) layer.add(bar);

  const { turn } = on;
  layer.add([
    ...(turn ? [makeButton(scene, x + 30, by, 120, 48, 'Previous', () => turn(-1)), makeButton(scene, x + 162, by, 120, 48, 'Next', () => turn(1))] : []),
    makeButton(scene, x + w - 150, by, 120, 48, 'Close', on.close),
  ]);
  const page = p.wikipedia;
  const sings = ch.id === 'chamberlain';
  if (page) layer.add(makeButton(scene, turn ? x + 294 : x + 30, by, sings ? 170 : 364, 48, sings ? 'Wikipedia' : 'Find out more on Wikipedia', () => openPage(page), { look: 'gold', fontSize: 18 }));
  if (sings)
    layer.add(
      makeButton(scene, turn ? x + 476 : x + 212, by, 182, 48, 'Give us a song!', on.sing, { look: 'blue', fontSize: 18 }),
    );
  return layer;
}
