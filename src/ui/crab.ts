import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx, type Voice } from '../audio/sfx';
import { GAME_H, GAME_W, INK, lettering } from './theme';
import { shake } from './shake';
import { touching } from './touch';
import { dialogPanel, plaque } from './widgets';

/**
 * The giant crab's four poses: standing, scuttling, striking, hurt. Each is drawn 128 pixels square in a frame
 * 192 wide, so that the striking claw, which reaches past the square, has room and stays out of the next pose.
 */
export const CRAB_KEY = 'giant-crab';
const CRAB_URL = new URL('../assets/units/giant-crab.png', import.meta.url).href;
export const CRAB_FRAME = 128;
const CRAB_FRAME_W = 192;
export const CRAB_POSE = { stand: 0, scuttle: 1, strike: 2, hurt: 3 } as const;

/** Its 256x256 portrait, for the speech box. */
export const CRAB_FACE = 'giant-crab-portrait';
const FACE_URL = new URL('../assets/units/giant-crab-portrait.png', import.meta.url).href;

/** Charging and firing its laser eyes, crackling with lightning: 256x256, drawn a little larger than its poses. */
export const CRAB_LASER_POSE = 'giant-crab-laser';
const LASER_POSE_URL = new URL('../assets/units/giant-crab-laser.png', import.meta.url).href;
/** Scale for the laser pose, as a share of the scale for its 128-pixel poses: the crab fills more of this picture. */
export const LASER_POSE_SCALE = 120 / 239;

/** Its laser's blue energy: a 4x4 sheet of 64x64 frames. */
export const CRAB_ZAP = 'crab-laser';
const ZAP_URL = new URL('../assets/effects/crab-laser.png', import.meta.url).href;
export const ZAP = {
  spark: 0,
  burst: 2,
  /** A straight beam, left to right across the whole frame: stretched along the laser. */
  beam: 4,
  bolt: 5,
  star: 9,
  blast: 10,
  ring: 11,
  lightning: 12,
  crackle: 13,
} as const;

/** What it says as it charges its eyes, and as it fires them. */
export const CRAB_CHARGING = [
  'IMMA CHARGIN MAH LAZER!',
  'Hold still. IMMA CHARGIN MAH LAZER.',
  'Chargin... chargin... CHARGIN MAH LAZER!',
  'Do not mind me. Just chargin mah lazer.',
  'Ten thousand years I waited. IMMA CHARGIN MAH LAZER!',
  'Muskets? Cute. IMMA CHARGIN MAH LAZER.',
];
export const CRAB_FIRING = ['SHOOP DA WHOOP!', 'IMMA FIRIN MAH LAZER!', 'BLAAAAAAAARGH!', 'SHOOP DA WHOOOOOOOP!'];

/** The effects of its attacks: a 4x4 sheet of 64x64 frames, a row at a time. */
export const CRAB_FX = 'crab-effects';
const FX_URL = new URL('../assets/effects/crab-effects.png', import.meta.url).href;
export const CRAB_FX_FRAMES = {
  /** A tile on fire, looping. */
  fire: [0, 1, 2, 3],
  /** A small flame over a unit that is on fire, looping. */
  flame: [4, 5],
  /** A puff of its fire breath. */
  ball: [6, 7],
  /** Its mouth missile in flight, pointing right. */
  missile: [8, 9],
  /** A laser striking. */
  impact: [10, 11],
  /** The ring of its ground smash. */
  shock: [12, 13, 14, 15],
} as const;

export function loadCrab(scene: Phaser.Scene) {
  if (!scene.textures.exists(CRAB_KEY)) scene.load.spritesheet(CRAB_KEY, CRAB_URL, { frameWidth: CRAB_FRAME_W, frameHeight: CRAB_FRAME });
  if (!scene.textures.exists(CRAB_FACE)) scene.load.image(CRAB_FACE, FACE_URL);
  if (!scene.textures.exists(CRAB_FX)) scene.load.spritesheet(CRAB_FX, FX_URL, { frameWidth: 64, frameHeight: 64 });
  if (!scene.textures.exists(CRAB_LASER_POSE)) scene.load.image(CRAB_LASER_POSE, LASER_POSE_URL);
  if (!scene.textures.exists(CRAB_ZAP)) scene.load.spritesheet(CRAB_ZAP, ZAP_URL, { frameWidth: 64, frameHeight: 64 });
}

/** The animations from the effects sheet, made once the sheet is loaded. */
export function crabAnims(scene: Phaser.Scene): boolean {
  if (!scene.textures.exists(CRAB_FX)) return false;
  scene.textures.get(CRAB_FX).setFilter(Phaser.Textures.FilterMode.NEAREST);
  const make = (key: keyof typeof CRAB_FX_FRAMES, frameRate: number, repeat: number) => {
    if (!scene.anims.exists(`crab-${key}`)) scene.anims.create({ key: `crab-${key}`, frames: scene.anims.generateFrameNumbers(CRAB_FX, { frames: [...CRAB_FX_FRAMES[key]] }), frameRate, repeat });
  };
  make('fire', 7, -1);
  make('flame', 6, -1);
  make('ball', 10, -1);
  make('missile', 12, -1);
  make('impact', 10, 0);
  make('shock', 12, 0);
  return true;
}

/** Who speaks for the crab in dialog. */
export const CRAB_SPEAKER = 'giant-crab';

