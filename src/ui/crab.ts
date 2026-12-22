import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx, type Voice } from '../audio/sfx';
import { GAME_H, GAME_W, INK, lettering } from './theme';
import { dialogPanel, plaque } from './widgets';

/** The giant crab's four poses, 128x128 each: standing, scuttling, striking, hurt. */
export const CRAB_KEY = 'giant-crab';
const CRAB_URL = new URL('../assets/units/giant-crab.png', import.meta.url).href;
export const CRAB_FRAME = 128;
export const CRAB_POSE = { stand: 0, scuttle: 1, strike: 2, hurt: 3 } as const;

/** Its 256x256 portrait, for the speech box. */
export const CRAB_FACE = 'giant-crab-portrait';
const FACE_URL = new URL('../assets/units/giant-crab-portrait.png', import.meta.url).href;

export function loadCrab(scene: Phaser.Scene) {
  if (!scene.textures.exists(CRAB_KEY)) scene.load.spritesheet(CRAB_KEY, CRAB_URL, { frameWidth: CRAB_FRAME, frameHeight: CRAB_FRAME });
  if (!scene.textures.exists(CRAB_FACE)) scene.load.image(CRAB_FACE, FACE_URL);
}

/** Who speaks for the crab in dialog. */
export const CRAB_SPEAKER = 'giant-crab';

/** One line from a set, at random. */
export const pick = (lines: string[]): string => lines[Math.floor(Math.random() * lines.length)];

/** What it says as it comes up out of the ground, one picked at random. */
export const CRAB_RISING = [
  'From the deep places I come. Your little war is over. Now you fight ME.',
  'You dug your trenches too deep, soldiers. You dug right into my bedroom.',
  'Ten thousand years I slept. Your cannon woke me. Your cannon will regret it.',
  'Put away your quarrel, blue and gray. You have a new enemy now, and it has claws.',
  'Did someone order an earthquake? No? It comes anyway. I come anyway.',
  'SURPRISE. The ground was never on your side.',
  'Your generals drew their maps carefully. None of them drew ME.',
];

/** What it says at the start of each of its moves, one picked at random. */
export const CRAB_LINES = [
  'I smell gunpowder. And fear. Mostly fear.',
  'Your cannons tickle. Bring more.',
  'Blue coat, gray coat. All taste the same.',
  'I have slept beneath this field for ten thousand years. You woke me with your drums.',
  'Run, little soldiers. Sideways is faster.',
  'Your generals cannot save you. Your generals are crunchy.',
  'Form a square, if you like. I will crack it like a shell.',
  'Today the river runs red. That is me. I am red.',
  'You call this a battle? I have fought tides.',
  'Every pinch I take, I take a regiment.',
  'Your flags will make fine napkins.',
  'There is no retreat. There is only the claw.',
  'Snip. Snip. SNIP.',
  'Your bayonets are toothpicks. I will clean my claws with them after.',
  'North, South. I go where I please, and I please to go at YOU.',
  'Pray to your gods. Mine has eight legs.',
  'I do not take prisoners. I take snacks.',
  'Your muskets go bang. My claws go crunch. Crunch wins.',
  'Retreat in good order, if it makes you feel better.',
  'I have a shell. You have wool coats. Think about that.',
  'You sound the bugle. I hear the dinner bell.',
  'Hold the line! Yes. Hold it nice and still for me.',
  'Your flanks are exposed. All of your flanks. Every flank.',
  'Charge me, brave ones. It saves me the walk.',
  'I see your artillery. I see it, and I am not afraid of it. I am a little hungry for it.',
  'Somewhere a general is writing a letter home. It will be a short letter.',
  'This field was a beach once. It will be a beach again.',
  'Bring me your cavalry. I have not had horse in centuries.',
  'Every step I take is sideways. Every step brings me closer.',
  'You fought for your states. Now you fight for your lives.',
  'Fix bayonets. Fix them firmly. I like a little crunch.',
  'I have no orders, no supply train, no flag. I need none.',
  'Dig in if you like. I dig better.',
  'Your sharpshooters aim for my eyes. My eyes are on stalks. Good luck.',
  'You call this cover? I call it a lunchbox.',
  'Nightfall will not save you. I see well in the dark.',
  'Click. Clack. Click. That is the sound of your doom, walking.',
  'Your surgeons will be busy tonight.',
  'You thought this was history. It was always a crab story.',
  'Let the record show: the crab was undefeated. Let the record show it in big letters.',
];

