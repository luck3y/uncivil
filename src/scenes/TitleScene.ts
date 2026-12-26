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
import { loadFog } from '../ui/fog';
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
import { drawBackdrop, drawGenerals, drawTitle, loadBackdrop, LOGO } from '../ui/menu';
import { PHONE_H, phoneScreen, type PhoneScreen } from '../ui/phoneMenu';
import { loadInterface, makeButton, type Picture } from '../ui/widgets';
import { fullscreenButton, installButton, installed, pressFullscreen, pressInstall, watchFullscreen } from '../ui/fullscreen';
import { getNewVersion, updateReady, watchUpdates } from '../ui/update';
import { openBugReport, openFeedback, VERSION_LABEL } from '../ui/bugReport';
import { openChanges } from '../ui/changes';
import { tellRuleNews } from '../ui/ruleNews';
import { onTap } from '../ui/touch';
import { startOrAsk } from '../ui/giveUp';
import { onAction } from '../ui/controls';

const sampleVoice = () => sfx.speak('Form line of battle! Skirmishers, forward!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 });

interface Item {
  label: string;
  hint: string;
  /** The same in a few words, under the label on a phone. */
  note?: string;
  go: () => void;
  look?: 'gold';
  picture?: Picture;
  /** The crab's face instead of a picture. */
  crab?: true;
}

/** Closes an installed game. A browser may refuse, and then the player has to do it. */
function quit(scene: Phaser.Scene) {
  window.close();
  scene.time.delayedCall(400, () => {
    const t = scene.add.text(GAME_W / 2, GAME_H / 2, 'The game is not allowed to close itself here. Close its window.', { ...lettering(20), color: '#fff8e0' }).setOrigin(0.5).setStroke('#101c44', 6).setDepth(100);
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
    loadFog(this);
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
    drawBackdrop(this, phone, 'stripes');
    const [left, right] = phone ? [phone.left, (GAME_W + phone.full) / 2] : [0, GAME_W];
    const foot = this.footTop();
    // on a phone the menu needs the left half, and on a tablet the generals would stand over it
    drawGenerals(this, right, foot + 12, phone ? Math.min(foot - 36, (right - left) * 0.46) : 618);
    const k = (this.logo = phone ? Math.min(1.5, (foot * 0.3) / LOGO.h) : 1.5);
    const logo = { left: left + (phone ? 24 : 40), top: phone ? 10 : 18, scale: k };
    drawTitle(this, logo.left, logo.top, k);
    this.add
      .text(right - (phone ? 24 : 22), 12, 'Battles of the American Civil War', { ...lettering(phone ? 24 : 21), color: '#fffdf0' })
      .setOrigin(1, 0)
      .setStroke('#101c44', 5);
    this.drawFoot(left, right);

    music.play('title');
    this.options = addAudioControls(this, GAME_W - 134, 14, GAME_W - 22, GAME_H - 56, sampleVoice, undefined, { button: false });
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
      crabCameo(this, logo);
    });
    // left alone for a while, it plays Beautiful Dreamer, and something walks over the game's name to it
    dreamWhenIdle(this, logo, () => this.menu === 'main' && this.input.enabled && !this.asking && !cameoShown() && !this.options?.());
    const stopUpdates = watchUpdates(() => this.menu === 'main' && this.showMenu('main'));
    const stopFullscreen = watchFullscreen(() => this.menu === 'main' && this.showMenu('main'));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      stopUpdates();
      stopFullscreen();
      sfx.hush(); // stop a sample voice from the options
      stopCrabby();
    });
  }

  /** How large the game's name is drawn. */
  private logo = 1;
  /** Where the bar at the foot begins. */
  private footTop = () => (this.phone ? PHONE_H - 100 : GAME_H - 66);

  /** The dark bar at the foot, with the small print. The links are put on it with the menu. */
  private drawFoot(left: number, right: number) {
    const top = this.footTop();
    const phone = !!this.phone;
    const bottom = phone ? PHONE_H : GAME_H;
    this.add.rectangle(left - 100, top, right - left + 200, bottom - top, 0x101c44).setOrigin(0);
    this.add.rectangle(left - 100, top, right - left + 200, 3, 0xffd21f).setOrigin(0);
    const [from, to] = phone ? [this.phone!.left + 24, this.phone!.right - 24] : [24, GAME_W - 22];
    const y = bottom - 14;
    const print = this.add
      .text(from, y, 'Leaders and units are historical; dialog is dramatized. Maps, soldiers and portraits made with PixelLab. Newspaper pictures from Wikimedia Commons.', { ...lettering(phone ? 15 : 13), color: '#c9d7f5' })
      .setOrigin(0, 0.5);
    const version = this.add.text(to, y, VERSION_LABEL, { ...lettering(phone ? 15 : 13), color: '#c9d7f5' }).setOrigin(1, 0.5);
    print.setScale(Math.min(1, (to - from - version.width - 20) / print.width));
  }

  /** The links in the bar at the foot, from the left. Pointing at one says what it does, over it. */
  private drawLinks(layer: Phaser.GameObjects.Container, items: Item[], show: (x: number, y: number, hint: string) => void, hide: () => void) {
    const phone = this.phone;
    const [from, to] = phone ? [phone.left + 24, phone.right - 24] : [24, GAME_W - 22];
    const top = this.footTop();
    const high = phone ? 70 : 38;
    const size = phone ? 25 : 18;
    const gap = phone ? 40 : 34;
    const made = items.map((item) => {
      const word = this.add.text(0, 0, item.label, { ...lettering(size), color: '#fffdf0' }).setOrigin(0, 0.5);
      word.setScale(Math.min(1, 280 / word.width)); // a long name of a profile
      const pic = this.crabIcon(item, phone ? 40 : 26);
      return { item, word, pic, w: word.displayWidth + (pic ? pic.displayWidth + 6 : 0) };
    });
    const room = to - from - gap * (made.length - 1);
    const k = Math.min(1, room / made.reduce((n, m) => n + m.w, 0));
    let x = from;
    for (const { item, word, pic, w } of made) {
      const y = top + high / 2 + 2;
      const wide = w * k;
      const start = x;
      pic?.setScale(pic.scaleX * k).setPosition(x + pic.displayWidth / 2, y);
      word.setScale(word.scaleX * k).setPosition(x + (pic ? pic.displayWidth + 6 : 0), y);
      const line = this.add.rectangle(word.x, y + word.displayHeight / 2 - 2, word.displayWidth, 2, 0xffd21f).setOrigin(0).setVisible(false);
      // larger than the word, for a finger
      const zone = this.add.zone(x + wide / 2, y, wide + gap, high).setInteractive({ useHandCursor: true });
      const light = (on: boolean) => {
        word.setColor(on ? '#ffd21f' : '#fffdf0');
        line.setVisible(on);
        if (on && !phone) show(start, top - 8, item.hint);
        else hide();
      };
      zone.on('pointerover', () => light(true)).on('pointerout', () => light(false));
      onTap(zone, () => {
        light(false);
        sfx.play((s, t) => s.beep(t));
        item.go();
      });
      layer.add([...(pic ? [pic] : []), word, line, zone]);
      x += wide + gap;
    }
  }

  private options: ReturnType<typeof addAudioControls> | null = null;
  private menu: 'main' | 'play' | 'intel' = 'main';
  private phone: PhoneScreen | null = null;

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

  /** The buttons on a phone or a tablet, under the game's name: the first one, or a few that need explaining, across the whole column, and the rest two by two. */
  private showPhoneMenu(layer: Phaser.GameObjects.Container, items: Item[], phone: PhoneScreen) {
    const left = phone.left + 24;
    const w = Math.min(680, phone.w * 0.5);
    const top = 10 + LOGO.h * this.logo + 14;
    const gap = 12;
    const single = this.menu === 'play' ? items.length : this.menu === 'main' ? 1 + ((items.length - 1) % 2) : 0;
    const rows = single + Math.ceil((items.length - single) / 2);
    const h = Math.min(112, (this.footTop() - 14 - top - gap * (rows - 1)) / rows);
    const half = (w - gap) / 2;
    items.forEach((item, i) => {
      const n = i - single;
      const row = n < 0 ? i : single + Math.floor(n / 2);
      const x = left + (n >= 0 && n % 2 ? half + gap : 0);
      const wide = n < 0 ? w : half;
      layer.add(makeButton(this, x, top + row * (h + gap), wide, h, item.label, item.go, { fontSize: 27, look: item.look, picture: item.picture, left: true, note: n < 0 ? item.note : undefined }));
    });
  }

  /** The main menu, the ways to play, or what there is to read: a column of buttons under the game's name, each shorter than the one over it. Pointing at one says what it does. */
  private showMenu(which: 'main' | 'play' | 'intel') {
    this.menu = which;
    this.list?.destroy();
    const layer = (this.list = this.add.container(0, 0).setDepth(50));
    const help = makeHelp(this, layer);
    const start = (scene: string) => {
      music.unlock();
      this.scene.start(scene);
    };
    const full = fullscreenButton();
    const install = installButton();
    // in the bar at the foot
    const links: Item[] = [
      { label: `Profile: ${currentProfile()?.name ?? 'none'}`, hint: currentProfile() ? 'Whose campaign and medals these are. Change to somebody else, or save, load or start afresh.' : 'Give yourself a name, so that several people can play here, each with their own campaign and medals. Save and load are here too.', go: () => openSaveMenu(this) },
      ...(full ? [{ ...full, go: () => pressFullscreen(() => this.pauseInput(true), () => this.pauseInput(false)) }] : []),
      ...(install ? [{ ...install, go: () => pressInstall(() => this.pauseInput(true), () => this.pauseInput(false)) }] : []),
      {
        label: 'Report a bug',
        hint: 'Something went wrong? Tell the author in a short form.',
        go: () => {
          this.pauseInput(true);
          openBugReport(() => this.pauseInput(false));
        },
      },
      {
        label: 'Feedback',
        hint: 'What do you like, what is missing, what would you change? Tell the author.',
        go: () => {
          this.pauseInput(true);
          openFeedback(() => this.pauseInput(false));
        },
      },
      {
        label: 'Changes',
        hint: 'The major changes to the game since its first version, the latest first.',
        go: () => {
          this.pauseInput(true);
          void openChanges(() => this.pauseInput(false));
        },
      },
      // once the crab has been called in this session
      ...(crabSeen() ? [{ label: 'Get Crabby', crab: true as const, hint: 'You know what this does. You did it once already.', go: () => getCrabby() }] : []),
      // a web page cannot close its own tab
      ...(installed ? [{ label: 'Quit', hint: 'Close the game. Your campaign, medals and any battle in progress are kept.', go: () => quit(this) }] : []),
    ];
    const items: Item[] = [];
    if (which === 'main') {
      const waiting = unfinishedBattle(this);
      if (waiting) {
        items.push({
          label: 'Resume battle',
          note: `${waiting.title}, ${waiting.turn}`,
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
          label: 'Continue campaign',
          note: next.title,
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
      items.push(
        {
          label: (c && next) || step ? 'Custom battle' : 'Play game', // with a campaign under way, Continue is the way to play it
          picture: 'sabers',
          hint: (c && next) || step ? 'Pick any single battle, go over to another campaign, or learn in the tutorial. Your campaign waits for you.' : 'Learn in the tutorial, fight the war as a campaign, or pick any single battle.',
          go: () => this.showMenu('play'),
          look: items.length ? undefined : 'gold',
        },
        { label: 'Intel', picture: 'kepi', hint: 'The units, the people, the places, the music and the newspapers of the game, and replays of your battles.', go: () => this.showMenu('intel') },
        { label: 'Achievements', picture: 'medal', hint: 'A medal for every battle won, with up to three stars, and one for every campaign.', go: () => start('achievements') },
        {
          label: 'Options',
          picture: 'gear',
          hint: 'Music, sounds and speech, dialog, the look of the units, how well the computer plays, and the advanced rules.',
          go: () => this.options?.toggle(GAME_W - 24, 24),
        },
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
          note: 'Learn the game in a mock battle',
          picture: 'flag',
          hint: 'New here? Learn every kind of unit, objectives and marching orders in a mock battle at a camp of instruction.',
          go: () => {
            music.unlock();
            startOrAsk(this, { battle: TUTORIAL.id, mode: 'union' }, this.phone, (open) => (this.asking = open));
          },
        },
        { label: 'Campaigns', note: 'The war, battle by battle', picture: 'map', hint: 'Follow one army after another through the war, battle by battle, or fight the whole of it. Each campaign keeps its own progress.', go: () => start('campaigns') },
        { label: 'Select battle', note: 'Any battle, from either side', picture: 'cannon', hint: 'Fight any battle from either side, play a friend on the same screen, or watch the computer.', go: () => start('select') },
        { label: 'Back', note: 'To the main menu', picture: 'back', hint: 'Back to the main menu. {back} does the same.', go: () => this.showMenu('main') },
      );
    }

    this.drawLinks(layer, links, (x, y, hint) => help.over(x, y, hint), () => help.hide());
    if (this.phone) return this.showPhoneMenu(layer, items, this.phone);
    const top = 268;
    const pitch = Math.min(64, (this.footTop() - 8 - top) / items.length);
    const h = Math.round(pitch) - 9;
    const less = Math.min(26, 150 / items.length);
    const stretch = 24;
    items.forEach((item, i) => {
      const w = Math.round(440 - i * less);
      const y = Math.round(top + i * pitch);
      const onStretch = (out: boolean) => (out ? help.show(44 + w + stretch + 14, y + h / 2, 'right', item.hint) : help.hide());
      layer.add(makeButton(this, 44, y, w, h, item.label, item.go, { fontSize: h > 46 ? 28 : 23, look: item.look, picture: item.picture, left: true, stretch, onStretch }));
    });
    help.raise();
  }
}