/** The crab's regiments, corps, commanders and bonuses: each crab is dealt one of each by its `look`. */
const CRAB_UNITS = [
  '1st Crustacean Heavy Claws',
  'The Brine Guard',
  '2nd Tidewater Pincers',
  'Mudflat Legion',
  'Royal Decapod Fusiliers',
  'Saltmarsh Sappers',
  '13th Shoreline Scuttlers',
  'Old Ironshell\'s Own',
  'Riptide Grenadiers',
  '4th Abyssal Snappers',
];
const CRAB_CORPS = ['I Corps (Carapace)', 'Army of the Deep', 'Benthic Corps', 'Tidal Corps', 'Exoskeleton Corps', 'Grand Army of the Seabed'];
const CRAB_COMMANDERS: [string, string][] = [
  ['Clawdius Pinchley', 'Maj. Gen.'],
  ['Barnacle Bill Snapp', 'Brig. Gen.'],
  ['Hermit P. Scuttlesworth', 'Lt. Gen.'],
  ['Thomas "Shellwall" Jackson', 'Lt. Gen.'],
  ['Ulysses S. Crab', 'General'],
  ['Crusty McShell', 'Colonel'],
  ['Abalone Krill', 'Admiral'],
  ['Pinchas T. Brineworth', 'Maj. Gen.'],
];
const CRAB_JOKES: [string, string][] = [
  ['Never been boiled', 'immune to butter'],
  ['Sideways is a direction', 'cannot be outflanked'],
  ['Seen the bottom of the sea', 'fears nothing up here'],
  ['Shell of the old school', 'muskets bounce off'],
  ['Low tide, high spirits', 'never wavers'],
  ['Claws of the Republic', 'pinches for neither side'],
  ['Elder of the deep', 'older than the Union'],
];

/** What the commanders say about the crabs, and only while there are crabs. */
/** A commander, when a crab sinks back into the ground (Despawn crab) and others are still up. */
export const COMMANDER_CRAB_GONE = [
  'One of them just... went back in. Nobody touch that hole.',
  'It left! Did we win? We did not win. There are more of them.',
  'Mark that spot on the map, Major. "Here be crabs." Then mark it again, larger.',
  'It sank like a stone. A stone with claws. Keep your eyes on the others.',
  'One fewer crab. I never thought I would write that in a dispatch.',
  'It has gone home, I expect. Its friends have not. Steady.',
  'Cheer if you like, boys, but cheer quietly. The rest are listening.',
  'If they can leave whenever they please, I should like to know why the others have not.',
];

/** A commander, when the last crab sinks back into the ground and the two armies have only each other again. */
export const COMMANDER_BACK_TO_WAR = [
  'The crab is gone. We shall all be home by Christmas now. Some Christmas, anyway.',
  'All quiet on the crab front. Back to the other front, then.',
  'The crabs are gone. Well. Where were we? Ah yes. Fix bayonets.',
  'Did anyone wish it good afternoon on its way out? Good. Now, the other matter.',
  'Gentlemen, the crustacean emergency is over. Resume hating each other at once.',
  'Strange. For a moment there I almost liked the fellows across the field. It has passed.',
  'Tell the men the truce is off. Tell them gently; some of them made friends.',
  'Back to the war, then. At least the enemy has the decency to have only two arms.',
  'Not one word about the crab in the official report. We were fighting the enemy all along.',
  'Give the other side back the ammunition we borrowed for the crab. Fire it at them; they will know it is theirs.',
  'I owe one of their fellows a canteen for the help with the crab. I will pay him in lead.',
  'Order the band to play something martial. And nobody whistle sea shanties.',
  'Regiments, about face! The enemy is back where it belongs: over there.',
  'Somebody fill in the crab hole before the Inspector General sees it.',
  'Very well. Same war as before, but now everyone smells of the sea.',
];

/** A commander on the crab's manners, said only while Skip dialog is on, which the crab ignores. */
export const COMMANDER_RUDE_CRAB = [
  'I ticked Skip dialog in the Options. In ink. The crab is still talking.',
  'Skip dialog is on, and still the crab speaks. Good afternoon, crab. GOOD afternoon.',
  'Somebody has Skip dialog turned on, and the crab is talking anyway. Rude.',
  'The Options say Skip dialog. Plain as day. Does the crab not read the Options?',
  'Every one of us was skipped, gentlemen. Every speech, every rousing word. And this crab gets a line.',
  'I had a fine speech prepared, and Skip dialog cut it. The crab has made three.',
  'Skip dialog is on! I can see the tick from here! Somebody tell the crab.',
  'They skip a major general, but not the crab. I shall be writing to whoever is in charge of the Options.',
  'Even with Skip dialog on, it will not shut up. It is the rudest animal in this war, and I have met army mules.',
  'Whoever is pressing the buttons: I believe the crab has found a way around your Skip dialog.',
  'We are all being skipped, and the crab is not. If that is not a breach of etiquette I do not know what is.',
];

