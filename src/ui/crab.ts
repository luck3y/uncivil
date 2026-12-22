import * as Phaser from 'phaser';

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

/** What it says as it comes up out of the ground. */
export const CRAB_RISING = 'From the deep places I come. Your little war is over. Now you fight ME.';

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
];

/** How it goes when it dies. */
export const CRAB_DYING = 'Impossible... I was... the giant... enemy... crab...';
