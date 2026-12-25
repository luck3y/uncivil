// The Second Battle of Fort Fisher, January 15, 1865
//
// One tile is roughly 100 yards. The map is turned: north, and Wilmington, is to the LEFT, so the Atlantic is along the top and the Cape Fear River along
// the bottom. The fort is an L of sand: the land face crosses the peninsula, and the sea face runs down the beach to the Mound Battery. The
// land face was a row of great mounds, called traverses, with a gun or two between each pair, and the Union men had to take them one at a time.
//
// The computer's sailors go for the corner by the sea, as they did. It looks like the main attack, which was not the idea, but was useful.
//
// Not here: Hoke's 6,000 men, off the left side of the map, and the Union division of Black regiments under Paine that kept them there. Its 27th
// regiment came down to the fort in the evening, and is here.
//
// Real: Whiting's "Lamb, my boy, I have come to share your fate. You and your garrison are to be sacrificed"; Curtis throwing the shovels over the
// mound with "Dig, Johnnies, for I'm coming for you"; that he was six feet seven, and that Lincoln asked him how he knew when his feet were cold; that Bragg
// did not believe that the fort was in trouble, sent a new commander instead of men, and would not believe afterward that it had fallen; that Butler had
// tried in December to blow the fort down with a ship full of powder, and that hardly anybody in it noticed; that Pennypacker was too young to vote
// for the President who made him a general; and that Curtis and Lamb, both crippled here, became friends. The rest of the talk is made up.
//
// Main source: Wikipedia's "Second Battle of Fort Fisher", and its articles on the men.
//
// Map legend:  w=the Atlantic, and the river  ~=marsh  .=sand  h=sand hills  x=palisade  W=mounds of the fort  ==river road  B=bridge
//              o=bombproofs  *=the main magazine

import type { GameState, Scenario, Side } from '../engine/types';
import { FORT_FISHER_HISTORY } from './fortfisherHistory';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const hold = (x: number, y: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius });
const onWall = (s: GameState) => s.units.some((u) => u.side === 'union' && u.type === 'infantry' && u.x >= 9);

