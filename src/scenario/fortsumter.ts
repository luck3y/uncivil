// Fort Sumter, April 12-13, 1861: the first battle of the war.
//
// One tile is very roughly 400 yards, and north is up. The harbor is squeezed to bring the batteries within range of each other. A Union
// unit is a gun crew or a party of men; a Confederate one is a battery. Strength stands for walls, guns and shelter, not for men: in 34 hours
// of real bombardment nobody on either side was killed by the enemy, so the game counts no casualties here. The two crews were really
// shifts of both companies, taking turns at six guns.
//
// Real, or told by those who were there: "I shall await the first shot, and if you do not batter us to pieces, we shall be starved out in a
// few days"; Captain James's offer of the first shot to Pryor, and his "I could not fire the first gun of the war"; Doubleday's shot at the Iron Battery, which bounced off; breakfast, of pork and water, before
// firing back; cartridge bags sewn out of the major's socks; the rain that put the fires out; barrels of powder thrown in the harbor, which
// floated back; the Confederates cheering the fort whenever it fired again; Hall's running through the fire for the flag, which cost him his eyebrows for good; Wigfall rowing over without telling anyone, with a handkerchief
// on his sword, and his "You have defended your flag nobly, Sir"; that Anderson had taught Beauregard artillery; and the ships outside
// the bar, which the fort could see. The rest is made up. So is the ships' coming in: they never did.
//
// There are jokes here about generals, politicians and socks. There are none about Daniel Hough and Edward Galloway, who were killed by an
// accident during the salute on the 14th.
//
// Main sources: Wikipedia's "Battle of Fort Sumter" and "Floating Battery of Charleston Harbor", and the National Park Service.
//
// Map legend:  .=sand and fields  f=woods  t=Charleston  o=house  w=harbor  W=fort wall or battery

import type { DialogLine, GameState, Scenario } from '../engine/types';
import { FORT_SUMTER_HISTORY } from './fortsumterHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);

/** Whether the bread got through: it came in Fox's ships, if they had come yet and were not both sunk. */
function bread(s: GameState): DialogLine[] {
  if (!s.firedEvents.has('ships'))
    return [
      { speaker: 'anderson', text: 'The flag is still up, gentlemen, and the Confederate guns are quiet. Is there any sign of the relief ships?', to: 'doubleday' },
      { speaker: 'doubleday', text: 'Not yet, sir. There is still plenty of salt pork.', to: 'anderson' },
    ];
  if (!unit(s, 'u_pawnee') && !unit(s, 'u_lane'))
    return [
      { speaker: 'anderson', text: 'The flag is still up, Mr. Fox. We were hoping that you had brought bread.', to: 'gvfox' },
      { speaker: 'gvfox', text: 'I did, Major. The sailors are safely ashore. The bread is at the bottom of the harbor, with both of my warships.', to: 'anderson' },
    ];
  return [
    { speaker: 'anderson', text: 'The flag is still up, Mr. Fox. We should like some bread.', to: 'gvfox' },
    { speaker: 'gvfox', text: 'I have brought it a long way, Major. I am afraid that it is no longer new.', to: 'anderson' },
  ];
}