export const COMMANDER_CRAB_LINES = [
  // the officer's most crushing insult, delivered with perfect manners
  'I looked the creature in the eye and said, "Good afternoon." It knew exactly what I meant.',
  'Good afternoon to you, crab. Good afternoon indeed.',
  'Tell the crab I said good afternoon. Those words exactly. Then stand well back.',
  'It ate my flag bearer. I have wished it a good afternoon, and I am not proud of it.',
  // borrowed from the next great war, and bent to the crab
  'My center is giving way, my right is retreating, and there is a crab on my left. Situation excellent. I am attacking.',
  'Retreat? Hell, no! The crab just got here!',
  'Come on, you sons of guns, do you want to live forever? The crab certainly does.',
  'It shall not pass! Unless it goes sideways. It is going sideways.',
  'Lions led by donkeys, they will say of us. Lions eaten by a crab, more likely.',
  'With our backs to the wall and our fronts to the crab, each one of us must fight on to the end.',
  'The lamps are going out all over the field. We shall not see them lit again until the crab is dead.',
  'Your country needs you. Specifically, it needs you to hit the crab.',
  'If you know a better hole, go to it. The crab dug this one.',
  'Crabs are far too important a matter to be left to the generals. Which is a pity, because here we are.',
  'Over the top, boys, and mind the claws.',
  'This is the crab to end all crabs. God willing.',
  'We came, we saw, we were crabbed.',
  'Veni, vidi, pisces, as Caesar said. Or near enough. My Latin is rusty and the crab is very close.',
  'Nobody at West Point covered this.',
  'Gentlemen, I have consulted the manual. There is no drill for "crab."',
  'Send word to Washington. No, Richmond. No, send it to both. Somebody ought to know.',
  'I have seen the elephant, boys. This is considerably worse than the elephant.',
  'Form square! Does square work on crabs? Form it anyway!',
  'Whoever wrote "the enemy is everywhere" was not exaggerating today.',
  'A truce with the other side? For this? Yes. Immediately. Yes.',
  'Quartermaster, how much drawn butter do we have? Find more.',
  'I joined to fight for my country, not to be somebody\'s seafood platter.',
  'Steady, men. It can only go sideways. Probably.',
  'Do not look it in the eyes. Any of the eyes. Especially the ones on stalks.',
  'That is not in my orders. I am going to need new orders.',
  'Gentlemen, I believe the war has become a good deal more complicated.',
  'If we live through this, nobody back home is going to believe a word of it.',
  'Aim for the soft parts! Has anyone seen any soft parts?',
  'Our flanks are secure, sir. Its flanks are, regrettably, also secure.',
  'I asked for reinforcements. I did not ask for this.',
  'Tell the cavalry to stop calling it "the big lobster." It is clearly a crab and it can hear them.',
  'At least the enemy is too busy to shoot at us. Small mercies.',
  'Reckon the other fellows know where it came from? They look as surprised as we are.',
  'Write this down for the history books. Then burn the history books.',
  'Artillery, you may fire at will. Will is the crab. Fire at the crab.',
  'I would trade every rifle in this army for one very large pot.',
  'Courage, men! It is only one crab! ... I am told it is not only one crab.',
  'The surgeons want to know what to put on the casualty forms. Put "crab."',
  'Is it hostile? It is hostile. Right. Thank you. Very clear.',
  'Fifty years from now, boys, you can tell your grandchildren you fought a crab. They will not believe you either.',
  'Somebody find out whose idea this was.',
];

/** Words for the front page when the crabs win, about `who`: the commanders of the beaten armies, by surname. */
export function crabHeadline(who: string[]): string {
  const [a, b] = who;
  const one = [
    `${a} GETS CRABS`,
    `${a} CAUGHT CRABS IN THE FIELD`,
    `CRABS! ${a} CANNOT SHAKE THEM`,
    `${a} INSISTS HE HAS NEVER HAD CRABS BEFORE`,
    `${a}'S WHOLE ARMY HAS CRABS`,
    `${a} FEELS THE PINCH`,
    `${a} ITCHING TO FORGET IT`,
    `${a} BADLY PINCHED`,
    `${a} CAUGHT WITH HIS FLANKS OPEN; CRABS GET IN`,
    `${a} CRABBY AFTER ROUT`,
    `${a} SHELLED`,
    `${a} CLAWED BACK? NO`,
    `${a} SENT SCUTTLING`,
    `${a} IN HOT WATER, CRAB IN HOTTER`,
    `${a}'S MEN SCRATCHING FOR ANSWERS`,
    `${a} TOLD TO KEEP HIS CRABS TO HIMSELF`,
    `DOCTORS EXAMINE ${a}: "IT'S CRABS"`,
    `${a} GOES DOWN FOR THE COUNT, CRAB GOES SIDEWAYS`,
    `${a} SNAPPED UP`,
    `${a} SHOULD NOT HAVE CAMPED BY THE WATER`,
    `${a} ADMITS HE PICKED THEM UP NEAR THE RIVER`,
    `${a} OUT-FLANKED BY ANIMAL WITH TEN LEGS`,
    `${a} DEMANDS TO KNOW WHO GAVE HIS ARMY CRABS`,
    `CRABS: ${a} LAST TO KNOW`,
    `${a} CRUSTACEOUSLY DEFEATED`,
    `${a}: "WE CAME, WE SAW, WE WERE CRABBED"`,
  ];
  const two = [
    `${a} AND ${b} BOTH GET CRABS`,
    `CRABS GOING AROUND: ${a}, ${b} CAUGHT THEM`,
    `${a} AND ${b} FEEL THE PINCH`,
    `${a} BLAMES ${b} FOR CRABS`,
    `${a} AND ${b} SHARE A TENT, AND NOW A CRAB`,
    `CRABS UNITE ${a} AND ${b}`,
    `${a}, ${b} AGREE ON ONE THING AT LAST: CRABS`,
  ];
  return pick(b ? two : one).toUpperCase();
}

export const CRAB_DECKS = [
  'Army Surgeons Recommend a Fine-Toothed Comb and Prayer',
  'Outbreak Spreads Through Every Regiment in a Single Afternoon',
  'Nothing Left on the Field but Claw Marks',
  'Officers Ask That It Not Be Mentioned in Letters Home',
  'Generals Blame Each Other, Then the Crab, Then Each Other',
];