export const FORT_FISHER: Scenario = {
  id: 'fort-fisher-1865',
  title: 'Second Fort Fisher',
  date: 'January 15, 1865',
  blurb:
    'The last port of the Confederacy is Wilmington, and the way to it goes past a mile of sand with forty-seven guns in it. Ben Butler tried to blow it down at Christmas, with a ship full of powder. ' +
    'Now sixty warships and nine thousand soldiers have come back without him.',
  history: FORT_FISHER_HISTORY,
  terrainNames: { water: 'Deep water', river: 'Marsh', plain: 'Sand', hill: 'Sand hills', fort: 'Sand mound', wire: 'Palisade', house: 'Bombproof', road: 'River road' },
  sandbar: true,
  width: 22,
  height: 15,
  map: [
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    '........wwwwwwwwwwwwww',
    '........xWWWWWWWWW....',
    '..h.....xW.h......h...',
    '...h..h.xW...h.o......',
    '.h......xW.h..........',
    '..h.h...xW...h.*...h..',
    '.....h..xW.h........W.',
    '..h.....xW...o......W.',
    '=======B==============',
    '~~..~~~~~.....~~......',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
  ],
  labels: [
    { text: 'Atlantic Ocean', aka: ['the sea'], x: 4.5, y: 1.2, area: [[0, 0, 21, 3, 'w']] },
    { text: 'The land face', aka: ['the traverses', 'the traverse'], x: 11, y: 7.4, area: [[9, 4, 9, 10]] },
    { text: 'The sea face', x: 13, y: 4.7, area: [[10, 4, 17, 4]] },
    { text: 'Northeast bastion', aka: ['the bastion', 'that corner'], x: 9.6, y: 3.6, area: [[9, 4, 9, 4]] },
    { text: 'River gate', aka: ['the gate'], x: 10.4, y: 11.7, area: [[8, 11, 10, 11]] },
    { text: 'The magazine', x: 15, y: 8.7, area: [[15, 8, 15, 8]] },
    { text: 'Mound Battery', x: 18.4, y: 4.7, area: [[17, 4, 17, 4]] },
    { text: 'Battery Buchanan', x: 19.6, y: 10.6, area: [[20, 9, 20, 10]] },
    { text: 'Cape Fear River', aka: ['the river'], x: 12, y: 13.4, area: [[0, 13, 21, 14, 'w']] },
  ],
  firstSide: 'union',
  turnLimit: 12,
  turnLimitWinner: 'confederate',
  nights: [6, 7, 8, 9, 10, 11, 12],
  noRoutWhileWaiting: ['union'],
  routThreshold: { union: 0.25, confederate: 0.15 },
  objectives: [{ id: 'fisher', name: 'the magazine', x: 15, y: 8, owner: 'confederate', capturedBy: 'union' }],
  nightfall: 'It is ten at night, and nobody on either side can stand up any more. Fort Fisher has held.',

  units: [
    // ---- Union: Porter's fleet, or the four ships of it that fit ----
    { id: 'u_ironsides', side: 'union', type: 'ironclad', name: 'USS New Ironsides', leader: 'Commo. William Radford', x: 11, y: 2, hp: 50, order: hold(11, 3, 1) },
    { id: 'u_monadnock', side: 'union', type: 'ironclad', name: 'USS Monadnock, with the monitors', leader: 'Cmdr. Enoch Parrott', x: 14, y: 2, hp: 44, order: hold(14, 3, 1) },
    { id: 'u_wabash', side: 'union', type: 'gunboat', name: 'USS Wabash and the frigates', leader: 'Capt. Melancton Smith', x: 9, y: 1, hp: 53, order: hold(9, 2, 1) },
    { id: 'u_brooklyn', side: 'union', type: 'gunboat', name: 'USS Brooklyn and the gunboats', leader: 'Capt. James Alden', x: 17, y: 1, hp: 53, order: hold(17, 2, 1) },

    // ---- Union: the navy's landing party, with cutlasses ----
    { id: 'u_sailors', side: 'union', type: 'infantry', name: 'Sailors of the Landing Party', leader: 'Lt. Cmdr. K. Randolph Breese', x: 6, y: 3, hp: 55 },
    { id: 'u_marines', side: 'union', type: 'infantry', name: 'Marines of the Landing Party', leader: 'Capt. Lucien Dawson', x: 5, y: 4, hp: 44 },

    // ---- Union: Curtis's brigade, by the river road ----
    { id: 'u_117ny', side: 'union', type: 'infantry', name: '117th New York', leader: 'Lt. Col. Francis Meyer', x: 6, y: 10, hp: 68 },
    { id: 'u_142ny', side: 'union', type: 'infantry', name: '142nd New York', leader: 'Lt. Col. Albert Barney', x: 5, y: 9, hp: 68 },
    { id: 'u_112ny', side: 'union', type: 'infantry', name: '112th and 3rd New York', leader: 'Col. John F. Smith', x: 4, y: 11, hp: 66 },

    // ---- Union: Pennypacker's brigade, behind it ----
    { id: 'u_97pa', side: 'union', type: 'infantry', name: '97th and 76th Pennsylvania', leader: 'Lt. John Wainwright', x: 2, y: 10, hp: 66 },
    { id: 'u_203pa', side: 'union', type: 'infantry', name: '203rd Pennsylvania', leader: 'Col. John W. Moore', x: 2, y: 11, hp: 71 },
    { id: 'u_47ny', side: 'union', type: 'infantry', name: '47th and 48th New York', leader: 'Capt. Joseph McDonald', x: 1, y: 9, hp: 62 },

    // ---- Confederate: the garrison on the land face ----
    { id: 'c_36nc', side: 'confederate', type: 'infantry', name: "36th North Carolina, Lamb's Own", leader: 'Maj. James M. Stevenson', x: 10, y: 6, hp: 97, order: hold(10, 6, 1) },
    { id: 'c_40nc', side: 'confederate', type: 'infantry', name: '40th North Carolina', leader: 'Capt. George Buchan', x: 10, y: 9, hp: 92, order: hold(9, 9, 1) },
    { id: 'c_1ncbn', side: 'confederate', type: 'infantry', name: '1st North Carolina Heavy Artillery, with Muskets', leader: 'Capt. John Dickson', x: 10, y: 8, hp: 83, order: hold(9, 8, 1) },
    { id: 'c_13nc', side: 'confederate', type: 'artillery', name: 'Guns by the River Gate', leader: 'Capt. Zachariah Adams', x: 9, y: 10, hp: 83, order: hold(9, 10) },
    { id: 'c_landguns', side: 'confederate', type: 'artillery', name: 'Guns of the Land Face', leader: 'Capt. Kinchen Braddy', x: 9, y: 7, hp: 95, order: hold(9, 7) },
    { id: 'c_bastion', side: 'confederate', type: 'artillery', name: 'Guns of the Northeast Bastion', leader: 'Lt. William Mayo', x: 9, y: 4, hp: 95, order: hold(9, 4) },
    { id: 'c_10nc', side: 'confederate', type: 'infantry', name: '10th North Carolina, by the Bastion', leader: 'Maj. James Reilly', x: 9, y: 5, hp: 90, order: hold(9, 5, 1) },

    // ---- Confederate: the sea face, and the tip ----
    { id: 'c_seaguns', side: 'confederate', type: 'artillery', name: 'Guns of the Sea Face', leader: 'Capt. William Swain', x: 13, y: 4, hp: 83, order: hold(13, 4) },
    { id: 'c_mound', side: 'confederate', type: 'artillery', name: 'The Mound Battery', leader: 'Capt. Daniel Munn', x: 17, y: 4, hp: 80, order: hold(17, 4) },
    { id: 'c_buchanan', side: 'confederate', type: 'artillery', name: 'Battery Buchanan, Confederate Navy', leader: 'Capt. Robert Chapman', x: 20, y: 9, hp: 80, order: hold(20, 9) },
    { id: 'c_cmarines', side: 'confederate', type: 'infantry', name: 'Confederate Marines and Sailors', leader: 'Capt. Alfred Van Benthuysen', x: 14, y: 8, hp: 70, order: hold(15, 8, 1) },
    { id: 'u_engineers', side: 'union', type: 'engineer', name: 'Curtis\'s Axmen', leader: 'Volunteers with axes', x: 6, y: 9, hp: 45 },
    { id: 'u_60sharps', side: 'union', type: 'sharpshooter', name: 'Curtis\'s Sharpshooters', leader: 'With Spencer repeaters', x: 7, y: 8, hp: 45 },
  ],

  reinforcements: [
    {
      turn: 2,
      side: 'confederate',
      units: [
        { id: 'c_21sc', side: 'confederate', type: 'infantry', name: '21st South Carolina', leader: 'Col. Robert Graham', x: 21, y: 8, hp: 85, order: { kind: 'defend', x: 12, y: 8, radius: 2 } },
      ],
    },
    {
      turn: 3,
      side: 'union',
      units: [
        { id: 'u_169ny', side: 'union', type: 'infantry', name: '169th New York', leader: 'Col. Alonzo Alden', x: 0, y: 10, hp: 68 },
        { id: 'u_13in', side: 'union', type: 'infantry', name: '13th Indiana and 115th New York', leader: 'Lt. Col. Samuel Zent', x: 0, y: 11, hp: 68 },
        { id: 'u_4nh', side: 'union', type: 'infantry', name: '4th New Hampshire', leader: 'Capt. John Roberts', x: 0, y: 9, hp: 59 },
      ],
    },
    {
      turn: 6,
      side: 'union',
      units: [
        { id: 'u_7nh', side: 'union', type: 'infantry', name: '7th and 3rd New Hampshire', leader: 'Lt. Col. Augustus Rollins', x: 0, y: 10, hp: 66 },
        { id: 'u_6ct', side: 'union', type: 'infantry', name: '6th and 7th Connecticut', leader: 'Col. Alfred Rockwell', x: 0, y: 11, hp: 66 },
        { id: 'u_27usct', side: 'union', type: 'infantry', name: '27th U.S. Colored Troops', leader: 'Brev. Brig. Gen. Albert Blackman', x: 0, y: 9, hp: 69 },
      ],
    },
  ],

  characters: [
    { id: 'ahterry', name: 'Alfred H. Terry', title: 'Maj. Gen., commanding the expedition', side: 'union', units: ['u_7nh', 'u_6ct', 'u_27usct'], at: { x: 1, y: 8 } },
    { id: 'ddporter', name: 'David D. Porter', title: 'Rear Adm., North Atlantic Squadron', side: 'union', units: ['u_ironsides', 'u_monadnock', 'u_wabash', 'u_brooklyn', 'u_sailors', 'u_marines'] },
    { id: 'ames', name: 'Adelbert Ames', title: 'Brig. Gen., 2nd Division', side: 'union', units: ['u_169ny', 'u_13in', 'u_4nh'] },
    { id: 'nmcurtis', name: 'Newton Martin Curtis', title: 'Brev. Brig. Gen., 1st Brigade', side: 'union', units: ['u_117ny', 'u_142ny', 'u_112ny'] },
    { id: 'gpennypacker', name: 'Galusha Pennypacker', title: 'Col., 2nd Brigade', side: 'union', units: ['u_97pa', 'u_203pa', 'u_47ny'] },
    { id: 'wlamb', name: 'William Lamb', title: 'Col., commanding Fort Fisher', side: 'confederate', units: ['c_36nc', 'c_40nc', 'c_1ncbn', 'c_10nc', 'c_landguns', 'c_bastion', 'c_13nc'] },
    { id: 'whiting', name: 'W. H. C. Whiting', title: 'Maj. Gen., who came to share its fate', side: 'confederate', units: ['c_seaguns', 'c_mound', 'c_buchanan', 'c_cmarines', 'c_21sc'] },
    { id: 'bragg', name: 'Braxton Bragg', title: 'Gen., by telegraph', side: 'confederate', at: { x: -3, y: 7 } },
    { id: 'narrator', name: 'January 1865', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You command the second attack on Fort Fisher. The first was General Butler's, and we do not speak of it.",
      "The fort is made of sand, and swallows shells. But Porter's ships have knocked over most of its guns, and they will go on firing right over your heads. Bring them in close.",
      "The sailors and marines attack by the sea, at the bastion. Curtis and Pennypacker attack by the river, at the gate. Whoever gets less attention gets in.",
      "Bell's brigade comes on turn 3, and Abbott's on turn 6.",
      'Once you are on the wall, go along it, one mound after another. It is slow. The night is long.',
      'VICTORY: Capture the magazine by the end of turn 12, or break the garrison (reduce it below 15% strength, once all of it has come).',
      'DEFEAT: Ten at night comes (the end of turn 12), or your army falls below 25% strength once all of it has come.',
    ],
    confederate: [
      'You command Fort Fisher, the largest fort in the Confederacy, with 1,900 men in it. As long as it stands, ships come in to Wilmington, and General Lee has breakfast.',
      'There are sixty ships in front of you, and a great many soldiers to your left. There are also six thousand men of your own up the beach. General Bragg is looking after them.',
      "One regiment from General Hagood's brigade gets in by boat on turn 2. Do not expect any more.",
      'The attack by the sea will be loud. Watch the river gate.',
      'VICTORY: Hold the magazine until ten at night (the end of turn 12), or break the Union army (reduce it below 25% strength, once all of it has come).',
      'DEFEAT: The Union captures the magazine, or your garrison falls below 15% strength.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Sunday, three in the afternoon. The fleet stops firing at the wall, and blows every steam whistle that it has. That is the signal.' },
        { speaker: 'ahterry', text: 'Admiral, everything has gone exactly as we arranged. I find it unsettling.', to: 'ddporter' },
        { speaker: 'ddporter', text: 'An army and a navy that do what they told each other! We must never let it get about.' },
        { speaker: 'ahterry', text: 'And your sailors are to storm a fort with cutlasses?' },
        { speaker: 'ddporter', text: 'They have orders to board it, General.', aside: '("Board the fort on the run in a seamanlike way." These really were his orders.)' },
      ],
    },
    {
      id: 'lamb_and_whiting',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'whiting', text: 'Lamb, my boy, I have come to share your fate. You and your garrison are to be sacrificed.', aside: '(He really said it. It was meant kindly.)' },
        { speaker: 'wlamb', text: 'Has General Bragg sent anything, sir?' },
        { speaker: 'whiting', text: 'His regards.' },
      ],
    },
    {
      id: 'the_tall_one',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'ames', text: 'Get down, Curtis! They can see you from the river to the sea!', to: 'nmcurtis' },
        { speaker: 'nmcurtis', text: 'I am down, sir. This is down.' },
        { speaker: 'narrator', text: 'He was six feet seven. President Lincoln had once asked him how he knew when his feet were cold.' },
      ],
    },
    {
      id: 'sailors',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2,
      lines: [
        { speaker: 'whiting', text: 'They are coming at the bastion! Two thousand of them! Everybody to the sea wall!' },
        { speaker: 'wlamb', text: 'They have pistols and swords, sir.' },
        { speaker: 'whiting', text: 'Then who are those people by the river, with the rifles?' },
      ],
    },
    {
      id: 'telegram_one',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4,
      lines: [
        { speaker: 'whiting', text: 'Take a telegram to General Bragg: the enemy is on the wall. Attack! Attack!' },
        { speaker: 'bragg', text: 'Your telegram received. I am sure that you are mistaken.' },
      ],
    },
    {
      id: 'shovels',
      trigger: 'afterAction',
      when: (s) => s.turn >= 4 && onWall(s) && (!!at(s, 'u_117ny') || !!at(s, 'u_142ny') || !!at(s, 'u_112ny')),
      lines: [
        { speaker: 'ames', text: 'We are on the wall, and it is getting dark. I have sent for shovels. The men may dig in here until morning.' },
        { speaker: 'nmcurtis', text: 'Shovels?' },
        { speaker: 'narrator', text: 'Curtis took the shovels and threw them over the mound, at the enemy.' },
        { speaker: 'nmcurtis', text: "Dig, Johnnies, for I'm coming for you!", aside: '(Every word of this is real, except "Shovels?")' },
      ],
    },
    {
      id: 'too_young',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5 && (!!at(s, 'u_97pa') || !!at(s, 'u_203pa')),
      lines: [
        { speaker: 'ahterry', text: 'If you take that mound, Colonel, I shall see that President Lincoln makes you a general.', to: 'gpennypacker' },
        { speaker: 'gpennypacker', text: 'That is good of you, sir. I should have liked to vote for him.' },
        { speaker: 'ahterry', text: 'And why did you not?' },
        { speaker: 'gpennypacker', text: 'I am twenty.' },
      ],
    },
    {
      id: 'telegram_two',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 7,
      lines: [
        { speaker: 'whiting', text: 'To General Bragg: they are inside the fort. We are fighting them with sponge staves. For God\'s sake, send help!' },
        { speaker: 'bragg', text: 'I have sent you General Colquitt.' },
        { speaker: 'whiting', text: 'With how many men?' },
        { speaker: 'bragg', text: 'With a very good reputation.', aside: '(Colquitt came by rowboat, looked at it, and went back.)' },
      ],
    },
    {
      id: 'hospital',
      trigger: 'afterAction',
      when: (s) => left(s, 'confederate') < 0.45,
      lines: [
        { speaker: 'wlamb', text: 'Go to the hospital, and ask who can stand. I want one more charge.' },
        { speaker: 'narrator', text: 'In the real battle they came: the sick and the wounded, in a line. Lamb raised his sword to lead them, and was shot in the hip.' },
      ],
    },
    {
      id: 'magazine_shaken',
      trigger: 'afterAction',
      when: (s) => s.objectives[0].capturePoints <= 10,
      lines: [
        { speaker: 'nmcurtis', text: 'One more mound! There is only one more!' },
        { speaker: 'gpennypacker', text: 'You said that at the last six, sir!' },
      ],
    },
    {
      id: 'last_hour',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 12,
      lines: [
        { speaker: 'ahterry', text: "Tell General Ames to finish it tonight. I am not going to be the second general who went home from here." },
      ],
    },
  ],

  edge: {
    union: {
      text: 'Because Hood was beaten at Nashville, Grant can spare a few more men for the boats: the 16th New York Heavy Artillery is ashore with Curtis, without its guns.',
      unit: { id: 'u_16nyha', side: 'union', type: 'infantry', name: '16th New York Heavy Artillery', leader: 'Maj. Frederick Prince', x: 3, y: 9, hp: 62 },
    },
    confederate: {
      text: 'Because Hood won at Nashville, even General Bragg feels hopeful, and has let another regiment go: the 25th South Carolina is already in the fort.',
      unit: { id: 'c_25sc', side: 'confederate', type: 'infantry', name: '25th South Carolina', leader: 'Capt. James Carson', x: 12, y: 9, hp: 66, order: hold(11, 9, 2) },
    },
  },

  outro: {
    union: [
      { speaker: 'ahterry', text: 'Please send word to the admiral that we have it.' },
      { speaker: 'narrator', text: 'He knew. Every ship in the fleet was sending up rockets. The last port of the South was closed.' },
      { speaker: 'narrator', text: 'Curtis had been hit four times, and had lost an eye. Lamb lay in the next hospital, on crutches for seven years to come. They became friends for life. Pennypacker was told that he was dying, was made a general to comfort him, and lived until 1916.' },
    ],
    confederate: [
      { speaker: 'wlamb', text: 'The fort is still ours, sir.' },
      { speaker: 'whiting', text: 'Then telegraph to General Bragg that we have been sacrificed, and that it did not take.' },
      { speaker: 'bragg', text: 'I said that you were mistaken.' },
      { speaker: 'narrator', text: 'In the real battle the fort fell at ten that night, and Bragg telegraphed to Lee that he was mortified. Whiting, who had been shot in the last charge, died a prisoner in March.' },
    ],
  },
};
