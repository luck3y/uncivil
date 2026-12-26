import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { getCampaign, inMarch, marching, nextBattle, warStep } from '../campaign';
import { planOf, WAR } from '../scenario/campaigns';
import { comingSoon } from '../scenario/openPlans';
import { currentProfile } from '../profiles';
import { unfinishedBattle } from '../saves';
import { TUTORIAL } from '../scenario/index';
import { addAudioControls } from '../ui/musicToggle';
import { askWho, openSaveMenu, takeRequest } from '../ui/saveMenu';
import { makeHelp } from '../ui/help';
import { lettering, GAME_H, GAME_W } from '../ui/theme';
import { loadBalloon } from '../ui/balloon';
import { loadTimeDial } from '../ui/timeDial';
import { loadEffects } from '../ui/effects';
import { loadFlags } from '../ui/flags';
import { loadSilhouettes } from '../ui/silhouettes';
import { loadAttributes } from '../ui/unitTable';
import { loadTabs } from '../ui/tabs';
import { cameoShown, crabCameo, CRAB_FACE, loadCrab } from '../ui/crab';
import { dreamWhenIdle } from '../ui/crabDream';
import { crabSeen, getCrabby, watchCrabby } from '../ui/settings';
import { loadSoldiers } from '../ui/figures';
import { loadTrains } from '../ui/train';
import { loadPortraits } from '../ui/portraits';
import { loadCrabBar } from '../ui/crabBar';
import { loadMedals } from '../ui/medal';
import { loadMoments } from '../ui/storyScene';
import { loadMapTiles } from '../ui/mapart';
import { backdropPlace, drawBackdrop, drawTitle, loadBackdrop } from '../ui/menu';
import { PHONE_H, phoneScreen, type PhoneScreen } from '../ui/phoneMenu';
import { shareRow } from '../ui/shareRow';
import { loadInterface, makeButton, type Picture } from '../ui/widgets';
import { fullscreenButton, installButton, installed, pressFullscreen, pressInstall, watchFullscreen } from '../ui/fullscreen';
import { getNewVersion, updateReady, watchUpdates } from '../ui/update';
import { openBugReport, openFeedback, VERSION_LABEL } from '../ui/bugReport';
import { openChanges } from '../ui/changes';
import { tellRuleNews } from '../ui/ruleNews';
import { inWords, onTap } from '../ui/touch';
import { startOrAsk } from '../ui/giveUp';
import { onAction } from '../ui/controls';