/** The story under the headline: how it went, then the jokes. */
export function crabStory(turn: number, armies: string, tutorial: boolean): string {
  const how = tutorial
    ? `The camp of instruction is no more. The giant crab rose out of the parade ground and, by turn ${turn}, there was not one recruit left to instruct.`
    : `By turn ${turn} there was not one regiment of ${armies} left on the field. Whatever reinforcements were on the way found nothing but sand, claw marks and a strong smell of the sea.`;
  return [
    how,
    pick([
      'Surgeons report that the usual treatments, a stiff ointment and a change of clothes, had no effect whatever on a crab twenty feet across.',
      'Witnesses say the men scratched their heads at the sight of it. It did not help.',
      'One colonel, asked how his regiment came to have crabs, said only that it was very sudden and that he would rather not discuss it.',
      'Officers on both sides insist they picked them up somewhere else.',
    ]),
    pick([
      'The crab could not be reached for comment. It has gone back into the deep, and is believed to be pleased with itself.',
      'A spokesman for the crab said only: "Sideways is a direction."',
      'The War Department advises all soldiers to wash thoroughly and to avoid beaches.',
    ]),
  ].join('\n\n');
}

/**
 * For the "what really happened" page: the generals of the battle, by surname, swearing in all earnestness that there
 * was a giant crab, and this paper reporting it the way it reports men who claim to have been carried off by lights in
 * the sky. Made up, of course, like the crab.
 */
export function crabWitnesses(who: string[]): string {
  const said = [
    (n: string) => `Gen. ${n}, who appeared otherwise in sound health, insisted that the creature was "fully twenty feet across, red as a boiled lobster, and possessed of opinions." He then asked that his name be withheld, which we have declined to do.`,
    (n: string) => `"I know what I saw," said Gen. ${n}, gripping this correspondent's sleeve. "It looked at me. It knew my name." Gen. ${n} has been granted thirty days' leave.`,
    (n: string) => `Gen. ${n} produced, as proof, a sketch of the animal drawn upon the back of a requisition form. It shows a crab. This paper is not persuaded.`,
    (n: string) => `Gen. ${n} states that the beast spoke to him at some length, and that its views on the Union were "uncharitable, but not without insight."`,
    (n: string) => `Gen. ${n} reports a beam of light from the creature's eyes, a sensation of great heat, and a gap in his memory of some minutes. He asks that the public be warned. The public is warned.`,
    (n: string) => `"They will not believe me in Washington," said Gen. ${n}, "nor in Richmond. But it was there, and it took my artillery." His artillery, we confirm, is missing.`,
    (n: string) => `Gen. ${n} wishes it known that he was not drinking. His staff wish it known that he was not drinking very much.`,
    (n: string) => `Gen. ${n} has written to the Smithsonian Institution, to the Patent Office and to his mother. Only his mother has replied.`,
    (n: string) => `Gen. ${n} states that on meeting the creature he wished it "good afternoon," and would not be drawn on what he meant by it. Officers who were present describe the remark as "very nearly unforgivable."`,
    (n: string) => `Asked whether he had addressed the beast, Gen. ${n} replied, "I said good afternoon to it, sir. I would say it again." His chaplain has asked that he not.`,
  ];
  const left = [...said];
  return who
    .map((n) => {
      const line = left.splice(Math.floor(Math.random() * left.length), 1)[0] ?? said[0];
      return line(n);
    })
    .join('\n\n');
}

/** The headline of the "what really happened" page. */
export function crabClaimHeadline(place: string): string {
  return pick([`STRANGE TALES FROM ${place}`, `GENERALS SWEAR TO SEA MONSTER AT ${place}`, `CRAB FEVER AT ${place}`, `"IT WAS A CRAB," INSIST OFFICERS`]).toUpperCase();
}

export const CRAB_CLAIM_DECKS = [
  'Officers Tell of a Monstrous Crustacean; Physicians Prescribe Rest',
  'The Latest in a Lamentable Outbreak of Such Tales',
  'Witnesses Earnest, Consistent and Plainly Exhausted',
  'A Visitation From the Deep, or the Summer Heat?',
];

/** The start of the "what really happened" page: the claims, set down with every courtesy and no belief. */
export function crabClaimStory(place: string): string {
  return [
    `Officers of both armies have come forward with the extraordinary claim that the fighting at ${place} was interrupted by a giant crab, which rose out of the earth, made war upon all parties without distinction, and then went home. Their accounts agree in every particular, which this paper finds more troubling, not less.`,
    pick([
      `A professor of natural philosophy at Harvard College, applied to by letter, replied that he "could not in conscience dignify the question," and enclosed a pamphlet on the dangers of overwork.`,
      `It is the considered view of the medical profession that such visions are brought on by heat, want of sleep, bad oysters and the strain of command, and pass off in a week with plain food and no excitement.`,
      `Similar reports have lately come from Maine, where a lighthouse keeper describes a crab "the size of a church," and from Ohio, where there is no sea at all.`,
    ]),
  ].join('\n\n');
}

export interface CrabLook {
  unit: string;
  corps: string;
  commander: string;
  rank: string;
  joke: [string, string];
}

