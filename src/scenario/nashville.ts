// Battle of Nashville, Tennessee, December 15-16, 1864
//
// One tile is very roughly 600 yards. North is up. Nashville lies in a bend of the
// Cumberland River, behind some of the strongest forts in the West. Hood's line faces it on
// the hills to the south, with its left end held only by five small forts, the redoubts. His
// second line, where the fight of December 16 took place, runs from Shy's Hill in the west
// to Peach Orchard Hill in the east, two miles farther back.
//
// Turns 1 to 7 are December 15, turns 8 to 14 are December 16. Shy's Hill was still called
// Compton's Hill then. It has the name of the colonel who died on it.
//
// Dialog is dramatized, with several lines adapted from what people said or wrote.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=hill  ~=river
//              W=trench or redoubt  t=town  *=Fort Negley and Shy's Hill

import type { GameState, Scenario, Side } from '../engine/types';
import { NASHVILLE_HISTORY } from './nashvilleHistory';

const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const near = (s: GameState, sd: Side, x: number, y: number, r: number) => side(s, sd).some((u) => Math.abs(u.x - x) + Math.abs(u.y - y) <= r);

export const NASHVILLE: Scenario = {
  id: 'nashville-1864',
  title: 'Nashville',
  date: 'December 15-16, 1864',
  blurb:
    'Hood has followed the Union army to Nashville with what is left of his own. He is too weak to attack and too proud to leave. Inside the forts George Thomas gets ready, slowly, ' +
    'while Washington sends him angry telegrams, and then a man to replace him. On December 15 the ice is gone, the fog lifts, and Thomas comes out.',
  history: NASHVILLE_HISTORY,
  terrainNames: { river: 'Cumberland River', fort: 'Trench', hill: 'Hill', road: 'Pike', rail: 'Nashville and Chattanooga Railroad', town: 'Nashville', woods: 'Trees' },
  width: 22,
  height: 15,
  map: [
    '~~~~~~~.tt=tt..~~~~~~~',
    '..f..f=========##..f..',
    '..f.WW=WWW=WW*=W#WW..f',
    '.f....=...=...=.#...f.',
    'f...f.=.h.=...=.#.f...',
    '..f..==...=...=.##....',
    '.f...=.WWW=WWW=WW#W.f.',
    '..f.W=W...=...=..#..f.',
    'f..W.=..f.=.f.=..#.f..',
    '..W.==..f.=..f=..#....',
    '.f..=...ff=...=hh#..f.',
    'f...=..h*W=WWW=hW##.f.',
    '..f==..hh.=...=.f.#...',
    '.f.=.f.hf.=.f.=f..#.f.',
    '...=..f...=...=..f#...',
  ],
  labels: [
    { text: 'Fort Negley', x: 13, y: 2 },
    { text: 'Nashville', aka: ['the city'], x: 10, y: 0.3, area: [[8, 0, 12, 0]] },
    { text: 'Montgomery Hill', x: 8, y: 4 },
    { text: 'Redoubt 1', x: 7, y: 6 },
    { text: 'Redoubt 4', aka: ['the redoubts'], x: 3, y: 8 },
    { text: 'Redoubt 5', x: 2, y: 9 },
    { text: "Shy's Hill", aka: ["Compton's Hill"], x: 8, y: 11, area: [[7, 11, 8, 13, 'h*']] },
    { text: 'Peach Orchard Hill', x: 16, y: 10, area: [[15, 10, 16, 11, 'h']] },
    { text: 'Hillsboro Pike', x: 4, y: 12, area: [[3, 2, 6, 14, '=']] },
    { text: 'Granny White Pike', x: 10, y: 13, area: [[10, 2, 10, 14]] },
    { text: 'Franklin Pike', x: 14, y: 12.5, area: [[14, 3, 14, 14]] },
    { text: 'Lunette', x: 18, y: 6 },
  ],
  firstSide: 'union',
  turnLimit: 14,
  turnLimitWinner: 'confederate',
  routThreshold: { union: 0.1, confederate: 0.2 },
  objectives: [
    { id: 'shys', name: "Shy's Hill", x: 8, y: 11, owner: 'confederate', capturedBy: 'union' },
    { id: 'negley', name: 'Fort Negley', x: 13, y: 2, owner: 'union', capturedBy: 'confederate' },
  ],

  units: [
    // ---- Union: Steedman's detachment ----
    { id: 'u_morgan', side: 'union', type: 'infantry', name: '1st Colored Brigade (Morgan)', leader: 'Col. Thomas J. Morgan', x: 18, y: 3, hp: 85 },
    { id: 'u_thompson', side: 'union', type: 'infantry', name: '2nd Colored Brigade (Thompson)', leader: 'Col. Charles R. Thompson', x: 15, y: 3, hp: 85, order: { kind: 'defend', x: 15, y: 3, radius: 1, untilTurn: 7 } },
    { id: 'u_grosvenor', side: 'union', type: 'infantry', name: "Steedman's 3rd Brigade (Grosvenor)", leader: 'Lt. Col. Charles Grosvenor', x: 17, y: 3, hp: 85 },
    // ---- Union: Wood's IV Corps ----
    { id: 'u_streight', side: 'union', type: 'infantry', name: "Beatty's 1st Brigade (Streight)", leader: 'Col. Abel Streight', x: 12, y: 3, hp: 85, order: { kind: 'defend', x: 12, y: 3, radius: 1, untilTurn: 4 } },
    { id: 'u_post', side: 'union', type: 'infantry', name: "Beatty's 2nd Brigade (Post)", leader: 'Col. Philip S. Post', x: 11, y: 3, hp: 85, order: { kind: 'defend', x: 11, y: 3, radius: 1, untilTurn: 4 } },
    { id: 'u_knefler', side: 'union', type: 'infantry', name: "Beatty's 3rd Brigade (Knefler)", leader: 'Col. Frederick Knefler', x: 13, y: 3, hp: 85, order: { kind: 'defend', x: 13, y: 3, radius: 1, untilTurn: 5 } },
    { id: 'u_opdycke', side: 'union', type: 'infantry', name: "Elliott's 1st Brigade (Opdycke)", leader: 'Col. Emerson Opdycke', x: 9, y: 3, hp: 85, order: { kind: 'defend', x: 9, y: 3, radius: 1, untilTurn: 3 } },
    { id: 'u_kirby', side: 'union', type: 'infantry', name: "Kimball's 1st Brigade (Kirby)", leader: 'Col. Isaac Kirby', x: 8, y: 3, hp: 85, order: { kind: 'defend', x: 8, y: 3, radius: 1, untilTurn: 3 } },
    { id: 'u_goodspeed', side: 'union', type: 'artillery', name: 'IV Corps Guns (Goodspeed)', leader: 'Maj. Wilbur Goodspeed', x: 12, y: 2, hp: 85, order: { kind: 'defend', x: 12, y: 2, radius: 1, untilTurn: 4 } },
    // ---- Union: A. J. Smith's detachment ----
    { id: 'u_mcmillen', side: 'union', type: 'infantry', name: "McArthur's 1st Brigade (McMillen)", leader: 'Col. William McMillen', x: 5, y: 3, hp: 85 },
    { id: 'u_hubbard', side: 'union', type: 'infantry', name: "McArthur's 2nd Brigade (Hubbard)", leader: 'Col. Lucius Hubbard', x: 4, y: 3, hp: 85 },
    { id: 'u_hill', side: 'union', type: 'infantry', name: "McArthur's 3rd Brigade (S. Hill)", leader: 'Col. Sylvester G. Hill', x: 3, y: 3, hp: 85 },
    { id: 'u_gilbert', side: 'union', type: 'infantry', name: "Garrard's 2nd Brigade (Gilbert)", leader: 'Col. James Gilbert', x: 7, y: 3, hp: 85 },
    { id: 'u_reed', side: 'union', type: 'artillery', name: "Smith's Guns (Reed)", leader: 'Capt. Joseph Reed', x: 5, y: 2, hp: 85 },
    // ---- Union: Schofield's XXIII Corps, in reserve ----
    { id: 'u_doolittle', side: 'union', type: 'infantry', name: "Cox's 1st Brigade (Doolittle)", leader: 'Col. Charles Doolittle', x: 7, y: 1, hp: 85, order: { kind: 'defend', x: 7, y: 1, radius: 1, untilTurn: 2 } },
    { id: 'u_stiles', side: 'union', type: 'infantry', name: "Cox's 3rd Brigade (Stiles)", leader: 'Col. Israel Stiles', x: 6, y: 1, hp: 85, order: { kind: 'defend', x: 6, y: 1, radius: 1, untilTurn: 2 } },
    { id: 'u_cooper', side: 'union', type: 'infantry', name: "Couch's 1st Brigade (Cooper)", leader: 'Brig. Gen. Joseph Cooper', x: 8, y: 1, hp: 85, order: { kind: 'defend', x: 8, y: 1, radius: 1, untilTurn: 2 } },
    { id: 'u_mehringer', side: 'union', type: 'infantry', name: "Couch's 3rd Brigade (Mehringer)", leader: 'Col. John Mehringer', x: 9, y: 1, hp: 85, order: { kind: 'defend', x: 9, y: 1, radius: 1, untilTurn: 3 } },
    // ---- Union: Wilson's cavalry ----
    { id: 'u_coon', side: 'union', type: 'cavalry', name: "Hatch's 2nd Brigade (Coon)", leader: 'Col. Datus Coon', x: 2, y: 3, hp: 85 },
    { id: 'u_stewart', side: 'union', type: 'cavalry', name: "Hatch's 1st Brigade (R. Stewart)", leader: 'Col. Robert R. Stewart', x: 1, y: 2, hp: 85 },
    { id: 'u_hammond', side: 'union', type: 'cavalry', name: "Knipe's 1st Brigade (Hammond)", leader: 'Brig. Gen. John Hammond', x: 0, y: 3, hp: 85 },
    { id: 'u_croxton', side: 'union', type: 'cavalry', name: '1st Division (Croxton)', leader: 'Brig. Gen. John Croxton', x: 0, y: 2, hp: 85 },
    { id: 'u_horse', side: 'union', type: 'horse', name: 'Cavalry Corps Horse Artillery', leader: "Horse batteries of Wilson's corps", x: 1, y: 3, hp: 85 },

    // ---- Confederate: Cheatham's Corps ----
    { id: 'c_houghton', side: 'confederate', type: 'infantry', name: "Granbury's Texans (Broughton)", leader: 'Capt. Edward Broughton', x: 18, y: 6, hp: 92, order: { kind: 'defend', x: 18, y: 6, radius: 0 } },
    { id: 'c_govan', side: 'confederate', type: 'infantry', name: "Govan's Arkansans", leader: 'Brig. Gen. Daniel Govan', x: 16, y: 6, hp: 92, order: { kind: 'defend', x: 16, y: 6, radius: 0 } },
    { id: 'c_lowrey', side: 'confederate', type: 'infantry', name: "Lowrey's Brigade", leader: 'Brig. Gen. Mark Lowrey', x: 15, y: 6, hp: 92, order: { kind: 'defend', x: 15, y: 6, radius: 1 } },
    { id: 'c_field', side: 'confederate', type: 'infantry', name: "Maney's Tennesseans (Field)", leader: 'Col. Hume R. Field', x: 14, y: 7, hp: 92, order: { kind: 'defend', x: 14, y: 7, radius: 2 } },
    { id: 'c_watters', side: 'confederate', type: 'infantry', name: "Gist's Brigade (Watters)", leader: 'Lt. Col. Zachariah Watters', x: 13, y: 8, hp: 92, order: { kind: 'defend', x: 11, y: 9, radius: 2 } },
    { id: 'c_tbsmith', side: 'confederate', type: 'infantry', name: "Bate's Tennesseans (T. Smith)", leader: 'Brig. Gen. Thomas B. Smith', x: 8, y: 10, hp: 92, order: { kind: 'defend', x: 8, y: 11, radius: 0 } },
    { id: 'c_lash', side: 'confederate', type: 'infantry', name: "Bate's Floridians (Lash)", leader: 'Maj. Jacob Lash', x: 9, y: 11, hp: 92, order: { kind: 'defend', x: 9, y: 11, radius: 1 } },
    { id: 'c_hoxton', side: 'confederate', type: 'artillery', name: "Cheatham's Guns (Hoxton)", leader: 'Lt. Col. Llewellyn Hoxton', x: 14, y: 6, hp: 92, order: { kind: 'defend', x: 14, y: 6, radius: 1 } },
    // ---- Confederate: S. D. Lee's Corps ----
    { id: 'c_stovall', side: 'confederate', type: 'infantry', name: "Clayton's Division (Stovall)", leader: 'Brig. Gen. Marcellus Stovall', x: 13, y: 6, hp: 92, order: { kind: 'defend', x: 13, y: 6, radius: 0 } },
    { id: 'c_holtzclaw', side: 'confederate', type: 'infantry', name: "Clayton's Division (Holtzclaw)", leader: 'Brig. Gen. James Holtzclaw', x: 12, y: 6, hp: 92, order: { kind: 'defend', x: 12, y: 6, radius: 0 } },
    { id: 'c_gibson', side: 'confederate', type: 'infantry', name: "Clayton's Louisianans (Gibson)", leader: 'Brig. Gen. Randall Gibson', x: 11, y: 6, hp: 92, order: { kind: 'defend', x: 11, y: 6, radius: 0 } },
    { id: 'c_pettus', side: 'confederate', type: 'infantry', name: "Stevenson's Division (Pettus)", leader: 'Brig. Gen. Edmund Pettus', x: 12, y: 7, hp: 92, order: { kind: 'defend', x: 12, y: 7, radius: 1 } },
    { id: 'c_deas', side: 'confederate', type: 'infantry', name: "Johnson's Division (Deas)", leader: 'Brig. Gen. Zachariah Deas', x: 10, y: 8, hp: 92, order: { kind: 'defend', x: 7, y: 8, radius: 2 } },
    { id: 'c_manigault', side: 'confederate', type: 'infantry', name: "Johnson's Division (Butler)", leader: 'Lt. Col. William Butler', x: 9, y: 8, hp: 92, order: { kind: 'defend', x: 6, y: 9, radius: 2 } },
    // ---- Confederate: Stewart's Corps ----
    { id: 'c_featherston', side: 'confederate', type: 'infantry', name: "Loring's Division (Featherston)", leader: 'Brig. Gen. Winfield Featherston', x: 9, y: 6, hp: 92, order: { kind: 'defend', x: 9, y: 6, radius: 0 } },
    { id: 'c_lowry', side: 'confederate', type: 'infantry', name: "Loring's Division (Lowry)", leader: 'Col. Robert Lowry', x: 8, y: 6, hp: 92, order: { kind: 'defend', x: 8, y: 6, radius: 0 } },
    { id: 'c_sears', side: 'confederate', type: 'infantry', name: "French's Division (Sears)", leader: 'Brig. Gen. Claudius Sears', x: 7, y: 6, hp: 92, order: { kind: 'defend', x: 7, y: 6, radius: 0 } },
    { id: 'c_shelley', side: 'confederate', type: 'infantry', name: "Walthall's Division (Shelley)", leader: 'Brig. Gen. Charles Shelley', x: 6, y: 7, hp: 92, order: { kind: 'defend', x: 6, y: 7, radius: 0 } },
    { id: 'c_reynolds', side: 'confederate', type: 'infantry', name: "Walthall's Division (D. Reynolds)", leader: 'Brig. Gen. Daniel Reynolds', x: 5, y: 8, hp: 92, order: { kind: 'defend', x: 5, y: 8, radius: 1 } },
    { id: 'c_coleman', side: 'confederate', type: 'infantry', name: "Ector's Brigade (Coleman)", leader: 'Col. David Coleman', x: 1, y: 5, hp: 92, order: { kind: 'defend', x: 4, y: 9, radius: 2 } },
    { id: 'c_tarrant', side: 'confederate', type: 'artillery', name: 'Redoubt 3 (Tarrant)', leader: 'Capt. Edward Tarrant', x: 4, y: 7, hp: 92, order: { kind: 'defend', x: 4, y: 7, radius: 0 } },
    { id: 'c_lumsden', side: 'confederate', type: 'artillery', name: 'Redoubt 4 (Lumsden)', leader: 'Capt. Charles Lumsden', x: 3, y: 8, hp: 92, order: { kind: 'defend', x: 3, y: 8, radius: 0 } },
    // ---- Confederate: cavalry ----
    { id: 'c_rucker', side: 'confederate', type: 'cavalry', name: "Chalmers's Division (Rucker)", leader: 'Col. Edmund Rucker', x: 1, y: 8, hp: 92, order: { kind: 'defend', x: 3, y: 11, radius: 3 } },
    { id: 'c_engineers', side: 'confederate', type: 'engineer', name: 'Redoubt Builders', leader: 'Maj. Wilbur Foster', x: 5, y: 9, hp: 50, order: { kind: 'hold', radius: 0 } },
  ],

  reinforcements: [],

  characters: [
    { id: 'thomas', name: 'George H. Thomas', title: 'Maj. Gen., commanding at Nashville', side: 'union', at: { x: 10, y: -1 } },
    { id: 'steedman', name: 'James Steedman', title: 'Maj. Gen., District of the Etowah', side: 'union', units: ['u_grosvenor', 'u_morgan', 'u_thompson'] },
    { id: 'ajsmith', name: 'Andrew J. Smith', title: 'Maj. Gen., Army of the Tennessee', side: 'union', units: ['u_gilbert', 'u_reed'] },
    { id: 'mcarthur', name: 'John McArthur', title: "Brig. Gen., Smith's 1st Division", side: 'union', units: ['u_mcmillen', 'u_hubbard', 'u_hill'] },
    { id: 'schofield', name: 'John Schofield', title: 'Maj. Gen., XXIII Corps', side: 'union', units: ['u_cooper', 'u_doolittle', 'u_stiles', 'u_mehringer'] },
    { id: 'wilson', name: 'James Wilson', title: 'Maj. Gen., Cavalry Corps', side: 'union', units: ['u_coon', 'u_stewart', 'u_hammond', 'u_croxton', 'u_horse'] },
    { id: 'hood', name: 'John Bell Hood', title: 'Gen., Army of Tennessee', side: 'confederate', at: { x: 12, y: 15 } },
    { id: 'cheatham', name: 'Benjamin Cheatham', title: "Maj. Gen., Cheatham's Corps", side: 'confederate', units: ['c_hoxton', 'c_field', 'c_watters', 'c_lowrey', 'c_tbsmith', 'c_lash', 'c_govan', 'c_houghton'] },
    { id: 'sdlee', name: 'Stephen D. Lee', title: "Lt. Gen., Lee's Corps", side: 'confederate', units: ['c_pettus', 'c_holtzclaw', 'c_stovall', 'c_gibson', 'c_deas', 'c_manigault'] },
    { id: 'apstewart', name: 'Alexander P. Stewart', title: "Lt. Gen., Stewart's Corps", side: 'confederate', units: ['c_featherston', 'c_lowry', 'c_sears', 'c_shelley', 'c_reynolds', 'c_tarrant', 'c_lumsden', 'c_coleman'] },
    { id: 'bate', name: 'William B. Bate', title: 'Commanding Bate\'s Division', side: 'confederate', units: ['c_tbsmith', 'c_lash'] },
    { id: 'ejohnson', name: 'Edward "Allegheny" Johnson', title: 'Commanding Johnson\'s Division', side: 'confederate', units: ['c_deas', 'c_manigault'] },
    { id: 'narrator', name: 'December 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You command the army at Nashville. It is larger than the enemy\'s, and it is rested. Hood is in front of you, on the hills.',
      "Take Shy's Hill. It holds up the left end of his second line.",
      'His left is weak: five small redoubts, and few men between them. Wheel around it with Smith and the cavalry.',
      'Keep his right busy with Steedman, so that nobody leaves it.',
      "VICTORY: Capture Shy's Hill with infantry within 14 turns, or break the Confederate army (reduce it below 20% strength).",
      'DEFEAT: Lose Fort Negley, fail to win within 14 turns, or fall below 10% strength.',
    ],
    confederate: [
      "You command Hood's army. It is small, cold and tired, and Forrest is away at Murfreesboro with most of the cavalry.",
      "Hold Shy's Hill for two days. The first line and the redoubts only have to win you time.",
      'The blow will fall on your left. Bring brigades over from the right before it is too late.',
      'Fall back from one line to the next while you still can.',
      "VICTORY: Hold Shy's Hill for 14 turns, capture Fort Negley with infantry, or break the Union army (reduce it below 10% strength).",
      "DEFEAT: Lose Shy's Hill, or fall below 20% strength.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'For days ice has covered everything, and horses fall down in the street. From Washington come telegrams: attack at once. General Logan is on his way, with an order in his pocket to take over the army.' },
        { speaker: 'thomas', text: 'Wilson, they treat me like a schoolboy. If they will only let me alone until the ice is gone, I will show them what we can do.', to: 'wilson' },
        { speaker: 'wilson', text: 'It is gone this morning, sir. There is only the fog, and every man of mine who has no horse will go on foot.', to: 'thomas' },
        { speaker: 'thomas', text: 'Then Steedman will knock on his right door, and the rest of us will come in by the left one.', places: ['Lunette', 'the redoubts'] },
      ],
    },
    {
      id: 'hood_waits',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'hood', text: 'Let him come out and break his army on our trenches. Then we walk into the city behind him.', to: 'apstewart', places: ['the city'] },
        { speaker: 'apstewart', text: 'My trenches end at the Hillsboro Pike, General. After that there are five little forts, and they are not finished.', to: 'hood', places: ['the redoubts', 'Hillsboro Pike'] },
      ],
    },
    {
      id: 'steedman',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'steedman', text: 'Most of my Colored Troops have only been allowed to guard railroads. They have been asking for something better to do. Forward!', places: ['Lunette'] },
        { speaker: 'cheatham', text: 'Hold your fire until they are past the lunette. Then let the Texans have them from the side.', places: ['Lunette'] },
      ],
    },
    {
      id: 'redoubts',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'ajsmith', text: 'One little fort with four guns has held up a whole corps for hours. Whoever he is, I would like to shake his hand. Now take it.', to: 'mcarthur', places: ['Redoubt 4'] },
        { speaker: 'wilson', text: 'My troopers are off their horses, and running up the hill with their sabers between their legs. They want to be there before your infantry.', to: 'ajsmith', places: ['Redoubt 5'] },
      ],
    },
    {
      id: 'left_breaks',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5,
      lines: [
        { speaker: 'apstewart', text: 'They are coming at me from the front, from the side, and soon from behind. I need men from the right, and I needed them an hour ago!', to: 'sdlee', places: ['Redoubt 1'] },
        { speaker: 'sdlee', text: 'Johnson is on his way. Hold until dark. It gets dark early in December.', to: 'apstewart' },
      ],
    },
    {
      id: 'night',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 7,
      lines: [
        { speaker: 'narrator', text: 'Night. Grant had already left his own army to come and take over here himself. In Washington he hears the news, and goes no farther.' },
        { speaker: 'hood', text: 'We go back two miles, and stand there. A shorter line is a stronger line.', to: 'cheatham', places: ["Compton's Hill", 'Peach Orchard Hill'] },
        { speaker: 'cheatham', text: 'My men have to dig in the dark, on a hill that they have never seen. They put the trench on the very top. From there nobody can see who is coming up.', to: 'hood', places: ["Compton's Hill"] },
      ],
    },
    {
      id: 'orchard',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 11,
      lines: [
        { speaker: 'steedman', text: 'The Thirteenth Colored Troops go in last, and go the farthest. Whenever their flag falls, somebody picks it up.', places: ['Peach Orchard Hill'] },
        { speaker: 'sdlee', text: 'I have seen many charges. Our own officers will write in their reports how brave that one was.', places: ['Peach Orchard Hill'] },
      ],
    },
    {
      id: 'five_minutes',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 13,
      lines: [
        { speaker: 'schofield', text: 'That hill is strong, and it will cost us dearly. I would like another division before I try it.', to: 'thomas', places: ["Shy's Hill"] },
        { speaker: 'thomas', text: 'The battle must be fought, even if men are killed.', to: 'schofield' },
        { speaker: 'mcarthur', text: 'It will be dark in an hour. Tell General Smith that I attack that hill in five minutes, unless somebody orders me not to.', to: 'ajsmith', places: ["Shy's Hill"] },
      ],
    },
    {
      id: 'shy',
      trigger: 'afterAction',
      when: (s) => s.turn > 7 && near(s, 'union', 8, 11, 1),
      lines: [
        { speaker: 'cheatham', text: 'Colonel Shy is still on the hill with the Twentieth Tennessee. He does not mean to leave it.', places: ["Shy's Hill"] },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'thomas', text: 'General Logan is in Louisville by now. He will want to know how this is going.', to: 'schofield' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'confederate') < 0.45,
      lines: [
        { speaker: 'sdlee', text: "Rally, men! For God's sake, rally! This is the place for brave men to die!", places: ['Franklin Pike'] },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because the trench at Franklin held, Schofield lost few men on the way to Nashville: Casement's brigade is fit to fight, and stands in reserve.",
      unit: { id: 'u_casement', side: 'union', type: 'infantry', name: "Cox's 2nd Brigade (Casement)", leader: 'Col. John Casement', x: 10, y: 1, hp: 70 },
    },
    confederate: {
      text: "Because Hood broke through at Franklin, he does not have to guard his way home: the Missouri brigade is back from the Duck River.",
      unit: { id: 'c_flournoy', side: 'confederate', type: 'infantry', name: "French's Missourians (Flournoy)", leader: 'Col. Peter Flournoy', x: 9, y: 10, hp: 60, order: { kind: 'defend', x: 8, y: 11, radius: 2 } },
    },
  },

  outro: {
    union: [
      { speaker: 'thomas', text: "Dang it to hell, Wilson, didn't I tell you we could lick 'em? Didn't I tell you, if they would only let us alone?", to: 'wilson' },
      { speaker: 'narrator', text: "People said that Thomas never swore. On the Franklin Pike Hood's men were soon singing new words to an old song: the gallant Hood of Texas played hell in Tennessee.", places: ['Franklin Pike'] },
      { speaker: 'steedman', text: 'Go and look at the slope of that hill. Black men and white men lie there side by side. I wonder what my old friends in politics would say if they could see it.', places: ['Peach Orchard Hill'] },
    ],
    confederate: [
      { speaker: 'hood', text: 'They have gone back behind their forts. Now, gentlemen, how do we get in?', to: 'cheatham', places: ['Fort Negley'] },
      { speaker: 'cheatham', text: 'I would be glad of some shoes first, General.', to: 'hood' },
    ],
  },
};