const sampleVoice = () => sfx.speak('Form line of battle! Skirmishers, forward!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 });

interface Item {
  label: string;
  hint: string;
  go: () => void;
  look?: 'gold';
  /** On a phone. */
  picture?: Picture;
  /** The crab's face instead of a picture. */
  crab?: true;
  /** Starts the second group, after a space. */
  apart?: true;
}

/** Closes an installed game. A browser may refuse, and then the player has to do it. */
function quit(scene: Phaser.Scene) {
  window.close();
  scene.time.delayedCall(400, () => {
    const t = scene.add.text(GAME_W / 2, GAME_H / 2, 'The game is not allowed to close itself here. Close its window.', { ...lettering(20), color: '#fff8e0' }).setOrigin(0.5).setStroke('#1b1712', 6).setDepth(100);
    scene.time.delayedCall(4000, () => t.destroy());
  });
}

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  preload() {
    loadMapTiles(this);
    loadSoldiers(this);
    loadTrains(this);
    loadEffects(this);
    loadFlags(this);
    loadSilhouettes(this);
    loadAttributes(this);
    loadCrab(this);
    loadCrabBar(this);
    loadMoments(this);
    loadBalloon(this);
    loadTimeDial(this);
    loadMedals(this);
    loadPortraits(this);
    loadBackdrop(this);
    loadInterface(this);
    loadTabs(this);
  }

  /** Whether it is asking about the battle in progress. */
  private asking = false;

  create() {
    this.asking = false;
    const phone = (this.phone = phoneScreen(this));
    drawBackdrop(this, phone);
    if (phone) this.drawPhoneSign();
    else {
      drawTitle(this, 16, 4);
      this.add
        .text(16 + 496 + 14, 110, 'Battles of the\nAmerican Civil War', { ...lettering(26), color: '#efe3c2', lineSpacing: 2 })
        .setOrigin(0, 0.5)
        .setStroke('#1b1712', 5);
    }

    music.play('title');
    this.options = addAudioControls(this, GAME_W - 134, 14, 16, GAME_H - 64, sampleVoice, undefined, { button: false });
    const [hold, free] = [() => this.pauseInput(true), () => this.pauseInput(false)];
    const panel = takeRequest();
    const known = currentProfile()?.id;
    void askWho(this, hold, free).then(() => {
      if (currentProfile()?.id !== known) this.showMenu('main'); // with the name on it
      if (panel && known) openSaveMenu(this);
      else tellRuleNews(hold, free);
    });
    onAction(this, 'back', () => !this.asking && this.menu !== 'main' && this.showMenu('main'));
    this.showMenu('main');
    // Get crabby turned on here: the crab shows itself and growls a warning
    const stopCrabby = watchCrabby(() => {
      if (this.menu === 'main') this.showMenu('main'); // from now on it has a button of its own
      crabCameo(this, backdropPlace(phone));
    });
    // left alone for a while, it plays Beautiful Dreamer, and far away something sways to it
    dreamWhenIdle(this, backdropPlace(phone), -1, () => this.menu === 'main' && this.input.enabled && !this.asking && !cameoShown() && !this.options?.());
    const stopUpdates = watchUpdates(() => this.menu === 'main' && this.showMenu('main'));
    const stopFullscreen = watchFullscreen(() => this.menu === 'main' && this.showMenu('main'));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      stopUpdates();
      stopFullscreen();
      sfx.hush(); // stop a sample voice from the options
      stopCrabby();
    });

    if (phone) return;
    this.add.rectangle(0, GAME_H - 36, GAME_W, 28, 0x1b1712, 0.7).setOrigin(0);
    this.add
      .text(
        GAME_W / 2 - 50, // clear of the link and the version
        GAME_H - 22,
        'Leaders and units are historical; dialog is dramatized. Maps, soldiers and portraits made with PixelLab. Newspaper pictures from Wikimedia Commons.',
        { ...lettering(14), color: '#fff8e0' },
      )
      .setOrigin(0.5);
    const version = this.add.text(GAME_W - 14, GAME_H - 22, VERSION_LABEL, { ...lettering(13), color: '#cfc3a4' }).setOrigin(1, 0.5);
    const link = this.changesLink(0, GAME_H - 22, 14);
    link.setX(version.x - version.width - 14 - link.width);
  }

  /** The link to the list of changes, from x on. */
  private changesLink(x: number, y: number, size: number, stroke = 0) {
    const word = this.add.text(0, 0, 'Changes', { ...lettering(size), color: '#ffd84a' }).setOrigin(0, 0.5).setStroke('#1b1712', stroke);
    const line = this.add.rectangle(0, word.height / 2 - 1, word.width, 1, 0xffd84a).setOrigin(0, 0.5);
    // larger than the word, for a finger
    const zone = this.add.zone(word.width / 2, 0, word.width + 20, stroke ? 36 : 26).setInteractive({ useHandCursor: true });
    const light = (on: boolean) => {
      word.setColor(on ? '#ffffff' : '#ffd84a');
      line.setFillStyle(on ? 0xffffff : 0xffd84a);
    };
    zone.on('pointerover', () => light(true)).on('pointerout', () => light(false));
    onTap(zone, () => {
      light(false);
      sfx.play((s, t) => s.beep(t));
      this.pauseInput(true);
      void openChanges(() => this.pauseInput(false));
    });
    return this.add.container(x, y, [word, line, zone]).setSize(word.width, word.height);
  }

  private options: ReturnType<typeof addAudioControls> | null = null;
  private menu: 'main' | 'play' | 'intel' = 'main';
  private phone: PhoneScreen | null = null;

  /** On a phone the sign is on top in the middle, and the small print along the bottom. */
  private drawPhoneSign() {
    // on a tablet there is more sky over it
    const low = this.signLow();
    drawTitle(this, (GAME_W - 496) / 2, 18 + low);
    const line = (y: number, text: string, size: number, stroke: number) =>
      this.add.text(GAME_W / 2, y, text, { ...lettering(size), color: '#fff8e0', align: 'center' }).setOrigin(0.5).setStroke('#1b1712', stroke);
    line(238 + low, 'Battles of the American Civil War', 26, 6);
    const y = PHONE_H - 18;
    const print = line(y, 'Leaders and units are historical; dialog is dramatized. Maps, soldiers and portraits made with PixelLab. Newspaper pictures from Wikimedia Commons.', 15, 4);
    const version = line(y, VERSION_LABEL, 15, 4);
    const link = this.changesLink(0, y, 22, 4);
    // the three side by side, in the middle
    const gap = 16;
    let x = (GAME_W - print.width - link.width - version.width - 2 * gap) / 2;
    print.setX(x + print.width / 2);
    link.setX((x += print.width + gap));
    version.setX(x + link.width + gap + version.width / 2);
  }
  private signLow = () => Math.max(0, Math.round((PHONE_H - 640) * 0.2));
  private list: Phaser.GameObjects.Container | null = null;

  /** While a web page box lies over the game, the game takes no clicks or keys. */
  private pauseInput(on: boolean) {
    this.input.enabled = !on;
    if (on) this.input.keyboard?.disableGlobalCapture();
    else this.input.keyboard?.enableGlobalCapture();
  }

  /** The crab's face for its button. */
  private crabIcon(item: Item, size: number): Phaser.GameObjects.Image | undefined {
    return item.crab && this.textures.exists(CRAB_FACE) ? this.add.image(0, 0, CRAB_FACE).setDisplaySize(size, size) : undefined;
  }

  /** The same for a phone, leaving most of the picture to be seen: what plays the game in the middle, and the rest in a row of small signs along the bottom. */
  private showPhoneMenu(layer: Phaser.GameObjects.Container, items: Item[], phone: PhoneScreen) {
    if (this.menu === 'intel') {
      // tall signs, in rows of four
      const cols = 4;
      const rows = Math.ceil(items.length / cols);
      const top = 266 + this.signLow();
      const [gx, gy] = [20, 14];
      const w = (phone.w - 40 - gx * (cols - 1)) / cols;
      const h = Math.min(170, (PHONE_H - 40 - top - gy * (rows - 1)) / rows);
      items.forEach((item, i) =>
        layer.add(makeButton(this, phone.left + 20 + (i % cols) * (w + gx), top + Math.floor(i / cols) * (h + gy), w, h, item.label, item.go, { fontSize: 28, picture: item.picture, under: true })),
      );
      return;
    }
    if (this.menu !== 'main') {
      // what doesn't fit in one column, above Back, stands in two
      const two = items.length > 4;
      const rows = two ? Math.ceil((items.length - 1) / 2) : items.length - 1;
      const top = 268 + this.signLow();
      const step = Math.min(98, (PHONE_H - 34 - top) / (rows + 1));
      const margin = two ? 40 : 150;
      const w = two ? 290 : 400;
      const col = (phone.w - margin * 2) / (two ? 2 : 1);
      items.forEach((item, i) => {
        const back = i === items.length - 1;
        const x = phone.left + margin + (back ? 0 : Math.floor(i / rows) * col);
        const y = top + (back ? rows : i % rows) * step;
        layer.add(makeButton(this, x, y, back ? 220 : w, step - 13, item.label, item.go, { fontSize: 27, look: i || two ? undefined : 'gold', picture: item.picture }));
        if (back) return;
        layer.add(this.add.text(x + w + 20, y + (step - 13) / 2, inWords(item.hint), { ...lettering(two ? 20 : 22), color: '#fff8e0', lineSpacing: 2 }).setOrigin(0, 0.5).setWordWrapWidth(col - w - 40).setStroke('#1b1712', 6));
      });
      return;
    }
    const wide = items.findIndex((item) => item.label === 'Play game' || item.label === 'Custom battle') + 1; // it, and Resume battle and Continue before it
    const main = items.slice(0, wide);
    const full = main.map((item) => (item.label.startsWith('Resume') ? 560 : item.label.startsWith('Continue') ? 440 : 360));
    const fit = Math.min(1, (phone.w - 40 - 24 * (main.length - 1)) / full.reduce((a, b) => a + b, 0));
    const widths = full.map((v) => v * fit);
    let x = (GAME_W - widths.reduce((a, b) => a + b + 24, -24)) / 2;
    const foot = PHONE_H - 158;
    const mainY = (258 + this.signLow() + foot) / 2 - 50;
    main.forEach((item, i) => {
      layer.add(makeButton(this, x, mainY, widths[i], 100, item.label, item.go, { fontSize: 32, look: i ? undefined : 'gold', picture: item.picture }));
      x += widths[i] + 24;
    });
    const rest = items.slice(wide);
    const gap = 12;
    const room = phone.w - 40 - gap * (rest.length - 1);
    // as wide as the words of each need, a long name on the Profile button too
    const words = rest.map((item) => {
      const t = this.add.text(0, 0, item.label, lettering(23, 'bold'));
      const wide = Math.min(280, t.width);
      t.destroy();
      return wide;
    });
    const { widths: each, k } = shareRow(words, room);
    let at = (GAME_W - each.reduce((n, wide) => n + wide + gap, -gap)) / 2;
    rest.forEach((item, i) => {
      layer.add(makeButton(this, at, foot, each[i], 122, item.label, item.go, { fontSize: Math.floor(23 * k), picture: item.picture, icon: this.crabIcon(item, 64), under: true }));
      at += each[i] + gap;
    });
  }

  /** The main menu, the ways to play, or what there is to read: a small column of buttons under the left post of the sign. Pointing at one says what it does. */
  private showMenu(which: 'main' | 'play' | 'intel') {
    this.menu = which;
    this.list?.destroy();
    const layer = (this.list = this.add.container(0, 0).setDepth(50));
    const help = makeHelp(this, layer);
    const start = (scene: string) => {
      music.unlock();
      this.scene.start(scene);
    };
    const items: Item[] = [];
    if (which === 'main') {
      const waiting = unfinishedBattle(this);
      if (waiting) {
        items.push({
          label: this.phone ? `Resume battle\n${waiting.title}, ${waiting.turn}` : 'Resume battle',
          picture: 'bugle',
          hint: `${waiting.title}, ${waiting.turn}. Go back to it just as you left it.`,
          go: () => {
            music.unlock();
            waiting.go();
          },
          look: 'gold',
        });
      }
      if (updateReady()) {
        items.push({
          label: 'Get the new version',
          picture: 'crate',
          hint: 'The game has been updated since you opened it. This reloads the page. Your campaign, medals and any battle in progress are kept.',
          go: () => void getNewVersion(),
          look: items.length ? undefined : 'gold',
        });
      }
      const begun = getCampaign();
      const c = begun && !comingSoon(begun.plan) ? begun : null;
      const next = c && nextBattle(c);
      if (c && next) {
        items.push({
          label: this.phone ? `Continue campaign\n${next.title}` : 'Continue campaign',
          picture: 'map',
          hint: `Carry on with ${inMarch(c.plan) ? 'the whole war. You are in the campaign' : 'your campaign,'} ${planOf(c.plan).name}. Next is ${next.title}.`,
          go: () => start('campaign'),
          look: items.length ? undefined : 'gold',
        });
      }
      // between two campaigns of the whole war
      const war = marching();
      const step = !next && war && c && inMarch(c.plan) ? warStep(war.side) : null;
      if (war && step)
        items.push({
          label: 'Continue campaign',
          picture: 'map',
          hint: `Carry on with the whole war. The next campaign is ${planOf(step.plan).name}.`,
          go: () => {
            music.unlock();
            this.scene.start('campaigns', { plan: WAR, side: war.side, goOn: true });
          },
          look: items.length ? undefined : 'gold',
        });
      const full = fullscreenButton();
      const install = installButton();
      items.push(
        {
          label: (c && next) || step ? 'Custom battle' : 'Play game', // with a campaign under way, Continue is the way to play it
          picture: 'sabers',
          hint: (c && next) || step ? 'Pick any single battle, go over to another campaign, or learn in the tutorial. Your campaign waits for you.' : 'Learn in the tutorial, fight the war as a campaign, or pick any single battle.',
          go: () => this.showMenu('play'),
        },
        {
          label: 'Options',
          picture: 'gear',
          hint: 'Music, sounds and speech, dialog, the look of the units, how well the computer plays, and the advanced rules.',
          go: () => this.options?.toggle(GAME_W - 24, 24),
        },
        { label: `Profile: ${currentProfile()?.name ?? 'none'}`, picture: 'satchel', hint: currentProfile() ? 'Whose campaign and medals these are. Change to somebody else, or save, load or start afresh.' : 'Give yourself a name, so that several people can play here, each with their own campaign and medals. Save and load are here too.', go: () => openSaveMenu(this), apart: true },
        { label: 'Intel', picture: 'kepi', hint: 'The units, the people, the places, the music and the newspapers of the game, and replays of your battles.', go: () => this.showMenu('intel') },
        { label: 'Achievements', picture: 'medal', hint: 'A medal for every battle won, with up to three stars, and one for every campaign.', go: () => start('achievements') },
        ...(full ? [{ ...full, picture: 'spyglass' as const, go: () => pressFullscreen(() => this.pauseInput(true), () => this.pauseInput(false)) }] : []),
        ...(install ? [{ ...install, picture: 'crate' as const, go: () => pressInstall(() => this.pauseInput(true), () => this.pauseInput(false)) }] : []),
        {
          label: 'Report a bug',
          picture: 'quill',
          hint: 'Something went wrong? Tell the author in a short form.',
          go: () => {
            this.pauseInput(true);
            openBugReport(() => this.pauseInput(false));
          },
        },
        {
          label: 'Feedback',
          picture: 'quill',
          hint: 'What do you like, what is missing, what would you change? Tell the author.',
          go: () => {
            this.pauseInput(true);
            openFeedback(() => this.pauseInput(false));
          },
        },
        // once the crab has been called in this session
        ...(crabSeen() ? [{ label: 'Get Crabby', crab: true as const, hint: 'You know what this does. You did it once already.', go: () => getCrabby() }] : []),
        // a web page cannot close its own tab
        ...(installed ? [{ label: 'Quit', picture: 'back' as const, hint: 'Close the game. Your campaign, medals and any battle in progress are kept.', go: () => quit(this) }] : []),
      );
    } else if (which === 'intel') {
      items.push(
        { label: 'Units', picture: 'flag', hint: 'Every army, corps, division, brigade and battery in the game: what it was made up of, who led it and where it fought.', go: () => start('formations') },
        { label: 'Unit types', picture: 'kepi', hint: 'Every kind of unit on both sides: what it is good at, and its base stats.', go: () => start('units') },
        { label: 'People', picture: 'portrait', hint: 'Everybody in the game: the commanders of both sides, politicians and others, with a page about each.', go: () => start('people') },
        { label: 'Places', picture: 'map', hint: 'The places on the battle maps, each with a picture, and what happened there.', go: () => start('places') },
        { label: 'Music', picture: 'bugle', hint: 'Every tune in the game, to listen to.', go: () => start('music') },
        { label: 'Newspapers', picture: 'quill', hint: 'Every front page in the game: how each battle is reported if either side wins it, and what really happened.', go: () => start('newspapers') },
        { label: 'Replays', picture: 'spyglass', hint: 'Your latest battles, kept to be watched again from the first shot to the last. You can save one to a file, or load one from a friend.', go: () => start('replays') },
        { label: 'Back', picture: 'back', hint: 'Back to the main menu. {back} does the same.', go: () => this.showMenu('main') },
      );
    } else {
      items.push(
        {
          label: 'Tutorial',
          picture: 'flag',
          hint: 'New here? Learn every kind of unit, objectives and marching orders in a mock battle at a camp of instruction.',
          go: () => {
            music.unlock();
            startOrAsk(this, { battle: TUTORIAL.id, mode: 'union' }, this.phone, (open) => (this.asking = open));
          },
        },
        { label: 'Campaigns', picture: 'map', hint: 'Follow one army after another through the war, battle by battle, or fight the whole of it. Each campaign keeps its own progress.', go: () => start('campaigns') },
        { label: 'Select battle', picture: 'cannon', hint: 'Fight any battle from either side, play a friend on the same screen, or watch the computer.', go: () => start('select') },
        { label: 'Back', picture: 'back', hint: 'Back to the main menu. {back} does the same.', go: () => this.showMenu('main') },
      );
    }

    if (this.phone) return this.showPhoneMenu(layer, items, this.phone);
    // short, and the one pointed at grows to the right, with what it does beside it
    const w = items.some((item) => item.label.length > 14) ? 244 : 204;
    const stretch = 60;
    const x = 74; // the left edge of the buttons, under the middle of the sign's left post
    const y0 = 236;
    // closer together when there are very many
    const pitch = Math.min(39, (GAME_H - 38 - y0 - 12) / items.length);
    const h = Math.round(pitch) - 5;
    // the space between the two groups, less of it when there is a lot on the menu
    const space = Math.min(60, GAME_H - 38 - y0 - items.length * pitch);
    let down = 0;
    items.forEach((item, i) => {
      if (item.apart) down = space;
      const y = y0 + i * pitch + down;
      const onStretch = (out: boolean) => (out ? help.show(x + w + stretch + 14, y + h / 2, 'right', item.hint) : help.hide());
      layer.add(makeButton(this, x, y, w, h, item.label, item.go, { fontSize: 17, look: item.look, picture: item.picture, icon: this.crabIcon(item, 28), stretch, onStretch }));
    });
    help.raise();
  }
}