export const FORT_SUMTER: Scenario = {
  id: 'fort-sumter-1861',
  title: 'Fort Sumter',
  date: 'April 12-13, 1861',
  blurb:
    'Major Robert Anderson has 85 soldiers, food for three days, and a half-finished fort in the middle of Charleston Harbor. General Beauregard, once his student, has guns all the way around it. ' +
    'Relief ships are on the way. It is half past four in the morning.',
  history: FORT_SUMTER_HISTORY,
  terrainNames: { water: 'Charleston Harbor', town: 'Charleston', fort: 'Walls', plain: 'Open ground' },
  width: 22,
  height: 15,
  map: [
    'ttt..fwwwf..f.wwwf..f.',
    'tt..fwwww..W.wwwwwf..f',
    't..fwwwwwwwwwwwwwf.o.f',
    '..fwwwwwwwwwwwwW.W....',
    '.wwwwwwwwwwwwwww......',
    'wwwwwwwwwWWWWWwwwwwwww',
    'fwwwwwwwwW...Wwwwwwwww',
    'f.wwwwwwwW...Wwwwwwwww',
    '..f.WwwwwWWWWWwwwwwwww',
    'f..f.wwwwwwwwwwwwwwwww',
    '.f..wwwwwwwwwwwwwwwwww',
    '...f.wwwwwwwwwwwwwwwww',
    'f..f.wwwwwW.Wwwwwwwwww',
    '.f..wwwwf..f..fwwwwwww',
    'f..fwwww..f..f..wwwwww',
  ],
  onlySide: 'union',
  fortSumter: { x: 9, y: 5 },
  coast: true,
  labels: [
    { text: 'Charleston', x: 1.2, y: 1, area: [[0, 0, 2, 2, 't']] },
    { text: 'Mount Pleasant', x: 10.6, y: 0, area: [[9, 0, 13, 1, '.fW']] },
    { text: 'Fort Moultrie', x: 15, y: 2.2, area: [[15, 3, 15, 3]] },
    { text: "Sullivan's Island", x: 19.4, y: 1, area: [[15, 0, 21, 4, '.foW']] },
    { text: 'Fort Sumter', aka: ['the fort'], x: 7.4, y: 7, area: [[9, 5, 13, 8]] },
    { text: 'Fort Johnson', x: 2.4, y: 7.4, area: [[4, 8, 4, 8]] },
    { text: 'James Island', x: 1.6, y: 11, area: [[0, 6, 4, 14, '.fW']] },
    { text: 'Cummings Point', x: 13.8, y: 12, area: [[10, 12, 12, 12]] },
    { text: 'Morris Island', x: 11.4, y: 14, area: [[8, 12, 15, 14, '.fW']] },
  ],
  firstSide: 'confederate',
  turnLimit: 10,
  turnLimitWinner: 'union',
  nights: [6],
  // the shower that the fort saw the ships in, the stormy night after it, and the next morning
  skies: { 5: 'rain', 6: 'storm', 7: 'clear' },
  nightfall: "Dark at last. Fox's boats come in under it with food, powder and 200 men. Fort Sumter holds.",
  routThreshold: { union: 0.35, confederate: 0.3 },
  broken: { union: 'The guns of Fort Sumter are silent. Major Anderson lowers his flag.', confederate: "Beauregard's batteries are too badly damaged to go on." },
  bloodless: true,
  dark: { until: 1, cut: 0.4 },
  armor: { u_doubleday: 0.64, u_seymour: 0.64, u_davis: 0.64, u_foster: 0.54, u_hall: 0.54, c_iron: 0.35, c_floating: 0.35 },
  armorName: 'Behind brick, sand or iron',
  aground: ['c_floating'],
  // in a fight to the end, two batteries out of the fort's reach start nearer to it
  cutOff: { c_johnson: { x: 11, y: 12 }, c_mortars: { x: 16, y: 4 } },
  powder: { side: 'union', shots: 24 },
  barracks: {
    side: 'union',
    tiles: [{ x: 10, y: 6 }, { x: 11, y: 6 }, { x: 12, y: 6 }, { x: 10, y: 7 }, { x: 11, y: 7 }, { x: 12, y: 7 }],
    hotShot: { c_moultrie: 1, c_floating: 0.7, c_trapier: 0.7, c_iron: 0.7, c_mortars: 0.7, c_pleasant: 0.6, c_johnson: 0.6 },
    heat: 8,
    spreads: 3,
    lose: 5,
    lost: 'The fire has reached the powder magazine. Major Anderson gives up the fort.',
    rain: 5,
  },
  objectives: [],

  units: [
    // inside the fort
    { id: 'u_doubleday', side: 'union', type: 'artillery', name: 'First Shift', leader: 'Capt. Abner Doubleday', x: 10, y: 8 },
    { id: 'u_seymour', side: 'union', type: 'artillery', name: 'Second Shift', leader: 'Capt. Truman Seymour', x: 13, y: 6 },
    { id: 'u_davis', side: 'union', type: 'artillery', name: 'Third Shift', leader: '1st Lt. Jefferson C. Davis', x: 12, y: 5, hp: 80, under: 'only a few dozen men for the guns' },
    { id: 'u_foster', side: 'union', type: 'engineer', name: "Foster's Workmen", leader: 'Capt. John G. Foster', x: 10, y: 7, hp: 80, under: 'workmen, not soldiers' },
    { id: 'u_hall', side: 'union', type: 'engineer', name: 'Fire Party', leader: '2nd Lt. Norman J. Hall', x: 12, y: 7, hp: 60 },
    // around it
    { id: 'c_johnson', side: 'confederate', type: 'mortar', name: 'Fort Johnson', leader: 'Capt. George S. James', x: 4, y: 8, hp: 80 },
    { id: 'c_moultrie', side: 'confederate', type: 'artillery', name: 'Fort Moultrie', leader: 'Lt. Col. Roswell S. Ripley', x: 15, y: 3 },
    { id: 'c_mortars', side: 'confederate', type: 'mortar', name: "Sullivan's Island Mortars", leader: 'Capt. James H. Hallonquist', x: 17, y: 3, hp: 80 },
    { id: 'c_floating', side: 'confederate', type: 'ironclad', name: 'Floating Battery', leader: 'Capt. John R. Hamilton', x: 14, y: 3, hp: 60, under: 'a raft with a few guns' },
    { id: 'c_pleasant', side: 'confederate', type: 'mortar', name: 'Mount Pleasant Battery', leader: 'Capt. Robert Martin', x: 11, y: 1, hp: 50 },
    { id: 'c_iron', side: 'confederate', type: 'artillery', name: 'Iron Battery', leader: 'Maj. Peter F. Stevens', x: 10, y: 12, hp: 90, under: 'only three guns' },
    { id: 'c_trapier', side: 'confederate', type: 'mortar', name: 'Trapier Battery', leader: 'Capt. J. Gadsden King', x: 12, y: 12, hp: 80 },
  ],
  reinforcements: [
    {
      turn: 5,
      side: 'union',
      from: 'east',
      units: [
        { id: 'u_pawnee', side: 'union', type: 'gunboat', name: 'USS Pawnee', leader: 'Cmdr. Stephen C. Rowan', x: 21, y: 8, hp: 80 },
        { id: 'u_lane', side: 'union', type: 'gunboat', name: 'Harriet Lane', leader: 'Capt. John Faunce', x: 21, y: 10, hp: 60 },
      ],
    },
  ],

  characters: [
    { id: 'anderson', name: 'Robert Anderson', title: 'Maj., commanding Fort Sumter', side: 'union', at: 'u_seymour' },
    { id: 'doubleday', name: 'Abner Doubleday', title: 'Capt., Company E, 1st U.S. Artillery', side: 'union', units: ['u_doubleday'] },
    { id: 'seymour', name: 'Truman Seymour', title: 'Capt., Company H, 1st U.S. Artillery', side: 'union', units: ['u_seymour'] },
    { id: 'jcdavis', name: 'Jefferson C. Davis', title: '1st Lt., 1st U.S. Artillery (no relation)', side: 'union', units: ['u_davis'] },
    { id: 'jgfoster', name: 'John G. Foster', title: 'Capt., Corps of Engineers', side: 'union', units: ['u_foster'] },
    { id: 'njhall', name: 'Norman J. Hall', title: '2nd Lt., 1st U.S. Artillery', side: 'union', units: ['u_hall'] },
    { id: 'gvfox', name: 'Gustavus V. Fox', title: 'Leading the relief expedition', side: 'union', units: ['u_pawnee', 'u_lane'] },
    { id: 'beauregard', name: 'P. G. T. Beauregard', title: 'Brig. Gen., Confederate forces at Charleston', side: 'confederate', at: { x: 2, y: 1 } },
    { id: 'rsripley', name: 'Roswell S. Ripley', title: "Lt. Col., Sullivan's Island batteries", side: 'confederate', units: ['c_moultrie', 'c_mortars'] },
    { id: 'pryor', name: 'Roger A. Pryor', title: 'Visitor from Virginia', side: 'confederate', at: { x: 3, y: 9 } },
    { id: 'wigfall', name: 'Louis T. Wigfall', title: 'Col., lately U.S. Senator from Texas', side: 'confederate', at: { x: 11, y: 13 } },
    { id: 'narrator', name: 'April 1861', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You are Major Robert Anderson. Fort Sumter was built for 650 men, and you have 85.',
      'Your orders are to hold. President Lincoln has promised to send ships with food and soldiers, but none are to be seen on the horizon yet.',
      "Your guns can hit targets up to 4 tiles away, and so can the enemy's artillery. The enemy's mortars can fire from up to 5 tiles away, so they can hit you from where you cannot hit them.",
      'Any enemy battery can set the barracks on fire with red-hot shot, and Fort Moultrie is the most dangerous. The more you damage a battery, the fewer fires it starts.',
      "Your two engineer units, Foster's Workmen and Lieutenant Hall's Fire Party, can put the fires out: move them next to one and choose Put out fire. Fires keep burning until you put them out. If three or more are still burning when you end your turn, one more part of the barracks catches fire. While it rains, nothing new catches fire.",
      "You have powder for 24 shots. The men are already sewing more cartridges, the cloth bags that hold the powder for each shot, out of socks, but once those 24 are fired your cannons cannot fire again.",
      'VICTORY: If you still hold the fort when turn 10 is over, you have won. You also win if you batter the Confederate batteries below 30% strength.',
      'DEFEAT: If five of the six barracks tiles are on fire at once, or your gun crews fall below 35% strength, then you will have to give up the fort.',
    ],
    confederate: [
      'You are General P. G. T. Beauregard. The best artilleryman you know, Major Robert Anderson, commands Fort Sumter. He taught you at West Point.',
      'President Davis wants the fort before the relief ships come in.',
      'Everything you have is around the harbor already. The mortars drop shells over the walls, where cover hardly counts.',
      'Any hit in the fort may start a fire in the barracks, and Fort Moultrie is the most likely to start one. The chance grows every turn until turn 8. Fires keep burning until they are put out, one at a time, so start several at once: if three or more still burn when the Union turn ends, one more part of the barracks catches fire. While it rains, nothing new catches fire.',
      'Two Union warships are expected from the east on turn 5. Keep some of your guns free to fire at them.',
      'VICTORY: If you set five of the six barracks tiles on fire at once, or batter the gun crews below 35% strength, by the end of turn 10, then you have won the fort.',
      'DEFEAT: If the fort holds out until turn 10 is over, or your batteries fall below 30% strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'opening',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Charleston Harbor, half past four in the morning, April 12, 1861. Half of the city is sitting on its rooftops. Some have brought breakfast.' },
        { speaker: 'narrator', text: 'At Fort Johnson, Captain George James, who commands the Confederate mortars there, offers the honor of the first shot to a visitor from Virginia, Roger Pryor.', places: ['Fort Johnson'] },
        { speaker: 'pryor', text: 'I could not fire the first gun of the war.' },
        { speaker: 'narrator', text: 'Mr. Pryor had made several speeches calling for a war. A lieutenant fires the first shot instead.' },
        { speaker: 'beauregard', text: 'I command the Confederate guns here in Charleston. Major Anderson, over in that fort, taught me gunnery at West Point. We shall see how much of it I kept.', places: ['Charleston', 'Fort Sumter'] },
        { speaker: 'anderson', text: 'Nobody fires until it is light enough to aim, gentlemen. We shall have breakfast first.' },
        { speaker: 'doubleday', text: 'What is there for breakfast, sir?', to: 'anderson' },
        { speaker: 'anderson', text: 'Salt pork and water, Captain. The bread has run out.', to: 'doubleday' },
      ],
    },
    {
      // his real first shot was at the Iron Battery, and did bounce
      id: 'first_shot',
      trigger: 'afterAction',
      when: (s, c) => c?.kind === 'attack' && c.unit?.side === 'union' && c.target?.id === 'c_iron' && !s.firedEvents.has('first_shot_elsewhere'),
      lines: [
        { speaker: 'doubleday', text: 'That is the first shot for the Union. It bounced off the Iron Battery, the Confederate cannon on Cummings Point. They have covered it with railroad iron.', to: 'anderson', places: ['Cummings Point'] },
        { speaker: 'anderson', text: 'Then see to the second shot as quick as you are able, Captain, for I fear we will be shooting for some time to come.', to: 'doubleday' },
      ],
    },
    {
      id: 'first_shot_elsewhere',
      trigger: 'afterAction',
      when: (s, c) => c?.kind === 'attack' && c.unit?.side === 'union' && c.target?.id !== 'c_iron' && !s.firedEvents.has('first_shot'),
      lines: [
        { speaker: 'doubleday', text: 'That is the first shot for the Union. It went where I pointed it.', to: 'anderson' },
        { speaker: 'anderson', text: 'Then see to the second shot as quick as you are able, Captain, for I fear we will be shooting for some time to come.', to: 'doubleday' },
      ],
    },
    {
      id: 'first_fire',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && !!s.blaze?.length,
      lines: [
        { speaker: 'jgfoster', text: 'They are firing cannonballs heated red-hot in a furnace, Major, and one has hit us. The barracks are on fire!', to: 'anderson' },
        { speaker: 'anderson', text: 'I was told that they were fireproof.', to: 'jgfoster' },
        { speaker: 'jgfoster', text: 'So was I, sir. I built them.', to: 'anderson' },
      ],
    },
    {
      id: 'socks',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && (s.shotsFired ?? 0) >= 12,
      lines: [
        { speaker: 'seymour', text: 'Every shot needs a cartridge, a cloth bag full of gunpowder, and we have used up half of them, sir. The men are sewing more bags out of shirts and blankets.', to: 'anderson' },
        { speaker: 'anderson', text: 'There are socks in my trunk. Use those.', to: 'seymour' },
        { speaker: 'narrator', text: 'This is true. Some of the first shots of the Civil War were fired out of Major Anderson\'s socks.' },
      ],
    },
    {
      id: 'ships',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'narrator', text: 'Early evening, and a shower of rain. Far out to the east, the masts of ships come into sight.' },
        { speaker: 'gvfox', text: 'This is Gustavus Fox. My ships have brought food and soldiers for Fort Sumter. I was promised four warships to protect them. I see two. The biggest was sent to Florida instead, and only now I find out.' },
        { speaker: 'jcdavis', text: 'Those are the relief ships, sir. They seem to be stopping out there to watch.', to: 'anderson' },
        { speaker: 'narrator', text: 'In the real battle the ships kept their distance and never came in. These are yours to command, if you think that you know better.' },
      ],
    },
    {
      id: 'no_powder',
      trigger: 'afterAction',
      when: (s) => (s.shotsFired ?? 0) >= 24,
      lines: [
        { speaker: 'seymour', text: 'That was the last cartridge, Major, we have no more ammunition.', to: 'anderson' },
        { speaker: 'anderson', text: 'And the socks?', to: 'seymour' },
        { speaker: 'seymour', text: 'That was the left one, sir.', to: 'anderson' },
      ],
    },
    {
      id: 'cheering',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn >= 7 && (s.blaze?.length ?? 0) >= 2,
      lines: [
        { speaker: 'narrator', text: 'Smoke is pouring out of the fort, and still they keep firing. Every time they do, the Confederate gunners stand on their own parapets and cheer them.', places: ['Fort Sumter'] },
        { speaker: 'rsripley', text: 'Colonel Ripley, at Fort Moultrie. Our own gunners are cheering the enemy, General.', to: 'beauregard' },
        { speaker: 'beauregard', text: 'So was I.', to: 'rsripley' },
      ],
    },
    {
      id: 'powder_barrels',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && (s.blaze?.length ?? 0) >= 3,
      lines: [
        { speaker: 'jgfoster', text: 'The fire is close to the magazine, where we store the gunpowder. We are rolling the barrels into the harbor.', to: 'anderson' },
        { speaker: 'jcdavis', text: 'The barrels of gunpowder are floating, sir. The tide is bringing them back to us, and I fear they will explode against the fort.', to: 'anderson' },
      ],
    },
    {
      id: 'flag_down',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 9 && !!unit(s, 'u_hall'),
      lines: [
        { speaker: 'narrator', text: 'A shot cuts the flagstaff in two. Lieutenant Hall runs across the parade ground through the flames, and comes back with the flag.', places: ['Fort Sumter'] },
        { speaker: 'njhall', text: 'I have saved the flag, sir.', to: 'anderson' },
        { speaker: 'anderson', text: 'Well done, Mr. Hall. Where are your eyebrows?', to: 'njhall' },
      ],
    },
    {
      id: 'ship_hit',
      trigger: 'afterAction',
      when: (_s, c) => c?.kind === 'attack' && c.target?.type === 'gunboat',
      lines: [
        { speaker: 'gvfox', text: 'The Confederate guns have hit one of my ships. I recommended coming in at night, when they could not see to aim. It is in the plan. Has anybody read the plan?' },
      ],
    },
    {
      id: 'wigfall',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 9,
      lines: [
        { speaker: 'narrator', text: 'Louis Wigfall was a United States senator from Texas until last month. Now he is a colonel, and an aide to General Beauregard, on Morris Island.', places: ['Morris Island'] },
        { speaker: 'wigfall', text: 'I am going over to Fort Sumter to ask for their surrender.', places: ['Fort Sumter'] },
        { speaker: 'beauregard', text: 'Who gave Colonel Wigfall orders to do that?' },
        { speaker: 'narrator', text: 'Nobody had. The colonel took a small boat, with a white handkerchief tied to his sword, through the fire of his own side.' },
      ],
    },
    {
      id: 'moultrie_hurt',
      trigger: 'afterAction',
      when: (s) => (unit(s, 'c_moultrie')?.hp ?? 0) < 75,
      lines: (s) => [
        { speaker: 'rsripley', text: `${s.firedEvents.has('cheering') ? '' : 'This is Colonel Ripley. I command Fort Moultrie. '}Though they have shot down my flag and my chimneys, and most of my bedding is aflame, we are still fighting and unhurt.`, to: 'beauregard', places: ['Fort Moultrie'] },
      ],
    },
  ],

  outro: {
    union: (s) => [
      ...bread(s),
      { speaker: 'narrator', text: 'In the real battle no help came. After 34 hours the barracks had burned, four barrels of powder were left, and on the afternoon of April 13 Anderson agreed to leave.' },
    ],
    confederate: [
      { speaker: 'wigfall', text: 'You have defended your flag nobly, Sir. On what terms will you evacuate this fort?', to: 'anderson' },
      { speaker: 'anderson', text: 'With my flag, my men, and a salute of a hundred guns. And I should like to know who you are.', to: 'wigfall' },
      { speaker: 'narrator', text: 'In the real battle, nobody was killed in 34 hours of fire. The next day a cartridge went off during the salute, and Private Daniel Hough was the first soldier to die in the war. Private Edward Galloway, who was badly wounded in the same explosion, died a few days later.' },
      { speaker: 'narrator', text: 'Four years later to the day, Major Robert Anderson came back and raised the same flag over the ruins. By then he had commanded the Union forces in Kentucky, had retired in poor health, and was now a brevet major general.' },
    ],
  },
};
