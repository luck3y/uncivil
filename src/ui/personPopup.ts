// Somebody's page from the Gallery, over whatever is on the screen, opened by a click on their name.

import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import type { Person } from '../scenario/people';
import { brevetSong } from './brevetSong';
import { holdActions, onAction } from './controls';
import { CARD_MIDDLE, personCard } from './personCard';
import { enlarge } from './phoneMenu';
import { wanted as onPhone } from './phoneView';

let card: Phaser.GameObjects.Container | null = null;

export const popupOpen = () => !!card;

/** Show their page until it is closed. The keys work for nothing else while it is open. A battle that is going on has its own way to do this, which stops the clock too. */
export function popPerson(scene: Phaser.Scene, p: Person) {
  if (card) return;
  sfx.play((s, t) => s.beep(t));
  // a battle on a phone enlarges what lies this deep by itself
  const battle = scene.scene.key === 'battle';
  const depth = battle ? 245 : 6500;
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
  card = personCard(scene, p, {
    close,
    sing: () => {
      song = brevetSong(scene, p.character, close, battle ? () => {} : undefined).setDepth(depth + 1);
      if (onPhone() && !battle) enlarge(song, 1.19, CARD_MIDDLE);
    },
  }).setDepth(depth);
  if (onPhone() && !battle) enlarge(card, 1.25, CARD_MIDDLE);
  holdActions(true);
  const deaf = onAction(scene, ['back', 'next'], close, true);
  card.once(Phaser.GameObjects.Events.DESTROY, () => {
    deaf();
    holdActions(false);
    card = null;
  });
}
