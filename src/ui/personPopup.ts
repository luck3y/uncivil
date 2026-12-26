// The page of a person, a place or a formation, over whatever is on the screen, opened by a click on the name or the picture.

import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import type { Person } from '../scenario/people';
import { isFormation, isPerson, type Page } from '../scenario/placeNames';
import type { Place } from '../scenario/places';
import { brevetSong } from './brevetSong';
import { holdActions, onAction } from './controls';
import { formationCard } from './formationCard';
import { CARD_MIDDLE, personCard } from './personCard';
import { placeCard } from './placeCard';
import { enlarge } from './phoneMenu';
import { wanted as onPhone } from './phoneView';

let card: Phaser.GameObjects.Container | null = null;

export const popupOpen = () => !!card;

/** Shows a page until it is closed. The keys work for nothing else while it is open. */
function pop(scene: Phaser.Scene, make: (close: () => void) => Phaser.GameObjects.Container, close = () => card?.destroy(), depth = depthIn(scene)) {
  sfx.play((s, t) => s.beep(t));
  const battle = scene.scene.key === 'battle';
  card = make(close).setDepth(depth);
  if (onPhone() && !battle) enlarge(card, 1.25, CARD_MIDDLE);
  holdActions(true);
  const deaf = onAction(scene, ['back', 'next'], close, true);
  card.once(Phaser.GameObjects.Events.DESTROY, () => {
    deaf();
    holdActions(false);
    card = null;
  });
}

/** A battle on a phone enlarges what lies this deep by itself. */
const depthIn = (scene: Phaser.Scene) => (scene.scene.key === 'battle' ? 245 : 6500);

/** Show a place's page. */
export function popPlace(scene: Phaser.Scene, p: Place) {
  if (!card) pop(scene, (close) => placeCard(scene, p, { close, open: turnTo(scene) }));
}

/** Show the page of whoever or whatever a link names. */
export function popPage(scene: Phaser.Scene, who: Page) {
  if (isPerson(who)) popPerson(scene, who);
  else if (!isFormation(who)) popPlace(scene, who);
  else if (!card) pop(scene, (close) => formationCard(scene, who, { close, open: turnTo(scene) }));
}

/** From a name on one page to its own, in place of it. */
const turnTo = (scene: Phaser.Scene) => (who: Page) => {
  card?.destroy();
  popPage(scene, who);
};

/** Show somebody's page. A battle that is going on has its own way to do this, which stops the clock too. */
export function popPerson(scene: Phaser.Scene, p: Person, depth?: number) {
  if (card) return;
  const battle = scene.scene.key === 'battle';
  let song: Phaser.GameObjects.Container | null = null;
  const close = () => {
    if (!song) {
      card?.destroy();
      return;
    }
    song.destroy();
    song = null;
    sfx.hush();
    if (!battle) music.play('title');
  };
  pop(scene, () => personCard(scene, p, {
    close,
    open: turnTo(scene),
    sing: () => {
      song = brevetSong(scene, p.character, close, battle ? () => {} : undefined).setDepth((depth ?? depthIn(scene)) + 1);
      if (onPhone() && !battle) enlarge(song, 1.19, CARD_MIDDLE);
    },
  }), close, depth);
}