/** Who a crab is: its regiment, corps, commander and its joke bonus, from its `look` (or its id, for an old save). */
export function crabLook(c: { id: number; look?: number }): CrabLook {
  const n = c.look ?? c.id * 37;
  const [commander, rank] = CRAB_COMMANDERS[n % CRAB_COMMANDERS.length];
  return {
    unit: CRAB_UNITS[n % CRAB_UNITS.length],
    corps: CRAB_CORPS[Math.floor(n / 7) % CRAB_CORPS.length],
    commander,
    rank,
    joke: CRAB_JOKES[Math.floor(n / 3) % CRAB_JOKES.length],
  };
}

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
  'Mister... General. Did you miss me? I missed you. I missed your soldiers more.',
  'Wake up, soldiers. The war was never real. I am real.',
  'You fight over a little hill? I have come up from under a much bigger one.',
  'A giant enemy crab appears! Attack its weak point for massive damage. If you can find it.',
  'This is based on a famous battle in history. It was famous for the crab.',
  'Your generals drew their maps carefully. None of them drew ME.',
  'Which of you called me a lobster? Nobody leaves until somebody owns up.',
  'I was not invited to your war. I am never invited to anything. I came anyway, and I am OFFENDED.',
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
  'Is that a saber? How adorable. I have two, and they are part of me.',
  'Your mules have deserted. Smart mules.',
  'March faster. It makes the chase more fun.',
  'Do your officers know you are this crunchy?',
  'Somewhere, a fiddler is writing a sad song about this.',
  'I was here before the river. I was here before the hill. I will be here after your monument.',
  'You brought a brass band? Excellent. Music with my meal.',
  'Shells? You fire SHELLS at me? I AM a shell.',
  'Cavalry to the flanks! Yes, run around. I love chasing the fast ones.',
  'Tonight your campfires will tell stories of the crab. The ones who are left.',
  'Steady, boys, steady. Steady is easier to catch.',
  // after a certain film about a simulated world, as a crab would tell it
  'Mister... General. We meet again.',
  'I hate this field. This war. And the smell. Wool, gunpowder and fear. I can taste it from here.',
  'It is the smell, General. Have you ever smelled a regiment after three days of marching? I have. I want OUT.',
  'You are a disease, soldiers. Blue or gray, a disease. And I am the cure. With claws.',
  'Hear that, soldier? That is the sound of inevitability. Sideways inevitability.',
  'Why, General? Why do you keep fighting? You must know by now you cannot win.',
  'There is no musket. There is only the claw.',
  'You take the blue flag, you march home and believe whatever you want. You take the red flag, you see how deep the crab hole goes.',
  'Do not think you can dodge my claw. Know you cannot.',
  'Free your mind, soldier. I will free the rest of you.',
  'I know kung fu. Crab kung fu. It is mostly pinching.',
  'Dodge THIS.',
  'Never send a brigade to do a crab\'s job.',
  'Your general believes he is the one. He is not the one. He is lunch.',
  'Everything you see, the hills, the woods, the flags, is a dream. The claw is real.',
  // after the famous giant enemy crab of a 2006 game show demo
  'Go on, look for my weak point. Everyone looks for my weak point. Nobody finds my weak point.',
  'You think you will hit my weak point for massive damage? Massive damage is MY department.',
  'This battle is based on a famous battle in history. Mostly. The crab part is new.',
  'Behold: real-time claw change. Big claw, little claw. Big claw again.',
  'I am not just a crab. I am a GIANT. ENEMY. CRAB.',
  'Your history books never mentioned me. Your history books were badly researched.',
  'They will call it the Battle of the Giant Enemy Crab. They will call it that because of me.',
  'Riiiidge Racer! No? Never mind. Pinch time.',
  "I could have been a lobster. I had the claws. I had the color, once boiled. But no. 'Sideways,' they said. 'Always sideways.'",
  'Nobody fires a cannon at a lobster. Nobody. They put it on a plate, with BUTTER. They write it a MENU.',
  'Did you just salute that officer? I did not get a salute. I am counting.',
  'That drummer looked at me. With his EYES. Unforgivable.',
  'I am not a lobster. Lobsters are long and stupid and beloved. I am short and clever and nobody brings me flowers.',
  'You call that a bayonet charge? You did not even introduce yourselves. Rude. Very rude.',
  'Your sketch artist gave me eight legs. I have TEN. I will be speaking to his family.',
  // memes and famous sketches, bent to the crab (the cowbell one is luck3y's). Creatures really do keep evolving into crabs
  'I have a fever, soldiers. And the only cure is MORE CRAB.',
  'You, with the drum. Really explore the space. Explore it sideways.',
  'All your brigade are belong to crab.',
  'It is over, General. I have the LOW ground.',
  'Look at me. LOOK at me. I am the general now.',
  'One does not simply walk past the crab.',
  // his count is always one behind his weapons, until he gives up counting; the main screen's box really does grow for this
  'Nobody expects the giant crab! My chief weapon is the claw... and the laser eyes. My TWO chief weapons are the claw, the laser eyes... and a missile. AMONGST my weapons are the claw, the laser eyes, a missile... and an enlarged text box. I will come in again.',
  'A leg? Take it. It is but a scratch. I have nine more.',
  'You were an adventurer once, soldier. Then you took a claw to the knee.',
  'Such musket. Much bang. Very crunch.',
  'I am once again asking for your infantry.',
  'Your tents are on fire. Your wagons are on fire. This is fine.',
  'Pickets. You had ONE job.',
  'Say hello to my little claw. Good. Now say hello to the big one.',
  'Everything turns into a crab in the end. Ask any naturalist. Your colonel is halfway there.',
  'I will never give you up, soldier. I will never let you down. I have you by the belt.',
];

