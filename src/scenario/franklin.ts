// Battle of Franklin, Tennessee, November 30, 1864
//
// One tile is very roughly 250 yards. North is up. The Harpeth River bends around the
// town of Franklin on the north and east. The Union trench runs in an arc south of the
// town, from the river to the river, and the Columbia Pike goes through it at the Carter
// House. Hood's army comes over Winstead Hill in the south, two miles of open fields away.
//
// The distance is shortened, and Fort Granger is drawn closer to the fight than it was, so
// that its guns can reach. Wood's Union division, north of the river, is left out.
//
// Dialog is dramatized, with several lines adapted from what people said or wrote.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=hill  ~=river  F=ford  B=bridge
//              W=trench  o=farmhouse  t=town  *=Carter House and Winstead Hill

import type { GameState, Scenario, Side } from '../engine/types';
import { FRANKLIN_HISTORY } from './franklinHistory';

const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const near = (s: GameState, sd: Side, x: number, y: number, r: number) => side(s, sd).some((u) => Math.abs(u.x - x) + Math.abs(u.y - y) <= r);

export const FRANKLIN: Scenario = {
  id: 'franklin-1864',
  title: 'Franklin',
  date: 'November 30, 1864',
  blurb:
    'Sherman has gone to the sea, and Hood has gone the other way, into Tennessee. Last night a Union army slipped past his sleeping camps. ' +
    'Now it stands with its back to a river, and Hood sends his whole line across two miles of open fields at sunset. It was larger than the charge at Gettysburg, and it cost him six generals.',
  history: FRANKLIN_HISTORY,
  terrainNames: { river: 'Harpeth River', ford: 'Hughes Ford', fort: 'Trench', hill: 'Hill', road: 'Pike', bridge: 'Bridge', rail: 'Nashville and Decatur Railroad', house: 'Farm', town: 'Franklin', woods: 'Trees' },
  width: 22,
  height: 15,
  map: [
    '.f..f.....=..f.#..f..f',
    '~~~~~~....=....#......',
    '.W..f~~~~~B~~~~B~~....',
    '..W..f..tt=tt..#.~.f..',
    'f..W...=======.#.~....',
    '..f.WW.=..=..=.#.~~W..',
    '.f....WW..*..=WWWW~W..',
    '....f..=WW=WWW.##.~.f.',
    'f..f..==..=..=ff#.~...',
    '..f..==...=..=..#f~.f.',
    'f...==..h.=..==.#.~...',
    '.f..=.f...=.f.=o#.~.f.',
    '....=...f.=...=.#.F...',
    '.f.f=.hhh.=.hh=.#.~..f',
    '....=.hhhh*hhh=f#.~...',
  ],
  labels: [
    { text: 'Carter House', x: 10, y: 6 },
    { text: 'Cotton gin', x: 12, y: 7.4, area: [[12, 7, 12, 7]] },
    { text: 'Franklin', aka: ['the town'], x: 9, y: 3, area: [[8, 3, 12, 3]] },
    { text: 'Fort Granger', x: 20, y: 5.5, area: [[19, 5, 19, 6]] },
    { text: 'Winstead Hill', x: 8, y: 13.5, area: [[6, 13, 13, 14, 'h*']] },
    { text: 'Privet Knob', x: 8, y: 10 },
    { text: 'Carnton', x: 15, y: 11 },
    { text: 'Columbia Pike', aka: ['the pike'], x: 10, y: 9, area: [[10, 7, 10, 13]] },
    { text: 'to Nashville', aka: ['the bridges'], x: 10, y: 0.3, area: [[10, 0, 10, 2], [15, 2, 15, 2]] },
    { text: 'Hughes Ford', x: 18, y: 12 },
  ],
  firstSide: 'confederate',
  turnLimit: 14,
  turnLimitWinner: 'union',
  nights: [8, 9, 10, 11, 12, 13, 14],
  routThreshold: { union: 0.1, confederate: 0.1 },
  noRoutWhileWaiting: ['confederate'],
  objectives: [
    { id: 'carter', name: 'Carter House', x: 10, y: 6, owner: 'union', capturedBy: 'confederate' },
    { id: 'winstead', name: 'Winstead Hill', x: 10, y: 14, owner: 'confederate', capturedBy: 'union' },
  ],

  units: [
    // ---- Union: Wagner's division of the IV Corps ----
    { id: 'u_lane', side: 'union', type: 'infantry', name: "Wagner's 2nd Brigade (Lane)", leader: 'Col. John Q. Lane', x: 9, y: 9, order: { kind: 'hold', radius: 0 } },
    { id: 'u_conrad', side: 'union', type: 'infantry', name: "Wagner's 3rd Brigade (Conrad)", leader: 'Col. Joseph Conrad', x: 11, y: 9, order: { kind: 'hold', radius: 0 } },
    { id: 'u_opdycke', side: 'union', type: 'infantry', name: "Wagner's 1st Brigade (Opdycke)", leader: 'Col. Emerson Opdycke', x: 10, y: 4, order: { kind: 'defend', x: 10, y: 6, radius: 0 } },
    // ---- Union: Cox's XXIII Corps, in the trench ----
    { id: 'u_strickland', side: 'union', type: 'infantry', name: "Ruger's 3rd Brigade (Strickland)", leader: 'Col. Silas Strickland', x: 9, y: 7, order: { kind: 'defend', x: 9, y: 7, radius: 0 } },
    { id: 'u_moore', side: 'union', type: 'infantry', name: "Ruger's 2nd Brigade (Moore)", leader: 'Col. Orlando Moore', x: 8, y: 7, order: { kind: 'defend', x: 8, y: 7, radius: 0 } },
    { id: 'u_reilly', side: 'union', type: 'infantry', name: "Cox's 1st Brigade (Reilly)", leader: 'Brig. Gen. James Reilly', x: 11, y: 7, order: { kind: 'defend', x: 11, y: 7, radius: 0 } },
    { id: 'u_white', side: 'union', type: 'infantry', name: "Cox's Reserve, Kentuckians (White)", leader: 'Lt. Col. John S. White', x: 11, y: 5, order: { kind: 'defend', x: 11, y: 6, radius: 1 } },
    { id: 'u_casement', side: 'union', type: 'infantry', name: "Cox's 2nd Brigade (Casement)", leader: 'Col. John Casement', x: 13, y: 7, order: { kind: 'defend', x: 13, y: 7, radius: 1 } },
    { id: 'u_stiles', side: 'union', type: 'infantry', name: "Cox's 3rd Brigade (Stiles)", leader: 'Col. Israel Stiles', x: 16, y: 6, order: { kind: 'defend', x: 16, y: 6, radius: 1 } },
    { id: 'u_scovill', side: 'union', type: 'artillery', name: 'XXIII Corps Guns (Scovill)', leader: 'Lt. Charles Scovill', x: 13, y: 6, order: { kind: 'defend', x: 13, y: 6, radius: 1 } },
    // ---- Union: Kimball's division of the IV Corps ----
    { id: 'u_grose', side: 'union', type: 'infantry', name: "Kimball's 3rd Brigade (Grose)", leader: 'Brig. Gen. William Grose', x: 6, y: 6, order: { kind: 'defend', x: 6, y: 6, radius: 1, untilTurn: 8 } },
    { id: 'u_kirby', side: 'union', type: 'infantry', name: "Kimball's 1st Brigade (Kirby)", leader: 'Col. Isaac Kirby', x: 4, y: 5, order: { kind: 'defend', x: 4, y: 5, radius: 1, reserveFor: 'carter' } },
    { id: 'u_whitaker', side: 'union', type: 'infantry', name: "Kimball's 2nd Brigade (Whitaker)", leader: 'Brig. Gen. Walter Whitaker', x: 3, y: 4, order: { kind: 'defend', x: 3, y: 4, radius: 1, reserveFor: 'carter' } },
    { id: 'u_bridges', side: 'union', type: 'artillery', name: 'IV Corps Guns (Bridges)', leader: 'Capt. Lyman Bridges', x: 8, y: 6, order: { kind: 'defend', x: 8, y: 6, radius: 1 } },
    // ---- Union: across the river ----
    { id: 'u_canby', side: 'union', type: 'artillery', name: "Fort Granger's Guns (Cockerill)", leader: 'Capt. Giles Cockerill', x: 19, y: 6, order: { kind: 'defend', x: 19, y: 6, radius: 0 } },
    { id: 'u_croxton', side: 'union', type: 'cavalry', name: "McCook's 1st Brigade (Croxton)", leader: 'Brig. Gen. John Croxton', x: 20, y: 9, hp: 80, order: { kind: 'defend', x: 19, y: 11, radius: 2, untilTurn: 12, untilGone: ['c_buford', 'c_whjackson'], hunt: ['c_buford', 'c_whjackson'] } },
    { id: 'u_stewart', side: 'union', type: 'cavalry', name: "Hatch's 1st Brigade (R. Stewart)", leader: 'Col. Robert R. Stewart', x: 19, y: 4, hp: 80, order: { kind: 'defend', x: 19, y: 10, radius: 2, untilTurn: 12, untilGone: ['c_buford', 'c_whjackson'], hunt: ['c_buford', 'c_whjackson'] } },
    { id: 'u_coon', side: 'union', type: 'cavalry', name: "Hatch's 2nd Brigade (Coon)", leader: 'Col. Datus Coon', x: 20, y: 3, hp: 80, order: { kind: 'defend', x: 20, y: 11, radius: 2, untilTurn: 12, untilGone: ['c_buford', 'c_whjackson'], hunt: ['c_buford', 'c_whjackson'] } },

    // ---- Confederate: Cheatham's Corps ----
    { id: 'c_gordon', side: 'confederate', type: 'infantry', name: "Brown's Division (Gordon)", leader: 'Brig. Gen. George W. Gordon', x: 9, y: 12, hp: 72 },
    { id: 'c_gist', side: 'confederate', type: 'infantry', name: "Brown's Division (Gist)", leader: 'Brig. Gen. States Rights Gist', x: 8, y: 12, hp: 72 },
    { id: 'c_strahl', side: 'confederate', type: 'infantry', name: "Brown's Division (Strahl)", leader: 'Brig. Gen. Otho Strahl', x: 9, y: 13, hp: 72 },
    { id: 'c_carter', side: 'confederate', type: 'infantry', name: "Brown's Division (Carter)", leader: 'Brig. Gen. John C. Carter', x: 8, y: 13, hp: 72 },
    { id: 'c_govan', side: 'confederate', type: 'infantry', name: "Cleburne's Division (Govan)", leader: 'Brig. Gen. Daniel Govan', x: 11, y: 12, hp: 72 },
    { id: 'c_granbury', side: 'confederate', type: 'infantry', name: "Cleburne's Texans (Granbury)", leader: 'Brig. Gen. Hiram Granbury', x: 11, y: 13, hp: 72 },
    { id: 'c_lowrey', side: 'confederate', type: 'infantry', name: "Cleburne's Division (Lowrey)", leader: 'Brig. Gen. Mark Lowrey', x: 12, y: 12, hp: 72 },
    { id: 'c_tbsmith', side: 'confederate', type: 'infantry', name: "Bate's Division (T. Smith)", leader: 'Brig. Gen. Thomas B. Smith', x: 5, y: 13, hp: 72 },
    { id: 'c_hrjackson', side: 'confederate', type: 'infantry', name: "Bate's Division (H. Jackson)", leader: 'Brig. Gen. Henry R. Jackson', x: 6, y: 12, hp: 72 },
    { id: 'c_bullock', side: 'confederate', type: 'infantry', name: "Bate's Floridians (Bullock)", leader: 'Col. Robert Bullock', x: 5, y: 14, hp: 72 },
    { id: 'c_hoxton', side: 'confederate', type: 'artillery', name: "Cheatham's Guns (Hoxton)", leader: 'Lt. Col. Llewellyn Hoxton', x: 10, y: 13, hp: 72 },
    // ---- Confederate: Stewart's Corps ----
    { id: 'c_cockrell', side: 'confederate', type: 'infantry', name: "French's Missourians (Cockrell)", leader: 'Brig. Gen. Francis Cockrell', x: 12, y: 13, hp: 72 },
    { id: 'c_sears', side: 'confederate', type: 'infantry', name: "French's Division (Sears)", leader: 'Brig. Gen. Claudius Sears', x: 13, y: 13, hp: 72 },
    { id: 'c_quarles', side: 'confederate', type: 'infantry', name: "Walthall's Division (Quarles)", leader: 'Brig. Gen. William Quarles', x: 13, y: 12, hp: 72 },
    { id: 'c_shelley', side: 'confederate', type: 'infantry', name: "Walthall's Division (Shelley)", leader: 'Brig. Gen. Charles Shelley', x: 14, y: 12, hp: 72 },
    { id: 'c_reynolds', side: 'confederate', type: 'infantry', name: "Walthall's Division (D. Reynolds)", leader: 'Brig. Gen. Daniel Reynolds', x: 14, y: 13, hp: 72 },
    { id: 'c_scott', side: 'confederate', type: 'infantry', name: "Loring's Division (Scott)", leader: 'Brig. Gen. Thomas Scott', x: 15, y: 12, hp: 72 },
    { id: 'c_adams', side: 'confederate', type: 'infantry', name: "Loring's Division (J. Adams)", leader: 'Brig. Gen. John Adams', x: 15, y: 13, hp: 72 },
    { id: 'c_featherston', side: 'confederate', type: 'infantry', name: "Loring's Division (Featherston)", leader: 'Brig. Gen. Winfield Featherston', x: 17, y: 12, hp: 72 },
    { id: 'c_truehart', side: 'confederate', type: 'artillery', name: "Stewart's Guns (Truehart)", leader: 'Maj. Daniel Truehart', x: 14, y: 14, hp: 72 },
    // ---- Confederate: Forrest's cavalry ----
    { id: 'c_chalmers', side: 'confederate', type: 'cavalry', name: "Chalmers's Cavalry Division", leader: 'Brig. Gen. James Chalmers', x: 2, y: 12, hp: 72, order: { kind: 'defend', x: 4, y: 9, radius: 3, untilTurn: 8 } },
    { id: 'c_buford', side: 'confederate', type: 'cavalry', name: "Buford's Cavalry Division", leader: 'Brig. Gen. Abraham Buford', x: 17, y: 13, order: { kind: 'defend', x: 19, y: 8, radius: 2 } },
    { id: 'c_whjackson', side: 'confederate', type: 'cavalry', name: "W. Jackson's Cavalry Division", leader: 'Brig. Gen. William H. Jackson', x: 20, y: 13, order: { kind: 'defend', x: 20, y: 8, radius: 2 } },
    { id: 'c_morton', side: 'confederate', type: 'horse', name: "Forrest's Horse Artillery (Morton)", leader: 'Capt. John W. Morton', x: 19, y: 13, hp: 83, order: { kind: 'defend', x: 19, y: 9, radius: 2 } },
    { id: 'u_engineers', side: 'union', type: 'engineer', name: 'Twining\'s Engineers', leader: 'Capt. William Twining', x: 12, y: 4, hp: 55, order: { kind: 'defend', x: 10, y: 3, radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 8, side: 'confederate',
      units: [
        { id: 'c_deas', side: 'confederate', type: 'infantry', name: "Johnson's Alabamians (Deas)", leader: 'Brig. Gen. Zachariah Deas', x: 9, y: 14, hp: 72 },
        { id: 'c_manigault', side: 'confederate', type: 'infantry', name: "Johnson's Division (Manigault)", leader: 'Brig. Gen. Arthur Manigault', x: 8, y: 14, hp: 72 },
        { id: 'c_sharp', side: 'confederate', type: 'infantry', name: "Johnson's Mississippians (Sharp)", leader: 'Brig. Gen. Jacob Sharp', x: 7, y: 14, hp: 72 },
        { id: 'c_brantley', side: 'confederate', type: 'infantry', name: "Johnson's Mississippians (Brantley)", leader: 'Brig. Gen. William Brantley', x: 11, y: 14, hp: 72 },
      ],
    },
  ],

  characters: [
    { id: 'schofield', name: 'John Schofield', title: 'Maj. Gen., commanding at Franklin', side: 'union', units: ['u_canby'], at: { x: 19, y: 6 } },
    { id: 'stanley', name: 'David Stanley', title: 'Maj. Gen., IV Corps', side: 'union', units: ['u_grose', 'u_kirby', 'u_whitaker', 'u_bridges', 'u_lane', 'u_conrad'], at: { x: 10, y: 3 } },
    { id: 'opdycke', name: 'Emerson Opdycke', title: 'Col., IV Corps', side: 'union', units: ['u_opdycke'] },
    { id: 'cox', name: 'Jacob Cox', title: 'Brig. Gen., XXIII Corps', side: 'union', units: ['u_reilly', 'u_strickland', 'u_casement', 'u_stiles', 'u_moore', 'u_white', 'u_scovill'] },
    { id: 'wilson', name: 'James Wilson', title: 'Maj. Gen., Cavalry Corps', side: 'union', units: ['u_stewart', 'u_coon', 'u_croxton'] },
    { id: 'hood', name: 'John Bell Hood', title: 'Gen., Army of Tennessee', side: 'confederate', at: { x: 9, y: 15 } },
    { id: 'cheatham', name: 'Benjamin Cheatham', title: "Maj. Gen., Cheatham's Corps", side: 'confederate', units: ['c_hoxton', 'c_gist', 'c_gordon', 'c_strahl', 'c_carter', 'c_tbsmith', 'c_bullock', 'c_hrjackson'] },
    { id: 'cleburne', name: 'Patrick Cleburne', title: "Maj. Gen., Cleburne's Division", side: 'confederate', units: ['c_govan', 'c_granbury', 'c_lowrey'] },
    { id: 'apstewart', name: 'Alexander P. Stewart', title: "Lt. Gen., Stewart's Corps", side: 'confederate', units: ['c_shelley', 'c_quarles', 'c_reynolds', 'c_cockrell', 'c_sears', 'c_scott', 'c_adams', 'c_featherston', 'c_truehart'] },
    { id: 'forrest', name: 'Nathan B. Forrest', title: 'Maj. Gen., Cavalry Corps', side: 'confederate', units: ['c_buford', 'c_whjackson', 'c_chalmers', 'c_morton'] },
    { id: 'bate', name: 'William B. Bate', title: 'Commanding Bate\'s Division', side: 'confederate', units: ['c_tbsmith', 'c_bullock', 'c_hrjackson'] },
    { id: 'ejohnson', name: 'Edward "Allegheny" Johnson', title: 'Commanding Johnson\'s Division', side: 'confederate', units: ['c_deas', 'c_manigault', 'c_sharp', 'c_brantley'] },
    { id: 'narrator', name: 'November 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You command the army at Franklin. The river is behind you, and the wagons are still crossing it.',
      'Hold the Carter House until midnight. The trench is strong, but there is a gap where the pike goes through.',
      'Two of Wagner\'s brigades were left out in front by mistake. Bring them in on your first turn, or lose them.',
      'Opdycke stands behind the gap. Keep him there. Fort Granger shoots across the river.',
      'VICTORY: Hold the Carter House for 14 turns, capture Winstead Hill with infantry, or break the Confederate army (reduce it below 10% strength after turn 8).',
      'DEFEAT: Lose the Carter House, or fall below 10% strength.',
    ],
    confederate: [
      "You command Hood's army. The enemy's trench is two miles away, over open fields.",
      'Take the Carter House. The gap in the trench is right beside it.',
      'Two brigades stand out in front. Break them, and follow them in so closely that nobody dares to shoot.',
      'On the right the river squeezes you together, and Fort Granger shoots into your side. Johnson arrives on turn 8.',
      'VICTORY: Capture the Carter House with infantry (it takes two or more turns), or break the Union army (reduce it below 10% strength).',
      'DEFEAT: Lose Winstead Hill, fail to win within 14 turns, or fall below 10% strength after turn 8.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: "Last night a Union army marched past Hood's camps in the dark, so close that its men lit their pipes at the enemy's fires. Nobody stopped them. This morning Hood was as wrathy as a rattlesnake." },
        { speaker: 'hood', text: 'We will make the fight! They have had a few hours to dig here. At Nashville they have been digging for three years.', to: 'cheatham' },
        { speaker: 'cheatham', text: "I don't like the looks of this fight, General. They have a good position, and it is well fortified.", to: 'hood', places: ['Carter House'] },
        { speaker: 'forrest', text: 'Give me one strong division of infantry with my cavalry, and within two hours I will flank them out of those works.', to: 'hood', places: ['Hughes Ford'] },
        { speaker: 'hood', text: 'No. Go over them.', to: 'forrest' },
      ],
    },
    {
      id: 'mistake',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 1,
      lines: [
        { speaker: 'opdycke', text: 'General Wagner wanted my brigade to stop out there too, in the open. I told him that troops in front of the works only get in the way of those behind, and I marched on. We are cooking our dinner.', places: ['Columbia Pike'] },
        { speaker: 'cox', text: 'Then who are those two brigades in front? They will hide the enemy from every gun that I have!', places: ['Columbia Pike'] },
      ],
    },
    {
      id: 'like_men',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2,
      lines: [
        { speaker: 'narrator', text: 'Twenty thousand men step off together. The bands play. Rabbits and quail run ahead of them through the grass.' },
        { speaker: 'cleburne', text: 'Well, Govan, if we are to die, let us die like men.' },
      ],
    },
    {
      id: 'go_in',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4,
      lines: [
        { speaker: 'narrator', text: 'A cry goes along the whole line: "Go into the works with them!"' },
        { speaker: 'apstewart', text: 'The river is pushing my divisions into one another, and there is a hedge in front that a rabbit could not get through. And those guns across the river can see down the whole line.', places: ['Fort Granger'] },
      ],
    },
    {
      id: 'breach',
      trigger: 'afterAction',
      when: (s) => near(s, 'confederate', 10, 6, 1),
      lines: [
        { speaker: 'opdycke', text: 'Leave the coffee! First Brigade, forward to the works!', places: ['Carter House'] },
        { speaker: 'stanley', text: 'I had an order for him, but he was already doing it. So I rode along.' },
      ],
    },
    {
      id: 'cellar',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6,
      lines: [
        { speaker: 'narrator', text: 'The Carter family is in the cellar, more than twenty people. One of the sons, Captain Tod Carter, is outside. He has not been home for three years, and he is coming now, with the other army.', places: ['Carter House'] },
      ],
    },
    {
      id: 'cleburne_horse',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'cheatham', text: 'Two horses have been shot under Cleburne. He was last seen on foot, near the cotton gin, waving his cap.', places: ['Cotton gin'] },
        { speaker: 'apstewart', text: 'John Adams rode his horse right onto the top of their trench. The enemy shouted to each other not to shoot him. Somebody did.' },
      ],
    },
    {
      id: 'wilson',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'wilson', text: 'Forrest is over the river, with half his men. He was not given the other half, or any infantry. Put him back!', places: ['Hughes Ford'] },
      ],
    },
    {
      id: 'johnson',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 9,
      lines: [
        { speaker: 'hood', text: 'One more division has come up. Send it in, by torchlight if you must. The line will break.', to: 'cheatham' },
        { speaker: 'cheatham', text: 'I have no staff officer left who can show it the way. Tell them not to shoot at the ditch. It is full of our own men.', to: 'hood' },
      ],
    },
    {
      id: 'midnight',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 13,
      lines: [
        { speaker: 'cox', text: 'Let us stay, sir. He has broken his army on this ditch. In the morning we can finish it.', to: 'schofield' },
        { speaker: 'schofield', text: 'General Thomas wants us at Nashville. We cross the river at eleven. Put blankets on the planks of the bridge.', to: 'cox', places: ['to Nashville'] },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.45,
      lines: [
        { speaker: 'schofield', text: 'If they get to the bridge before us, there is no army left between them and Nashville.', to: 'cox', places: ['to Nashville'] },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'cheatham', text: 'You could walk all over that field on dead men, and never touch the ground.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because Price was beaten at Westport, A. J. Smith's men are on their way from Missouri, and there are more hands for everything: Post's brigade does not have to guard the bridges, and waits in the town.",
      unit: { id: 'u_post', side: 'union', type: 'infantry', name: "Wood's 2nd Brigade (Post)", leader: 'Col. Philip S. Post', x: 9, y: 5, hp: 60, order: { kind: 'defend', x: 9, y: 6, radius: 1 } },
    },
    confederate: {
      text: "Because Price won at Westport, A. J. Smith's men are still in Missouri looking for him, and Hood's wagons need no guard: J. A. Smith's Georgians are back with Cleburne.",
      unit: { id: 'c_jasmith', side: 'confederate', type: 'infantry', name: "Cleburne's Georgians (J. Smith)", leader: 'Brig. Gen. James A. Smith', x: 10, y: 12, hp: 72 },
    },
  },

  outro: {
    union: [
      { speaker: 'opdycke', text: 'My pistol is broken. I must have hit somebody with it.' },
      { speaker: 'narrator', text: 'In the morning Franklin was quiet, and every house was a hospital. Four dead generals lay side by side on the porch at Carnton. The Carters had found their son in the night, with a lantern, a few hundred yards from the door.', places: ['Carnton', 'Carter House'] },
      { speaker: 'hood', text: 'We hold the field. On to Nashville.', to: 'cheatham' },
    ],
    confederate: [
      { speaker: 'hood', text: 'You see, gentlemen? The army can still charge. How far is it to Nashville?', to: 'cheatham' },
      { speaker: 'cheatham', text: 'Eighteen miles, sir. I would like to count who is left first.', to: 'hood' },
    ],
  },
};
