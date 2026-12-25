// Battle of Bentonville, March 19, 1865 (the first of its three days)
//
// One tile is very roughly 250 yards, and north is up. A unit is a brigade; for most of the Army of Tennessee it is what is left of a
// division. Slocum's wing of Sherman's army is strung out along the Goldsboro Road, coming from the west. Johnston has put Hoke across the
// road, and hidden everybody else in the woods north of it.
//
// Real, or told by those who were there: Sherman's "No, Jeff, there is nothing there but Dibrell's cavalry. Brush them out of the way";
// Mr. Cox's "Oh, that won't save us!"; Carlin's "No use, boys"; the message that no help was needed; the prisoner who said that Johnston
// was going "to crush one corps of Sherman's army", and the staff officer who knew him from New York; that they didn't "drive worth a damn";
// that Morgan's men fought from both sides of their own breastworks; Kilpatrick's flight in his underwear nine days before; and that Mower
// called his attack on the third day a "little reconnaissance". The rest is made up.
//
// There are jokes here about generals, scouts and swamps. There are none about the boys of the Junior Reserves, or about Hardee's son
// Willie, who was sixteen, and was mortally wounded on the third day.
//
// Main sources: Wikipedia's "Battle of Bentonville" and its orders of battle, and David A. Norris in Military Heritage.
//
// Map legend:  .=fields  ==road  f=woods  w=Mill Creek, too full to ford that week  ~=a ravine that runs into it  F=ford  B=bridge  W=works  o=house  t=village

import type { AIOrder, GameState, Scenario, Side } from '../engine/types';
import { BENTONVILLE_HISTORY } from './bentonvilleHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

const FARM: AIOrder = { kind: 'defend', x: 5, y: 8, radius: 1 };
const at = (x: number, y: number, radius: number, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });
/** Hide in the woods until the third turn, then go for the Morris farm. */
const hidden = (x: number, y: number): AIOrder => ({ kind: 'defend', x, y, radius: 1, untilTurn: 3, then: FARM });