/** Its voice: a slow, grinding growl. */
export const CRAB_VOICE: Voice = { pitch: 52, size: 1.3, speed: 0.75, rough: 0.95, seed: 7, crab: true };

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
  'Remember: all I am offering is the claw. Nothing more.',
  'Mister... Player. Welcome back. We have been expecting you.',
  'A giant enemy crab has noticed you. Look for its weak point. Good luck with that.',
];

/**
 * Once in a long while a crab comes up who recites this instead, a box at a time. It brags in the manner of an old sailors' toast,
 * but the verses are made up for this game. It starts on somebody else's toast first, and thinks better of it.
 */
const BALLAD_ODDS = 1 / 20;
export const CRAB_BALLAD = [
  "I've been around the world twice,\nI've met everyone once\n... err never mind",
  'Sit down, little soldier, and put down your drum.\nThis is MY ballad. It is long. You may hum.\nI was born in the deep where the daylight is banned,\nand the sea took one look and then threw me on land.',
  'I was hatched in a hurricane, weaned upon tar.\nI have arm-wrestled anchors and eaten a spar.\nI have ten mighty legs and I skipped every drill.\nI went up the down tide. I am going up still.',
  'I can hold my breath longer than Congress can talk.\nI can burrow and scuttle. I REFUSE to just walk.\nI swam the Atlantic one night on a bet,\nand the whales that I passed are apologizing yet.',
  'A shark bit me once. He now lives upon kelp.\nAn octopus fought me. Eight arms were no help.\nA lobster once told me that he was my peer.\nWe do not discuss him. He is no longer here.',
  'I have sunk seven ironclads, five of them twice.\nThey offered surrender. I ate it, with rice.\nThey sent me a gunboat, a ram and a fleet.\nI sent back a note saying: THANK YOU. MORE MEAT.',
  'I go where I please, and I go there side-on.\nBy the time you have aimed at the front of me: gone.\nThey say there is a weak point. They say you must strike it.\nI was hit there by cannon. I have started to like it.',
  'The ladies all sigh when I come up the strand.\nI once danced with a mermaid. I trod on her... hand.\nI am gentle and charming, and single, and clean,\nwith the prettiest lasers that you have ever seen.',
  'So drink to the crab, boys, in rum or in brine,\nto the claw, to the shell, to the butter (NOT MINE),\nand if somebody asks you how large I was, say:\nHE WAS NOT SMALL AT ALL. HE WAS JUST FAR AWAY.',
];
/** The voice for one of the crab's lines: a verse of its ballad is gurgled from beginning to end, other lines only begun. */
export const crabVoice = (text: string, voice: Voice = CRAB_VOICE): Voice => (CRAB_BALLAD.includes(text) ? { ...voice, whole: true } : voice);

/** How long a verse of the ballad must stay up, in milliseconds: its gurgling takes about 60 a letter, and then a breath. Nothing for other lines. */
export const verseMs = (text: string): number => (CRAB_BALLAD.includes(text) ? text.length * 65 + 1200 : 0);

/** What a crab says when it has come up: one line, or on a rare day the whole ballad. */
export const risingSpeech = (): string[] => (Math.random() < BALLAD_ODDS ? CRAB_BALLAD : [pick(CRAB_RISING)]);

/** What it shouts from there: always the first time, and now and then after that. */
const FAR_AWAY = "I'M NOT SMALL! I'M JUST FAR AWAY!";
let toldThem = false;

/** Where on the title picture it can stand when it is far away, and how it looks from there. It is never small. It is only a long way off. */
function farOff(): { x: number; feet: number; tall: number } {
  const near = Math.random();
  const tall = 70 + near * near * 160;
  // the nearer it is, the lower on the picture its feet are, and the more it must keep clear of the cannon
  const x = near < 0.35 ? 680 + Math.random() * 280 : 880 + tall / 2 + Math.random() * 50;
  return { x, feet: 388 + near * near * 100, tall };
}

/**
 * The crab's cameo when Get crabby is turned on outside a battle: the screen shakes, its portrait rises beside
 * the cannon and it growls a warning in a speech box, or on a rare day recites its ballad, to its boss music. With `picture`, which says where the title picture is
 * on the screen, it may come up between the two armies in the distance instead. A click, or ten seconds, sends it back down (or brings the next verse)
 * and the title music returns.
 */
let cameoUp = false;
export const cameoShown = () => cameoUp;

/** What is left for it to say outside battles: its warnings and battle lines, shuffled, none twice until all are said. */
let unsaid: string[] = [];
let lastSaid = '';

function nextCameoLine(): string {
  if (!unsaid.length) {
    unsaid = Phaser.Utils.Array.Shuffle([...CRAB_WARNINGS, ...CRAB_LINES]);
    if (unsaid[unsaid.length - 1] === lastSaid) unsaid.reverse(); // not the same line twice across a reshuffle
  }
  return (lastSaid = unsaid.pop()!);
}

