import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { getCampaign, nextBattle } from '../campaign';
import { TUTORIAL } from '../scenario/index';
import { addAudioControls } from '../ui/musicToggle';
import { openSaveMenu, takeRequest } from '../ui/saveMenu';
import { makeHelp } from '../ui/help';
import { lettering, GAME_H, GAME_W, SIDE_COLORS } from '../ui/theme';
import { loadEffects } from '../ui/effects';
import { loadFlags } from '../ui/flags';
import { crabCameo, loadCrab } from '../ui/crab';
import { watchCrabby } from '../ui/settings';
import { loadSoldiers } from '../ui/figures';
import { loadPortraits } from '../ui/portraits';
import { loadMedals } from '../ui/medal';
import { loadMoments } from '../ui/storyScene';
import { loadMapTiles } from '../ui/mapart';
import { drawBackdrop, drawTitle, loadBackdrop } from '../ui/menu';
import { loadInterface, makeButton } from '../ui/widgets';
import { fullscreenButton, installButton, pressFullscreen, pressInstall, watchFullscreen } from '../ui/fullscreen';
import { getNewVersion, updateReady, watchUpdates } from '../ui/update';
import { openBugReport, VERSION_LABEL } from '../ui/bugReport';
import { resumeBattle, startBattle, waitingBattle } from './resume';