export const BENTONVILLE: Scenario = {
  id: 'bentonville-1865',
  title: 'Bentonville',
  date: 'March 19, 1865',
  blurb:
    'The Union Maj. Gen. William T. Sherman is marching through North Carolina in two columns, a day apart, and does not think anybody is left to stop him. The Confederate Gen. Joseph E. Johnston has scraped together the last army in the Carolinas, ' +
    'and hidden it in the woods beside the Goldsboro Road, near Bentonville. Half of Sherman\'s army is walking into it.',
  history: BENTONVILLE_HISTORY,
  terrainNames: { river: 'the ravine', water: 'Mill Creek', house: 'the farmhouse', town: 'Bentonville' },
  width: 22,
  height: 15,
  map: [
    '.f..f.f..f..f..=..f..f',
    'www..f..wwww.tt=.f..ww',
    '.fwwwwwwwwwwwwwBwwwwwf',
    'f...f.f.~f..f..=..f.f.',
    '.f.f...f~..f.ff=.f...f',
    'f..f..f~~.f.ff.=ff..f.',
    '.f..f..~.WWWWf.=.ff..f',
    'f...f..~....f..=W..f.f',
    '.o..fo.F..f.o..=W.f..f',
    '=======B==============',
    'f.f..f.F.f...f..W.f.f.',
    '.f..f..~~..WWW.fW.f..f',
    'f..f.f..~f..f.f..f..f.',
    '.f...f.f~.f..f..f..f.f',
    'f..f..f.~..f..f.f..f..',
  ],
  labels: [
    { text: 'Bentonville', aka: ['the village'], x: 12.6, y: 0.3, area: [[13, 1, 14, 1]] },
    { text: 'Mill Creek', aka: ['the creek'], x: 4.6, y: 1.4, area: [[0, 1, 21, 2, 'wB']] },
    { text: 'Mill Creek Bridge', aka: ['the bridge'], x: 17.6, y: 2.8, area: [[15, 2, 15, 2]] },
    { text: 'Harper house', x: 1.6, y: 7.2, area: [[1, 8, 1, 8]] },
    { text: 'Morris farm', aka: ['the farm'], x: 4.6, y: 7.2, area: [[5, 8, 5, 8]] },
    { text: 'Cole plantation', aka: ['the plantation'], x: 12, y: 7.4, area: [[11, 7, 13, 8]] },
    { text: "Morgan's works", aka: ['the logs'], x: 14.4, y: 12, area: [[11, 11, 13, 11]] },
    { text: 'Goldsboro Road', aka: ['the road'], x: 19.2, y: 9.4, area: [[0, 9, 21, 9]] },
  ],
  firstSide: 'union',
  turnLimit: 12,
  turnLimitWinner: 'union',
  nights: [11, 12],
  contest: { x: 5, y: 8, name: 'the Morris farm' },
  routThreshold: { union: 0.1, confederate: 0.1 },
  noRoutWhileWaiting: ['union', 'confederate'],
  objectives: [],

  units: [
    // ---- Union: Carlin's division, on the road and north of it ----
    { id: 'u_hobart', side: 'union', type: 'infantry', name: "Carlin's 1st Brigade (Hobart)", leader: 'Bvt. Brig. Gen. Harrison Hobart', x: 10, y: 9, hp: 80, order: at(10, 8, 2, 5) },
    { id: 'u_buell', side: 'union', type: 'infantry', name: "Carlin's 2nd Brigade (Buell)", leader: 'Bvt. Brig. Gen. George P. Buell', x: 9, y: 8, hp: 80, order: at(9, 7, 2, 5) },
    { id: 'u_miles', side: 'union', type: 'infantry', name: "Carlin's 3rd Brigade (Miles)", leader: 'Lt. Col. David Miles', x: 11, y: 10, hp: 80, order: at(12, 10, 2, 5) },
    // ---- Union: Morgan's division, south of the road ----
    { id: 'u_mitchell', side: 'union', type: 'infantry', name: "Morgan's 2nd Brigade (Mitchell)", leader: 'Brig. Gen. John G. Mitchell', x: 11, y: 11, hp: 90, order: at(12, 11, 1) },
    { id: 'u_vandever', side: 'union', type: 'infantry', name: "Morgan's 1st Brigade (Vandever)", leader: 'Brig. Gen. William Vandever', x: 12, y: 12, hp: 90, order: at(13, 11, 1) },
    { id: 'u_fearing', side: 'union', type: 'infantry', name: "Morgan's 3rd Brigade (Fearing)", leader: 'Bvt. Brig. Gen. Benjamin Fearing', x: 9, y: 11, hp: 80, order: at(10, 10, 2) },
    { id: 'u_houghtaling', side: 'union', type: 'artillery', name: 'Fourteenth Corps Guns', leader: 'Maj. Charles Houghtaling', x: 8, y: 9, hp: 80, order: at(8, 9, 1) },

    // ---- Confederate: Hoke, across the road ----
    { id: 'c_kirkland', side: 'confederate', type: 'infantry', name: "Kirkland's North Carolinians", leader: 'Brig. Gen. William Kirkland', x: 16, y: 8, hp: 84, order: at(16, 8, 1, 4) },
    { id: 'c_devane', side: 'confederate', type: 'infantry', name: "Clingman's Brigade (Devane)", leader: 'Col. William Devane', x: 16, y: 7, hp: 72, order: at(16, 7, 1, 4) },
    { id: 'c_zachry', side: 'confederate', type: 'infantry', name: "Colquitt's Georgians (Zachry)", leader: 'Col. Charles Zachry', x: 16, y: 10, hp: 84, order: at(16, 10, 1, 4) },
    { id: 'c_hagood', side: 'confederate', type: 'infantry', name: "Hagood's South Carolinians", leader: 'Brig. Gen. Johnson Hagood', x: 16, y: 11, hp: 72, order: at(16, 11, 1, 4) },
    { id: 'c_nethercutt', side: 'confederate', type: 'infantry', name: 'N.C. Junior Reserves', leader: 'Col. John Nethercutt', x: 17, y: 8, hp: 72, order: at(16, 8, 1) },
    { id: 'c_starr', side: 'confederate', type: 'artillery', name: "Starr's Guns", leader: 'Lt. Col. Joseph Starr', x: 17, y: 9, hp: 84, order: at(16, 9, 1, 5) },
    // ---- Confederate: the Army of Tennessee, in the woods ----
    { id: 'c_walthall', side: 'confederate', type: 'infantry', name: "Walthall's Division", leader: 'Maj. Gen. Edward C. Walthall', x: 12, y: 5, hp: 72, order: hidden(12, 6) },
    { id: 'c_loring', side: 'confederate', type: 'infantry', name: "Loring's Division (Jackson)", leader: 'Col. James Jackson', x: 13, y: 5, hp: 72, order: at(12, 6, 1, 3) },
    { id: 'c_palmer', side: 'confederate', type: 'infantry', name: "Stevenson's Tennesseans (Palmer)", leader: 'Brig. Gen. Joseph Palmer', x: 11, y: 4, hp: 84, order: at(11, 6, 1, 3) },
    { id: 'c_pettus', side: 'confederate', type: 'infantry', name: "Stevenson's Alabamians (Pettus)", leader: 'Brig. Gen. Edmund Pettus', x: 12, y: 4, hp: 72, order: at(11, 6, 1, 3) },
    { id: 'c_clayton', side: 'confederate', type: 'infantry', name: "Clayton's Division", leader: 'Maj. Gen. Henry Clayton', x: 10, y: 4, hp: 72, order: hidden(10, 6) },
    { id: 'c_smith', side: 'confederate', type: 'infantry', name: "Cleburne's old Division (Smith)", leader: 'Brig. Gen. James A. Smith', x: 9, y: 4, hp: 72, order: hidden(9, 6) },
    { id: 'c_kenan', side: 'confederate', type: 'infantry', name: "Bate's Division (Kenan)", leader: 'Col. Daniel Kenan', x: 10, y: 5, hp: 60, order: hidden(9, 6) },
    { id: 'c_earle', side: 'confederate', type: 'horse', name: 'Hampton\'s Horse Artillery', leader: 'Capt. William Earle', x: 14, y: 7, hp: 50, order: { kind: 'defend', x: 14, y: 7, radius: 1 } },
  ],

  reinforcements: [
    {
      turn: 3, side: 'union',
      units: [
        { id: 'u_robinson', side: 'union', type: 'infantry', name: "Jackson's 3rd Brigade (Robinson)", leader: 'Brig. Gen. James S. Robinson', x: 0, y: 9, hp: 80 },
        { id: 'u_webb', side: 'union', type: 'artillery', name: "Webster's Napoleons", leader: 'Maj. John A. Reynolds', x: 0, y: 10, hp: 90, order: at(6, 9, 1) },
      ],
    },
    {
      turn: 3, side: 'confederate',
      units: [
        { id: 'c_elliott', side: 'confederate', type: 'infantry', name: "Taliaferro's Division (Elliott)", leader: 'Brig. Gen. Stephen Elliott Jr.', x: 14, y: 3, hp: 96, order: FARM },
        { id: 'c_butler', side: 'confederate', type: 'infantry', name: "Rhett's Regulars (Butler)", leader: 'Col. William Butler', x: 15, y: 3, hp: 84, order: FARM },
        { id: 'c_law', side: 'confederate', type: 'cavalry', name: "Hampton's Cavalry (Law)", leader: 'Brig. Gen. Evander Law', x: 21, y: 12, hp: 84 },
      ],
    },
    {
      turn: 5, side: 'union',
      units: [
        { id: 'u_hawley', side: 'union', type: 'infantry', name: "Jackson's 2nd Brigade (Hawley)", leader: 'Col. William Hawley', x: 0, y: 9, hp: 80 },
        { id: 'u_selfridge', side: 'union', type: 'infantry', name: "Jackson's 1st Brigade (Selfridge)", leader: 'Col. James Selfridge', x: 0, y: 8, hp: 80 },
        { id: 'u_atkins', side: 'union', type: 'cavalry', name: "Kilpatrick's Cavalry (Atkins)", leader: 'Bvt. Brig. Gen. Smith Atkins', x: 0, y: 6, hp: 70, order: at(4, 7, 2) },
      ],
    },
    {
      turn: 4, side: 'confederate',
      units: [
        { id: 'c_kennedy', side: 'confederate', type: 'infantry', name: "McLaws's South Carolinians (Kennedy)", leader: 'Brig. Gen. John Kennedy', x: 15, y: 3, hp: 84, order: FARM },
        { id: 'c_harrison', side: 'confederate', type: 'infantry', name: "McLaws's Georgians (Harrison)", leader: 'Col. George P. Harrison Jr.', x: 16, y: 3, hp: 72, order: FARM },
      ],
    },
    {
      turn: 7, side: 'union',
      units: [
        { id: 'u_cogswell', side: 'union', type: 'infantry', name: "Ward's 3rd Brigade (Cogswell)", leader: 'Bvt. Brig. Gen. William Cogswell', x: 0, y: 9, hp: 90 },
        { id: 'u_case', side: 'union', type: 'infantry', name: "Ward's 1st Brigade (Case)", leader: 'Col. Henry Case', x: 0, y: 8, hp: 80 },
        { id: 'u_dustin', side: 'union', type: 'infantry', name: "Ward's 2nd Brigade (Dustin)", leader: 'Col. Daniel Dustin', x: 0, y: 10, hp: 80 },
      ],
    },
  ],

  characters: [
    { id: 'sherman', name: 'William T. Sherman', title: 'Maj. Gen., riding with the other column', side: 'union', at: { x: 14, y: 20 } },
    { id: 'mower', name: 'Joseph A. Mower', title: 'Maj. Gen., with the other column', side: 'union', at: { x: 16, y: 20 } },
    { id: 'slocum', name: 'Henry W. Slocum', title: 'Maj. Gen., Army of Georgia', side: 'union', units: ['u_webb', 'u_robinson', 'u_hawley'] },
    { id: 'jcdavis', name: 'Jefferson C. Davis', title: 'Bvt. Maj. Gen., Fourteenth Corps', side: 'union', units: ['u_houghtaling', 'u_fearing'] },
    { id: 'carlin', name: 'William P. Carlin', title: 'Brig. Gen., 1st Division, Fourteenth Corps', side: 'union', units: ['u_hobart', 'u_buell', 'u_miles'] },
    { id: 'jdmorgan', name: 'James D. Morgan', title: 'Brig. Gen., 2nd Division, Fourteenth Corps', side: 'union', units: ['u_mitchell', 'u_vandever'] },
    { id: 'aswilliams', name: 'Alpheus S. Williams', title: 'Bvt. Maj. Gen., Twentieth Corps', side: 'union', units: ['u_selfridge', 'u_cogswell', 'u_case', 'u_dustin'] },
    { id: 'kilpatrick', name: 'Judson Kilpatrick', title: 'Bvt. Maj. Gen., cavalry', side: 'union', units: ['u_atkins'] },
    { id: 'johnston', name: 'Joseph E. Johnston', title: 'Gen., Army of the South', side: 'confederate', at: { x: 15, y: 1 } },
    { id: 'bragg', name: 'Braxton Bragg', title: 'Gen., with Hoke', side: 'confederate', units: ['c_nethercutt', 'c_starr'] },
    { id: 'hoke', name: 'Robert Hoke', title: "Maj. Gen., Hoke's Division", side: 'confederate', units: ['c_kirkland', 'c_devane', 'c_zachry', 'c_hagood'] },
    { id: 'hardee', name: 'William J. Hardee', title: 'Lt. Gen., the right wing', side: 'confederate', units: ['c_elliott', 'c_butler'] },
    { id: 'taliaferro', name: 'William B. Taliaferro', title: "Brig. Gen., Taliaferro's Division", side: 'confederate', units: ['c_butler', 'c_elliott'] },
    { id: 'mclaws', name: 'Lafayette McLaws', title: "Maj. Gen., McLaws's Division", side: 'confederate', units: ['c_kennedy', 'c_harrison'] },
    { id: 'apstewart', name: 'Alexander P. Stewart', title: 'Lt. Gen., Army of Tennessee', side: 'confederate', units: ['c_loring', 'c_walthall'] },
    { id: 'dhhill', name: 'D. H. Hill', title: "Maj. Gen., Lee's Corps", side: 'confederate', units: ['c_palmer', 'c_pettus', 'c_clayton'] },
    { id: 'bate', name: 'William B. Bate', title: "Maj. Gen., Cheatham's Corps", side: 'confederate', units: ['c_kenan', 'c_smith'] },
    { id: 'hampton', name: 'Wade Hampton', title: 'Lt. Gen., cavalry', side: 'confederate', units: ['c_law'] },
    { id: 'narrator', name: 'March 1865', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. Henry Slocum. You command half of Maj. Gen. William T. Sherman's army, on the road to Goldsboro, North Carolina. Sherman says there is only some cavalry in front of you. He is a day's march away, with the other half.",
      "Brig. Gen. William Carlin's division is on the road, by the Cole plantation, in the middle of the map. Brig. Gen. James Morgan's is below it, and has built walls of logs without being asked. The woods at the top are very quiet.",
      'The Twentieth Corps is behind you on the road. It arrives on turns 3, 5 and 7, at the west edge of the map.',
      "Make your stand at the Morris farm, on the left. There is a ravine in front of it, which is easy to cross only on the road and just beside it.",
      'VICTORY: If you hold the Morris farm when it gets dark (the end of turn 12), or if you reduce the Confederate army below 10% of its strength, then you have won.',
      'DEFEAT: If the Confederates hold the farm at dark, or if your army falls below 10% of its strength, then you will lose.',
    ],
    confederate: [
      "You are Gen. Joseph E. Johnston, and you command what is left of four Confederate armies. It comes to about 20,000 men, and there will not be any more. Half of Maj. Gen. William T. Sherman's army is on the Goldsboro Road in front of you, and the other half is a day away.",
      'Maj. Gen. Robert Hoke\'s division blocks the road. The Army of Tennessee is in the woods at the top of the map, beside the enemy, and has not been seen.',
      "Lt. Gen. William Hardee's two divisions were given a bad map, and are late. They arrive from Mill Creek Bridge, at the top, on turns 3 and 4. Another Union corps arrives at the left edge on turns 3, 5 and 7.",
      'Come out of the woods and attack them from the side. Then keep going, over the ravine, to the Morris farm on the left, before the rest of them arrive.',
      'VICTORY: If you hold the Morris farm when it gets dark (the end of turn 12), or if you reduce the Union force below 10% of its strength, then you have won.',
      'DEFEAT: If the Union holds the farm at dark, or if your army falls below 10% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is Sunday, March 19, 1865, near Bentonville, North Carolina. The peach trees are in bloom. Some Union men went out before dawn to find breakfast, and found somebody else getting up.' },
        { speaker: 'jcdavis', text: 'I think there is more than cavalry in front of us this morning, General Sherman.' },
        { speaker: 'sherman', text: "No, Jeff, there is nothing there but Dibrell's cavalry. Brush them out of the way.", to: 'jcdavis', aside: '(He really said it to General Jefferson Davis. Then he rode off to join the other half of his army.)' },
        { speaker: 'carlin', text: 'General Davis, I offered a farmer named Cox a guard for his house. He said, "Oh, that won\'t save us!"' },
        { speaker: 'jcdavis', text: 'What did he mean by that, General Carlin?' },
        { speaker: 'carlin', text: 'I did not like to ask.' },
      ],
    },
    {
      id: 'waiting',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'johnston', text: 'Where is General Hardee, with his two divisions?' },
        { speaker: 'hampton', text: 'He is still on the road, General Johnston. The map says that it is twelve miles. The road does not agree.' },
        { speaker: 'johnston', text: 'And how many generals have we got here already?' },
        { speaker: 'apstewart', text: 'There are two full generals, sir, and so many others that some of the brigades have been doing without colonels to make room.' },
      ],
    },
    {
      id: 'no_help',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'slocum', text: 'Take a message to General Sherman. We are meeting a little Confederate cavalry, and I shall not need any help.' },
        { speaker: 'carlin', text: 'My men say that this cavalry does not drive worth a damn, General Slocum.' },
        { speaker: 'jdmorgan', text: 'My boys are cutting logs, and building a wall of them.' },
        { speaker: 'slocum', text: 'Who told them to, General Morgan?', to: 'jdmorgan' },
        { speaker: 'jdmorgan', text: 'Nobody. That is why it is getting done.' },
      ],
    },
    {
      id: 'deserter',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'jcdavis', text: 'We have a prisoner who wants to see you, General Slocum. He says that General Joe Johnston is here in person, with his whole army, to crush one corps of Sherman\'s army.' },
        { speaker: 'slocum', text: 'Prisoners say all kinds of things.' },
        { speaker: 'jcdavis', text: 'One of your own officers knows him, General Slocum. They are from the same town in New York.', aside: '(This is true. He was a Union soldier who had joined the Confederates to get out of a prison camp.)' },
        { speaker: 'slocum', text: 'Oh. Then I had better send General Sherman another message.' },
      ],
    },
    {
      id: 'attack',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3,
      lines: [
        { speaker: 'taliaferro', text: 'General Hardee is here at last, General Johnston, and my division is with him!' },
        { speaker: 'johnston', text: 'Then come out of the woods, and attack!' },
        { speaker: 'bate', text: 'General Cleburne\'s old division is ready, sir. There are not many of them.' },
        { speaker: 'narrator', text: 'The Confederates come out of the pines in two long lines, as if on parade, with the flags very close together. Some of the regiments are no larger than a company.' },
      ],
    },
    {
      id: 'no_use',
      trigger: 'afterAction',
      when: (s) => s.turn >= 3 && ['u_hobart', 'u_buell', 'u_miles'].filter((id) => (unit(s, id)?.hp ?? 0) < 45).length >= 2,
      lines: [
        { speaker: 'carlin', text: 'No use, boys. Fall back!', to: '' },
        { speaker: 'slocum', text: 'Where is General Carlin\'s division going?' },
        { speaker: 'jcdavis', text: 'It is going about a mile, General Slocum, by the look of it.' },
      ],
    },
    {
      id: 'williams_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'aswilliams', text: 'The Twentieth Corps is coming up! Where do you want us, General Slocum?' },
        { speaker: 'slocum', text: 'At the Morris farm, behind the ravine, General Williams, and quickly. The hospital there is packing.' },
        { speaker: 'kilpatrick', text: 'My cavalry is here too! And dressed!', aside: '(Nine days before, the Confederate General Hampton had surprised General Judson Kilpatrick\'s camp at dawn, and Kilpatrick had left it in his underwear.)' },
      ],
    },
    {
      id: 'bragg_asks',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5,
      lines: [
        { speaker: 'bragg', text: 'The Yankees attacked us hard this morning, General Hoke, and I asked for more men.' },
        { speaker: 'hoke', text: 'We had just beaten them back, General Bragg.' },
        { speaker: 'bragg', text: 'Yes. It was hard until then.' },
        { speaker: 'mclaws', text: 'So that is why I have been marching through a swamp for two hours.', to: 'hoke' },
      ],
    },
    {
      id: 'both_sides',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn >= 6 && !!(unit(s, 'u_mitchell') || unit(s, 'u_vandever')),
      lines: [
        { speaker: 'jcdavis', text: 'General Morgan! There are rebels behind you!' },
        { speaker: 'jdmorgan', text: 'I know it. There are rebels in front of me too. We take turns.' },
        { speaker: 'jcdavis', text: 'How do you mean, take turns?' },
        { speaker: 'jdmorgan', text: 'When they come from behind, we climb over the logs and fight them from the other side.', aside: "(They really did. Before the war General James Morgan had been a sailor, lived through a mutiny, and spent two weeks in a lifeboat. This did not worry him much.)" },
      ],
    },
    {
      id: 'hill_flank',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 7,
      lines: [
        { speaker: 'dhhill', text: 'If anybody would come and help my corps, General Stewart, we could get behind the Yankees and capture the lot.' },
        { speaker: 'apstewart', text: 'I have asked everybody, General Hill.' },
        { speaker: 'dhhill', text: 'Then they are all on their way to help somebody else.' },
      ],
    },
    {
      id: 'farm_taken',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'confederate' && u.x === 5 && u.y === 8),
      lines: [
        { speaker: 'hardee', text: 'We have the Morris farm! Hold it until dark!' },
        { speaker: 'slocum', text: 'The Morris farm is my headquarters. My lunch is in there.' },
      ],
    },
    {
      id: 'cogswell',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8,
      lines: [
        { speaker: 'aswilliams', text: 'The last of my men are here now, General Slocum. They have marched since before daylight, and they would like to know who is responsible.' },
        { speaker: 'slocum', text: 'General Johnston is, General Williams. He is straight ahead. And to the left. And to the right.' },
      ],
    },
    {
      id: 'dusk',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 10,
      lines: [
        { speaker: 'johnston', text: 'How long is it until dark, General Hardee?' },
        { speaker: 'hardee', text: 'It is an hour, General Johnston. The smoke is so thick under the pines that some of them think it is dark already.' },
        { speaker: 'johnston', text: 'Then attack once more, toward the Morris farm. By tomorrow General Sherman will be here with the rest of his army.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.6,
      lines: [
        { speaker: 'bate', text: 'I have two divisions, General Johnston, and together they would make a fair brigade.' },
        { speaker: 'johnston', text: 'Your men have done more than I had any right to ask of them.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.6,
      lines: [
        { speaker: 'slocum', text: 'Did my message get to General Sherman?' },
        { speaker: 'jcdavis', text: 'Which one? The one that says you need no help, or one of the others?' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because the Union captured Fort Fisher, General Terry is marching up from the coast to meet General Sherman, who needs fewer men to guard his wagons: Colonel Morton Hunter's brigade is up with General Davis.",
      unit: { id: 'u_hunter', side: 'union', type: 'infantry', name: "Baird's 1st Brigade (Hunter)", leader: 'Col. Morton Hunter', x: 6, y: 9, hp: 80, order: at(6, 8, 2, 6) },
    },
    confederate: {
      text: "Because Fort Fisher held, the port of Wilmington is open, and there is bread for the trains that bring General Hood's old army east: General John C. Brown's old division is in the woods with General Bate.",
      unit: { id: 'c_field', side: 'confederate', type: 'infantry', name: "Brown's Division (Field)", leader: 'Col. Hume Field', x: 11, y: 5, hp: 72, order: hidden(10, 6) },
    },
  },

  outro: {
    union: [
      { speaker: 'slocum', text: 'Tell General Sherman that it was a little more than cavalry.' },
      { speaker: 'sherman', text: 'So I hear, General Slocum. I am bringing the rest of the army.' },
      { speaker: 'narrator', text: 'In the real battle the Union held on too. Two days later General Joseph Mower asked for leave to make "a little reconnaissance," and nearly captured the only bridge behind General Johnston\'s army.' },
      { speaker: 'sherman', text: 'General Mower! Come back here!', to: 'mower' },
      { speaker: 'mower', text: 'I was still reconnoitering, General Sherman.', to: 'sherman' },
      { speaker: 'narrator', text: 'General Sherman later admitted that he should have let him go on. General Johnston got away over the bridge that night. Five weeks later he surrendered to Sherman, and the two of them were friends for the rest of their lives.' },
    ],
    confederate: [
      { speaker: 'hardee', text: 'The Yankees are beaten, General Johnston.' },
      { speaker: 'johnston', text: 'That was one half of General Sherman\'s army. Tomorrow we shall meet the other.' },
      { speaker: 'narrator', text: 'In the real battle General Slocum held on until dark, and General Sherman came up with the rest of his army the next day. It was the last great battle that the Army of Tennessee fought.' },
    ],
  },
};