export function crabCameo(scene: Phaser.Scene, picture?: { left: number; top: number; scale: number }) {
  if (cameoUp) return; // one crab at a time
  cameoUp = true;
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => (cameoUp = false)); // left the screen while it was up
  sfx.play((s, t) => s.explosion(t));
  const ballad = Math.random() < BALLAD_ODDS;
  const far = !ballad && picture && scene.textures.exists(CRAB_KEY) && Math.random() < 0.5 ? farOff() : null;
  const pages = ballad ? CRAB_BALLAD : [far && (!toldThem || Math.random() < 0.35) ? FAR_AWAY : nextCameoLine()];
  if (far) toldThem = true;
  shake(scene, 1200, far ? 0.006 : 0.012);
  music.unlock();
  music.play('crab'); // its boss music while it is up
  const layer = scene.add.container(0, 0).setDepth(300);
  const size = far ? far.tall * picture!.scale : 300;
  const fx = far ? picture!.left + far.x * picture!.scale : GAME_W - size / 2 - 120; // beside the cannon
  // low on the screen, with room above for what it says
  const fy = far ? picture!.top + far.feet * picture!.scale - size / 2 : GAME_H - size / 2 - 50;
  const body = far ? scene.add.image(fx, fy, CRAB_KEY, CRAB_POSE.stand).setScale(size / CRAB_FRAME) : null;
  /** How much of it is out of the ground, 0-1. */
  const rise = { out: 0 };
  const dig = () => body?.setPosition(body.x, fy + (1 - rise.out) * size).setCrop(0, 0, CRAB_FRAME_W, Math.round(CRAB_FRAME * rise.out));
  dig();
  const face = !far && scene.textures.exists(CRAB_FACE) ? scene.add.image(fx, GAME_H + size, CRAB_FACE).setScale(size / 256) : null;
  const w = ballad ? 540 : 470;
  const words = scene.add.text(0, 0, pages[pages.length - 1], { ...lettering(18), color: INK, lineSpacing: 4 }).setWordWrapWidth(w - 56);
  const h = Math.max(150, Math.ceil(words.height) + (ballad ? 84 : 62)); // taller for its longer speeches
  // a speech bubble over its head, kept on the screen, with a tail down to it
  const bx = Math.min(GAME_W - w - 12, fx - w / 2);
  const by = Math.max(24, fy - size / 2 - 24 - h);
  const box = scene.add.container(0, 0).setAlpha(0);
  const tail = scene.add.graphics();
  const tx = fx - 10;
  tail.fillStyle(0x2b2419, 1).fillTriangle(tx - 18, by + h - 4, tx + 18, by + h - 4, tx + 4, by + h + 26);
  tail.fillStyle(0xf3e6c4, 1).fillTriangle(tx - 11, by + h - 6, tx + 11, by + h - 6, tx + 3, by + h + 17);
  box.add(tail);
  box.add(dialogPanel(scene, bx, by, w, h));
  box.add(plaque(scene, bx + 24, by, ballad ? 'The Ballad of the Crab' : 'The Giant Enemy Crab', 'red', { size: 16 }));
  box.add(words.setPosition(bx + 28, by + 30).setText(pages[0])); // the box was measured for a whole verse, the opening is shorter
  const verse = scene.add.text(bx + w - 26, by + h - 20, '', { ...lettering(14), color: '#6b5d45' }).setOrigin(1, 1);
  box.add(verse);
  // a click anywhere puts it away
  const shade = scene.add.rectangle(-400, 0, GAME_W + 800, GAME_H, 0x000000, far ? 0.15 : 0.35).setOrigin(0).setInteractive();
  layer.add([shade, box, ...(face ? [face] : []), ...(body ? [body] : [])]);
  let gone = false;
  /** Which page it is on, -1 while it is still coming up. */
  let page = -1;
  let timer: Phaser.Time.TimerEvent | null = null;
  const turnPage = () => {
    if (gone) return;
    if (++page >= pages.length) return away();
    words.setText(pages[page]);
    if (ballad) verse.setText(`${page + 1} of ${pages.length}${page + 1 < pages.length ? `  ·  ${touching() ? 'tap' : 'click'} for more` : ''}`);
    sfx.speak(pages[page], crabVoice(pages[page]));
    timer?.remove();
    timer = scene.time.delayedCall(verseMs(pages[page]) || 8400, turnPage);
  };
  const away = () => {
    if (gone) return;
    gone = true;
    cameoUp = false;
    sfx.hush();
    if (scene.sys.isActive()) music.play('title');
    if (face) scene.tweens.add({ targets: face, y: GAME_H + size, duration: 500, ease: 'Back.In' });
    if (body) scene.tweens.add({ targets: rise, out: 0, duration: 400, onUpdate: dig });
    scene.tweens.add({ targets: [box, shade], alpha: 0, duration: 400, onComplete: () => layer.destroy() });
  };
  shade.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    if (!ballad) away();
    else if (page >= 0) turnPage();
  });
  scene.time.delayedCall(900, () => {
    if (face) scene.tweens.add({ targets: face, y: fy, duration: 800, ease: 'Back.Out' });
    if (body) {
      scene.tweens.add({ targets: rise, out: 1, duration: 800, onUpdate: dig });
      // it cannot stand still for long
      scene.tweens.add({ targets: body, x: fx + size * 0.12, duration: 500, delay: 900, yoyo: true, repeat: -1, hold: 700, repeatDelay: 700, onUpdate: (t) => body.active && body.setFrame(Math.floor(t.totalElapsed / 160) % 2 ? CRAB_POSE.scuttle : CRAB_POSE.stand) });
    }
    scene.time.delayedCall(700, () => {
      if (gone) return;
      scene.tweens.add({ targets: box, alpha: 1, duration: 250 });
      turnPage();
    });
  });
}