const sampleVoice = () => sfx.speak('Form line of battle! Skirmishers, forward!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 });

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  preload() {
    loadMapTiles(this);
    loadSoldiers(this);
    loadEffects(this);
    loadFlags(this);
    loadCrab(this);
    loadMoments(this);
    loadMedals(this);
    loadPortraits(this);
    loadBackdrop(this);
    loadInterface(this);
  }

  create() {
    drawBackdrop(this);
    drawTitle(this, (GAME_W - 496) / 2, 4);
    this.add
      .text((GAME_W + 496) / 2 + 14, 110, 'Battles of the\nAmerican Civil War', { ...lettering(26), color: '#efe3c2', lineSpacing: 2 })
      .setOrigin(0, 0.5)
      .setStroke('#1b1712', 5);

    music.play('title');
    this.options = addAudioControls(this, GAME_W - 134, 14, 16, GAME_H - 64, sampleVoice, undefined, { button: false });
    // a battle's Save button brings the battle here to be saved
    if (takeRequest()) openSaveMenu(this);
    this.input.keyboard?.on('keydown-ESC', () => this.menu === 'play' && this.showMenu('main'));
    this.showMenu('main');
    // Get crabby turned on here: the crab shows itself and growls a warning
    const stopCrabby = watchCrabby(() => crabCameo(this));
    const stopUpdates = watchUpdates(() => this.menu === 'main' && this.showMenu('main'));
    const stopFullscreen = watchFullscreen(() => this.menu === 'main' && this.showMenu('main'));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      stopUpdates();
      stopFullscreen();
      sfx.hush(); // stop a sample voice from the options
      stopCrabby();
    });

    this.add.rectangle(0, GAME_H - 36, GAME_W, 28, 0x1b1712, 0.7).setOrigin(0);
    this.add
      .text(
        GAME_W / 2,
        GAME_H - 22,
        'Leaders and units are historical; dialog is dramatized. Maps, soldiers and portraits made with PixelLab. Newspaper pictures from Wikimedia Commons.',
        { ...lettering(14), color: '#fff8e0' },
      )
      .setOrigin(0.5);
    this.add.text(GAME_W - 14, GAME_H - 22, VERSION_LABEL, { ...lettering(13), color: '#cfc3a4' }).setOrigin(1, 0.5);
  }

  private options: ReturnType<typeof addAudioControls> | null = null;
  private menu: 'main' | 'play' = 'main';
  private list: Phaser.GameObjects.Container | null = null;

  /** While a web page box lies over the game, the game takes no clicks or keys. */
  private pauseInput(on: boolean) {
    this.input.enabled = !on;
    if (on) this.input.keyboard?.disableGlobalCapture();
    else this.input.keyboard?.enableGlobalCapture();
  }

  /** The main menu, or the ways to play: a column of buttons in the middle, each with an (i) that says what it does. */
  private showMenu(which: 'main' | 'play') {
    this.menu = which;
    this.list?.destroy();
    const layer = (this.list = this.add.container(0, 0).setDepth(50));
    const help = makeHelp(this, layer);
    const start = (scene: string) => {
      music.unlock();
      this.scene.start(scene);
    };
    type Item = { label: string; hint: string; go: () => void; look?: 'gold' };
    const items: Item[] = [];
    if (which === 'main') {
      const waiting = waitingBattle(this)?.progress;
      if (waiting) {
        items.push({
          label: `Resume battle: ${waiting.title}, ${waiting.turn}`,
          hint: 'Go back to the battle you left, just as you left it.',
          go: () => {
            music.unlock();
            resumeBattle(this);
          },
          look: 'gold',
        });
      } else if (updateReady()) {
        // not while a battle waits: it would be lost
        items.push({
          label: 'Get the new version',
          hint: 'The game has been updated since you opened it. This reloads the page. Your campaign and medals are kept.',
          go: () => void getNewVersion(),
          look: 'gold',
        });
      }
      const full = fullscreenButton();
      const install = installButton();
      items.push(
        { label: 'Play game', hint: 'Learn in the tutorial, fight the war as a campaign, or pick any single battle.', go: () => this.showMenu('play') },
        { label: 'Units', hint: 'Every kind of unit on both sides: what it is good at, and its numbers.', go: () => start('units') },
        { label: 'Achievements', hint: 'A medal for every battle won, with up to three stars, and the campaign medals.', go: () => start('achievements') },
        { label: 'Gallery', hint: 'Every portrait in the game: the commanders of both sides, with a closer look at each.', go: () => start('gallery') },
        {
          label: 'Options',
          hint: 'Music, sounds and speech, dialog, the look of the units, how well the computer plays, and the advanced rules.',
          go: () => this.options?.toggle(GAME_W - 24, 24),
        },
        ...(full ? [{ ...full, go: () => pressFullscreen(() => this.pauseInput(true), () => this.pauseInput(false)) }] : []),
        ...(install ? [{ ...install, go: () => pressInstall(() => this.pauseInput(true), () => this.pauseInput(false)) }] : []),
        { label: 'Save / Load', hint: 'Download your campaign and medals as a save file, load one back, or start afresh.', go: () => openSaveMenu(this) },
        {
          label: 'Report a bug',
          hint: 'Something went wrong? Tell the author in a short form.',
          go: () => {
            this.pauseInput(true);
            openBugReport(() => this.pauseInput(false));
          },
        },
      );
    } else {
      const c = getCampaign();
      const next = c && nextBattle(c);
      const progress = c ? ` ${c.side ? SIDE_COLORS[c.side].name : 'Computer'} campaign: ${next ? `next is ${next.title}.` : 'complete.'}` : '';
      items.push(
        {
          label: 'Tutorial',
          hint: 'New here? Learn every kind of unit, objectives and marching orders in a mock battle at a camp of instruction.',
          go: () => {
            music.unlock();
            startBattle(this, { battle: TUTORIAL.id, mode: 'union' });
          },
        },
        {
          label: c ? 'Continue campaign' : 'New campaign',
          hint: c ? `Carry on through the war.${progress}` : 'Lead one side through the war, battle by battle, or watch the computer play both.',
          go: () => start('campaign'),
        },
        { label: 'Select battle', hint: 'Fight any battle from either side, play a friend on the same screen, or watch the computer.', go: () => start('select') },
        { label: 'Back', hint: 'Back to the main menu. Esc does the same.', go: () => this.showMenu('main') },
      );
    }

    const w = 320;
    const top = 214;
    const bottom = GAME_H - 46;
    // a little closer together when there are nine
    const gap = items.length > 8 ? 7 : 10;
    const h = Math.min(48, Math.floor((bottom - top + gap) / items.length) - gap);
    const y0 = top + (bottom - top - (items.length * (h + gap) - gap)) / 2;
    const x = (GAME_W - w) / 2;
    items.forEach((item, i) => {
      const y = y0 + i * (h + gap);
      layer.add(makeButton(this, x, y, w, h, item.label, item.go, { fontSize: 20, look: item.look }));
      help.info(x + w + 22, y + h / 2, item.hint, 'right');
    });
    help.raise();
  }
}
