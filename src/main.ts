import * as Phaser from 'phaser';
import { AchievementsScene } from './scenes/AchievementsScene';
import { ReplaysScene } from './scenes/ReplaysScene';
import { NewspapersScene } from './scenes/NewspapersScene';
import { FormationsScene } from './scenes/FormationsScene';
import { UnitsScene } from './scenes/UnitsScene';
import { BattleScene } from './scenes/BattleScene';
import { CampaignScene } from './scenes/CampaignScene';
import { CampaignsScene } from './scenes/CampaignsScene';
import { MusicScene, PeopleScene, PlacesScene } from './scenes/ShelfScene';
import { SelectScene } from './scenes/SelectScene';
import { TitleScene } from './scenes/TitleScene';
import './ui/actions'; // first: the screens' texts name the keys
import { music } from './audio/music';
import { unlockSpeech } from './audio/speech';
import { startFarGuns } from './audio/farGuns';
import { watchColors } from './ui/colorFilter';
import { loadFonts } from './ui/fonts';
import { watchErrors } from './ui/bugReport';
import { startGamepad } from './ui/gamepad';
import { fillScreenWhenInstalled } from './ui/fullscreen';
import { startOffline } from './ui/offline';
import { updateAtStart } from './ui/update';
import { watchTabs } from './tabs';
import { getDialogVoice } from './ui/settings';
import { GAME_H, GAME_W } from './ui/theme';

watchErrors();
watchTabs();
// before Phaser hears it, and in the tap itself, or an iPhone stays silent
for (const type of ['touchend', 'click', 'keydown']) {
  window.addEventListener(type, () => {
    music.wake();
    if (getDialogVoice() === 'speech') unlockSpeech();
  }, { capture: true, passive: true });
}

declare global {
  interface Window {
    /** The running game, for checks and screenshots from the browser console. Only in development (npm run dev) and in the tests of the screens. */
    __game?: Phaser.Game;
  }
}

void Promise.all([updateAtStart(), loadFonts()]).then(([reloading]) => {
  if (reloading) return;
  document.getElementById('loading')?.remove();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: GAME_W,
    height: GAME_H,
    backgroundColor: '#0b1433',
    // index.html centers it; if Phaser did as well, it would be pushed too far
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.NO_CENTER },
    input: { activePointers: 2 }, // two fingers, to zoom the campaign map
    scene: [TitleScene, SelectScene, CampaignScene, CampaignsScene, PeopleScene, PlacesScene, MusicScene, AchievementsScene, FormationsScene, UnitsScene, NewspapersScene, ReplaysScene, BattleScene],
  });
  // Phaser also hears presses beside its canvas, and gives them to whatever is there in the game: a press on a web page
  // window over the game would work the button behind it. (It still hears the mouse let go, so nothing stays pressed.)
  for (const type of ['mousedown', 'touchstart']) document.addEventListener(type, (e) => e.target !== game.canvas && e.stopPropagation());
  // The browser scrolls the page with these keys, down to the text under the game. They are the game's, unless the player is
  // typing, or has gone down to read that. Phaser does not hear a key that was stopped before it, so this must come after it.
  game.events.once('ready', () =>
    window.addEventListener('keydown', (e) => {
      const page = e.target === document.body || e.target === game.canvas;
      if (page && window.scrollY < 1 && [' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
    }),
  );
  watchColors(game);
  startGamepad(game);
  startFarGuns();
  startOffline();
  fillScreenWhenInstalled();
  // the dev server, and a browser that a program is driving: the tests of the screens (e2e/) need it in the built game
  if (import.meta.env.DEV || navigator.webdriver) window.__game = game;
});