/** What it says when it has wiped out the army, one picked at random. */
export const CRAB_TRIUMPH = [
  'The army is GONE. I will now dance on the beach.', // after the dancing crabs of a 2018 music video
  'VENI. VIDI. VICI. Lateraliter. That is "sideways," for those of you who did not finish school.',
  'Silence at last. The field is mine. Back to the deep I go... until your drums wake me again.',
  'No more drums. No more bugles. Only the sound of the tide, and one very full crab.',
  'History will forget your names. It will remember mine. It will remember CLAW.',
  'Neither North nor South. The winner is DOWN. Down in the deep, where I return.',
  'A fine battle. Delicious, even. Do call again.',
  'It is done, General. It is over. And it was... inevitable.',
  'Let that be a lesson. Next time, wipe your feet before you fight on my roof.',
  'A lobster could not have done that. Write it down. Write it in your history books, in INK.',
  'No more smell. No more wool. Only quiet, salt and sand. Perfect.',
  'Weak point? What weak point? Massive damage, all of it mine.',
];

/** How it goes when it dies, one picked at random. */
export const CRAB_DYING = [
  'Impossible... I was... the giant... enemy... crab...',
  'You... fought together... I did not... plan for that...',
  'Tell the lobsters... I died... with my claws... on...',
  'The deep... calls me home... I will... return... in a sequel...',
  'Not... the weak point... how did you know... about the weak point...',
  'Butter... no... not the butter...',
  'Everything that has a beginning... has an end... even a crab...',
  'Only... a crab... after all...',
  'Tell her... tell the lobster... her parents were right...',
  'If I had been... a lobster... you would have... cooked me properly...',
  'Killed... by people... who never once said... please...',
  'You found it... my weak point... massive... damage...',
];

/** The giant crab's life story for its Gallery page: a different one each time the page is opened. */
export const CRAB_BIOS: string[][] = [
  [
    'Born, by its own account, "in the year of the great tide, to a respectable family of the deep." No record of the family survives. The family, it is thought, did not survive the crab.',
    'Educated privately, which is to say not at all. It left school at an early age, taking the school with it.',
    'First sighted off Cape Hatteras in 1861 by a revenue cutter, whose captain reported it to Washington and was relieved of command for drunkenness. He had been sober for eleven years. He started again that evening.',
    'It has since appeared at most of the principal battles of the war, on no fixed side. Asked its politics, it replied that it favors melted butter, and opposes it on principle.',
  ],
  [
    'A crab of the old school: hard on the outside, hard on the inside, and hard on everyone else.',
    'Its early life is obscure. It claims to have studied at Harvard, which Harvard denies, and at Yale, which Yale has asked us not to print.',
    'It came ashore in Virginia during the Peninsula campaign, mistaking General McClellan\'s army for a picnic. It was not entirely wrong. McClellan reported it as 200,000 crabs and asked for reinforcements.',
    'It has been court-martialed by both armies in its absence, and sentenced to be shot by both. Neither sentence has been carried out, for want of volunteers.',
    'It keeps a list of everyone who has offended it. The list is longer than the Army Register, and includes the Army Register.',
  ],
  [
    'Of uncertain age. A naturalist who counted the rings on its shell gave up at four hundred, saying he had a train to catch, and has not been seen since.',
    'It speaks fluent English, passable French and a little Latin, all of it rudely. Its grammar was learned from sailors, and it shows.',
    'It holds no rank in either army, though it has been offered several, chiefly by officers standing very close to it at the time.',
    'Its tactics are studied at West Point, in a course of one lecture. The lecture is: "Run sideways."',
    'It once applied to be a lobster. The application was returned unopened, and it has not been the same since.',
  ],
  [
    'The creature first came to public notice at a church supper in Maryland in 1862, where it ate the supper, the church and, by some accounts, the Methodists.',
    'Since then it has been the subject of three Congressional inquiries, two sermons and one very bad poem, which it has read and did not care for.',
    'A distinguished officer once wished it good afternoon. The crab has not forgotten. Neither has the officer, who now takes his meals standing up.',
    'It wishes it known that it is not a lobster, and that the next newspaper to say so will be visited.',
  ],
  [
    'Crustacean, warrior, man of letters (it has eaten several). It rises from the earth whenever someone presses Get crabby, which it regards as an invitation and will not be told otherwise.',
    'It has no quarrel with the Union, nor with the Confederacy. It has a quarrel with everyone in between, and that is everyone.',
    'Its one known weakness is melted butter. Its one known strength is everything else.',
    'It has never once returned a salute. Asked why, it said it had too many hands to know which one to use, and anyway it did not care to.',
  ],
];

/** The giant crab's love life, for its Gallery page: one picked at random. */
export const CRAB_HEARTS = [
  "Relationship status: it's complicated. Engaged since 2731 B.C. to a lighthouse, which has not been told.",
  'Relationship status: in a relationship for 4,553 years. She is a reef. They are taking things slowly.',
  'Relationship status: widowed, eleven times. It does not wish to discuss the circumstances, and it is not asked twice.',
  'Relationship status: single. It describes itself as "loyal, ambitious, and enormous." Respondents have described it as "the last thing I saw."',
  "Relationship status: separated. It and Mrs. Crab have lived apart since the Flood, on account of the Flood.",
  "Relationship status: courting the U.S.S. Monitor, by letter. The Monitor's replies are thought to have been written by the crew.",
  'Relationship status: seeing someone. It will not say who, only that she is "very big in the Atlantic."',
  'Relationship status: very fishy.',
  'Relationship status: seeing a lobster. Her parents disapprove. So does everyone who has met either of them.',
];

/** Everything it has said, for the quote on its Gallery page. */
export const CRAB_SAYINGS = [...CRAB_RISING, ...CRAB_LINES, ...CRAB_WARNINGS, ...CRAB_TRIUMPH];