/** Its voice: a slow, grinding growl. */
export const CRAB_VOICE: Voice = { pitch: 52, size: 1.3, speed: 0.75, rough: 0.95, seed: 7 };

/** What it says when Get crabby is turned on away from a battle, one picked at random. */
export const CRAB_WARNINGS = [
  'So. You have called me. Choose your battle, little general. I will be waiting beneath it.',
  'I hear your drums from the deep. March out, and I will meet you on the field.',
  'North or South, it makes no difference. Every army I find, I eat.',
  'Go on. Pick a battlefield. I have already dug my way under it.',
  'Ah, a fresh recruit. You will taste of hardtack and bad decisions.',
  'The war can wait. I cannot. I am VERY hungry.',
  'Somewhere out there is a field with your name on it. And my claw on it.',
  'You have awakened the crab. There is no un-awakening the crab.',
];

/**
 * The crab's cameo when Get crabby is turned on outside a battle: the screen shakes, its portrait rises at the right
 * edge and it growls a warning in a speech box, to its boss music. A click, or ten seconds, sends it back down
 * and the title music returns.
 */
export function crabCameo(scene: Phaser.Scene) {
  const text = pick(CRAB_WARNINGS);
  sfx.play((s, t) => s.explosion(t));
  scene.cameras.main.shake(1200, 0.012);
  music.unlock();
  music.play('crab'); // its boss music while it is up
  const layer = scene.add.container(0, 0).setDepth(300);
  const size = 300;
  const fx = GAME_W - size / 2 - 20;
  const fy = GAME_H / 2 + 10;
  const face = scene.textures.exists(CRAB_FACE) ? scene.add.image(fx, GAME_H + size, CRAB_FACE).setScale(size / 256) : null;
  const w = 470;
  const h = 150;
  const bx = GAME_W - size - 20 - w;
  const by = fy - h / 2;
  const box = scene.add.container(0, 0).setAlpha(0);
  box.add(dialogPanel(scene, bx, by, w, h));
  box.add(plaque(scene, bx + 24, by, 'The Giant Enemy Crab', 'red', { size: 16 }));
  box.add(scene.add.text(bx + 28, by + 30, text, { ...lettering(18), color: INK, lineSpacing: 4 }).setWordWrapWidth(w - 56));
  // a click anywhere puts it away
  const shade = scene.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.35).setOrigin(0).setInteractive();
  layer.add([shade, box, ...(face ? [face] : [])]);
  let gone = false;
  const away = () => {
    if (gone) return;
    gone = true;
    sfx.hush();
    if (scene.sys.isActive()) music.play('title');
    if (face) scene.tweens.add({ targets: face, y: GAME_H + size, duration: 500, ease: 'Back.In' });
    scene.tweens.add({ targets: [box, shade], alpha: 0, duration: 400, onComplete: () => layer.destroy() });
  };
  shade.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    away();
  });
  scene.time.delayedCall(900, () => {
    if (face) scene.tweens.add({ targets: face, y: fy, duration: 800, ease: 'Back.Out' });
    scene.time.delayedCall(700, () => {
      if (gone) return;
      scene.tweens.add({ targets: box, alpha: 1, duration: 250 });
      sfx.speak(text, CRAB_VOICE);
    });
  });
  scene.time.delayedCall(10000, away);
}

/** What it says when it has wiped out the army, one picked at random. */
export const CRAB_TRIUMPH = [
  'Silence at last. The field is mine. Back to the deep I go... until your drums wake me again.',
  'No more drums. No more bugles. Only the sound of the tide, and one very full crab.',
  'History will forget your names. It will remember mine. It will remember CLAW.',
  'Neither North nor South. The winner is DOWN. Down in the deep, where I return.',
  'A fine battle. Delicious, even. Do call again.',
];

/** How it goes when it dies, one picked at random. */
export const CRAB_DYING = [
  'Impossible... I was... the giant... enemy... crab...',
  'You... fought together... I did not... plan for that...',
  'Tell the lobsters... I died... with my claws... on...',
  'The deep... calls me home... I will... return... in a sequel...',
  'Not... the weak point... how did you know... about the weak point...',
  'Butter... no... not the butter...',
];
