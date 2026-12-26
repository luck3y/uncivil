// Camp of instruction, Bailey's Cross Roads, Virginia, November 1861: the tutorial.
//
// After Bull Run, McClellan spent the autumn turning the volunteers around Washington
// into an army. On November 20, 1861 he reviewed about 65,000 of them at Bailey's
// Cross Roads, with President Lincoln watching. The regiments and officers here
// were all in the army around Washington that autumn, but this mock battle is
// invented for the lesson, and the game says so. The Potomac, really a few miles
// east, is drawn along the right edge so that the gunboats have water. The navy had no
// ironclad on the Potomac yet, so the umpires use a barge, which is a joke. Regiments that play the enemy
// show in grey, so that they are easy to tell apart. The map is drawn loosely.
//
// Main sources: the National Park Service and Wikipedia articles on the Army of
// the Potomac in 1861, Berdan's Sharpshooters, the horse artillery brigade, the
// 50th New York Engineers, the 4th Connecticut (heavy artillery from January 1862), Albert Myer's Signal Corps and the Potomac Flotilla.
//
// Map legend:  .=fields  ==road  f=woods  h=hill  ~=creek  w=the Potomac  F=ford  B=bridge  o=farmhouse  t=village  *=objective

import type { Scenario } from '../engine/types';

const MAINE = 'u_6maine';
const WISCONSIN = 'u_5wis';
const BERDAN = 'u_berdan';
const GRIFFIN = 'u_griffin';
const RESERVES = 'u_reserves';
const CAVALRY = 'u_5cav';
const TIDBALL = 'u_tidball';
const WAGONS = 'u_wagons';
const VISITORS = 'u_visitors';
const ENGINEERS = 'u_50ny';
const SIGNAL = 'u_myer';
const FLOTILLA = 'u_flotilla';
const AMBULANCE = 'u_ambulance';
const ORDNANCE = 'u_ordnance';
const IRONCLAD = 'u_ironclad';
const MORTAR = 'u_mortar';
const PICKETS = 'c_pickets';
const GUARD = 'c_guard';
const SECOND = 'c_second';
const BATTERY = 'c_battery';
const RAIDERS = 'c_raiders';

const CROSSROADS = { x: 12, y: 7 };

export const CAMP: Scenario = {
  id: 'camp-1861',
  title: 'Camp of Instruction',
  date: 'November 1861',
  blurb: "Learn to play in a mock battle at Bailey's Cross Roads, where McClellan drilled the new Army of the Potomac.",
  terrainNames: { river: 'Holmes Run', water: 'Potomac River' },
  width: 22,
  height: 15,
  map: [
    '.....~......=.......ww',
    '.....~..h...=.......ww',
    '.....F..hh..=...hh..ww',
    '...f.~......=...hh..ww',
    '...f.~......=.ff....ww',
    '.o...~....h.=..f....ww',
    '.....~...h..=.....o.ww', // the street is open, so that Griffin's guns on the hill can see the crossroads
    '=====B=====t*t======ww',
    '.....~...o..t.......ww',
    '.....~......=.....f.ww',
    '.....~...fff=.....f.ww',
    '.....~......=.......ww',
    '.....F......=.......ww',
    'f....~......=......fww',
    '.....~......=.......ww',
  ],
  labels: [
    { text: "Bailey's Cross Roads", aka: ['the crossroads'], x: 12, y: 5.6, area: [[11, 6, 13, 8, 't*']] },
    { text: "Munson's Hill", x: 16.5, y: 1.5, area: [[16, 2, 17, 3, 'h']] },
    { text: "Upton's Hill", x: 8.5, y: 0.5, area: [[8, 1, 9, 2, 'h']] },
    { text: 'Reviewing ground', x: 2, y: 10.5, area: [[0, 8, 4, 14, '.']] },
    { text: 'Leesburg Pike', x: 18, y: 6.6 },
    { text: 'Columbia Pike', x: 12, y: 12.6 },
    { text: 'Potomac River', aka: ['the Potomac', 'the river'], x: 20.5, y: 10.6, area: [[20, 0, 21, 14, 'w']] },
  ],
  firstSide: 'union',
  advanced: ['contested', 'dismount'], // the lessons say what the usual rules are
  turnLimit: 8,
  turnLimitWinner: 'union',
  routThreshold: { union: 0, confederate: 0 },
  objectives: [{ id: 'crossroads', name: "Bailey's Cross Roads", x: CROSSROADS.x, y: CROSSROADS.y, owner: 'confederate', capturedBy: 'union' }],

  units: [
    { id: MAINE, side: 'union', type: 'infantry', name: '6th Maine', leader: 'Col. Hiram Burnham', x: 8, y: 6 },
    { id: WISCONSIN, side: 'union', type: 'infantry', name: '5th Wisconsin', leader: 'Col. Amasa Cobb', x: 9, y: 8 },
    { id: BERDAN, side: 'union', type: 'sharpshooter', name: '1st U.S. Sharpshooters', leader: 'Col. Hiram Berdan', x: 12, y: 4 },
    { id: GRIFFIN, side: 'union', type: 'artillery', name: 'Battery D, 5th U.S.', leader: 'Capt. Charles Griffin', x: 7, y: 7 },
    { id: RESERVES, side: 'union', type: 'infantry', name: '1st Pennsylvania Reserves', leader: 'Col. R. Biddle Roberts', x: 2, y: 1 },
    { id: CAVALRY, side: 'union', type: 'cavalry', name: '5th U.S. Cavalry', leader: 'Regular cavalry', x: 6, y: 10 },
    { id: WAGONS, side: 'union', type: 'wagon', name: 'Supply Train', leader: "Quartermaster's Department", x: 3, y: 10 },
    { id: VISITORS, side: 'union', type: 'civilian', name: 'Visitors from Washington', leader: 'Come to watch the drill', x: 2, y: 12 },
    { id: ENGINEERS, side: 'union', type: 'engineer', name: '50th New York Engineers', leader: 'Col. Charles B. Stuart', x: 4, y: 9 },
    { id: SIGNAL, side: 'union', type: 'signal', name: 'Signal Camp of Instruction', leader: 'Maj. Albert J. Myer', x: 9, y: 4 },
    { id: AMBULANCE, side: 'union', type: 'ambulance', name: 'Ambulances', leader: 'Surg. Charles S. Tripler', x: 8, y: 8 },
    { id: ORDNANCE, side: 'union', type: 'ordnance', name: 'Ordnance Wagons', leader: 'Ammunition for the line', x: 6, y: 6 },
    { id: MORTAR, side: 'union', type: 'mortar', name: '4th Connecticut, with a Mortar', leader: 'Col. Robert O. Tyler', x: 12, y: 3 },
    { id: FLOTILLA, side: 'union', type: 'gunboat', name: 'Potomac Flotilla', leader: 'Cmdr. Thomas Craven', x: 21, y: 14 },
    { id: IRONCLAD, side: 'union', type: 'ironclad', name: 'Barge Marked "Ironclad"', leader: 'On loan from next year', x: 21, y: 11 },
    { id: GUARD, side: 'confederate', type: 'infantry', name: 'Opposing Force: Village Guard', leader: 'Playing the enemy for the day', x: 12, y: 7, hp: 40 },
    { id: SECOND, side: 'confederate', type: 'infantry', name: 'Opposing Force: Second Line', leader: 'Playing the enemy for the day', x: 14, y: 8, hp: 70 },
    { id: BATTERY, side: 'confederate', type: 'artillery', name: 'Opposing Force: Hill Battery', leader: 'Playing the enemy for the day', x: 16, y: 3, hp: 90 },
    { id: RAIDERS, side: 'confederate', type: 'cavalry', name: 'Opposing Force: Raiders', leader: 'Playing the enemy for the day', x: 13, y: 12, hp: 40 },
    { id: PICKETS, side: 'confederate', type: 'infantry', name: 'Opposing Force: River Pickets', leader: 'Playing the enemy for the day', x: 18, y: 9, hp: 75 },
  ],
  reinforcements: [
    { turn: 2, side: 'union', from: 'west', units: [{ id: TIDBALL, side: 'union', type: 'horse', name: 'Battery A, 2nd U.S. (Horse)', leader: 'Capt. John C. Tidball', x: 0, y: 12 }] },
  ],

  characters: [
    { id: 'mcclellan', name: 'George B. McClellan', title: 'Maj. Gen., commanding the Army of the Potomac', side: 'union', at: { x: 3, y: 7 } },
    { id: 'lincoln', name: 'Abraham Lincoln', title: 'President, come to see the army', side: 'union', at: { x: 1, y: 9 } },
    { id: 'hancock', name: 'Winfield Scott Hancock', title: "Brig. Gen., brigade in Smith's Division", side: 'union', units: [MAINE, WISCONSIN] },
    { id: 'berdan', name: 'Hiram Berdan', title: 'Col., 1st U.S. Sharpshooters', side: 'union', units: [BERDAN] },
    { id: 'griffin', name: 'Charles Griffin', title: 'Capt., Battery D, 5th U.S. Artillery', side: 'union', units: [GRIFFIN] },
    { id: 'reynolds', name: 'John F. Reynolds', title: 'Brig. Gen., 1st Brigade, Pennsylvania Reserves', side: 'union', units: [RESERVES] },
    { id: 'myer', name: 'Albert J. Myer', title: 'Maj., Signal Officer of the Army', side: 'union', units: [SIGNAL] },
    { id: 'narrator', name: 'November 1861', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You command a mock battle at Bailey's Cross Roads, Virginia, where General McClellan is drilling the new Army of the Potomac.",
      'This is a guided lesson. You will learn every kind of unit, how to take objectives, reinforcements, and marching orders that last several turns.',
      'The box at the lower right always says what to do next. Gold outlines on the map show where. The list above it shows every lesson, and ticks them off as you go.',
      'Take your time. Nothing happens until you act, and you cannot lose.',
    ],
    confederate: [],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: "Bailey's Cross Roads, Virginia, November 1861. Since the defeat at Bull Run, the volunteers around Washington have drilled every day." },
        { speaker: 'mcclellan', text: 'Today we practice a battle, gentlemen. Some regiments will play the enemy. On the map they wear grey, so you can tell them apart.' },
        { speaker: 'narrator', text: 'The regiments and officers are real, but this mock battle is made up for the lesson. Umpires judge the hits: lost health means men ruled out of action.' },
        { speaker: 'lincoln', text: 'I have come to see what the army can do. Carry on, General.', to: 'mcclellan' },
      ],
    },
  ],

  tutorial: {
    steps: [
      // turn 1
      {
        title: 'Move a unit',
        lines: [
          { speaker: 'mcclellan', text: 'First, moving. General Hancock, bring the 6th Maine forward.', to: 'hancock' },
          { speaker: 'narrator', text: 'Click a unit to select it. Blue tiles show how far it can go this turn. Click one to move there, then choose Wait to finish.' },
        ],
        hint: 'Click the 6th Maine (gold outline), then the gold tile two steps east. Then choose Wait.',
        task: { unit: MAINE, to: { x: 10, y: 6 } },
      },
      {
        title: 'Sharpshooters: take cover',
        lines: [
          { speaker: 'berdan', text: 'My sharpshooters will take the woods, under the enemy battery on the hill.', to: 'mcclellan' },
          { speaker: 'narrator', text: 'Ground matters. Point at any tile to see its stars in the side panel: each star cuts the damage taken there. Woods give two, hills and villages three, roads none.' },
          { speaker: 'narrator', text: 'Sharpshooters get an extra star in woods, farms and villages. They fire from 1 or 2 tiles away, never fire back, and cannot move and fire in the same turn.' },
        ],
        hint: 'Move the 1st U.S. Sharpshooters into the gold tile in the woods. Then choose Wait.',
        task: { unit: BERDAN, to: { x: 15, y: 4 } },
      },
      {
        title: 'Artillery: move to a hill',
        lines: [
          { speaker: 'griffin', text: 'From that rise my guns will reach the crossroads.', to: 'mcclellan' },
          { speaker: 'narrator', text: 'Artillery fires from 2 or 3 tiles away, or 4 from a hill. It cannot move and fire in the same turn, so move it this turn and fire the next.' },
          { speaker: 'narrator', text: 'Guns cannot fire through woods, hills or buildings, only from them and into them. From here they can see down the street to the crossroads.' },
        ],
        hint: "Move Griffin's Battery D onto the gold hill tile. Then choose Wait.",
        task: { unit: GRIFFIN, to: { x: 9, y: 6 } },
      },
      {
        title: 'Give marching orders',
        lines: [
          { speaker: 'mcclellan', text: "General Reynolds, take your Pennsylvanians to Upton's Hill. It is too far to reach today.", to: 'reynolds' },
          { speaker: 'narrator', text: 'For a long move, give marching orders. Select the unit and click a tile beyond its reach: dotted boxes show the way, with the turn it gets to each stop. Then choose March.' },
          { speaker: 'narrator', text: 'Each time you end your turn, the unit marches on by itself, around the creek by the cheapest way. It halts if the enemy comes within 3 tiles.' },
        ],
        hint: "Click the 1st Pennsylvania Reserves, then the gold tile on Upton's Hill. Choose March.",
        task: { unit: RESERVES, to: { x: 4, y: 2 }, march: { x: 8, y: 2 } },
      },
      {
        title: 'Engineers: lay a bridge',
        lines: [
          { speaker: 'mcclellan', text: 'The New York Engineers will bridge Holmes Run, so the rear need not wait on the fords.' },
          { speaker: 'narrator', text: 'Engineers carry few rifles. An engineer that has not moved can lay a bridge over a creek next to it, burn a bridge, or dig earthworks: three stars of cover, for itself or a friend beside it.' },
        ],
        hint: 'Click the 50th New York Engineers, then click them again to stay put. Choose Lay bridge, then click the gold creek tile.',
        task: { unit: ENGINEERS, to: { x: 4, y: 9 }, work: 'bridge', at: { x: 5, y: 9 } },
      },
      {
        title: 'Signal Corps: watch from a hill',
        lines: [
          { speaker: 'myer', text: 'Give my flagmen that rise, General, and Captain Griffin will know where every shot falls.', to: 'mcclellan' },
          { speaker: 'narrator', text: 'The Signal Corps cannot fight. On a hill, it watches 4 tiles around, and your guns hit anything there 15% harder. Keep it out of reach: it is easily lost.' },
        ],
        hint: 'Move the Signal Camp of Instruction onto the gold hill tile. Then choose Wait.',
        task: { unit: SIGNAL, to: { x: 10, y: 5 } },
      },
      {
        title: 'Gunboat: steam up the river',
        lines: [
          { speaker: 'narrator', text: 'Commander Craven has brought a gunboat of the Potomac Flotilla up the river.' },
          { speaker: 'narrator', text: 'Gunboats keep to deep water. They are fast, with heavy guns, but their sides are only wood: guns on the shore hurt them badly.' },
        ],
        hint: 'Move the Potomac Flotilla up the river to the gold tile. Then choose Wait.',
        task: { unit: FLOTILLA, to: { x: 21, y: 12 } },
      },
      {
        title: 'Ironclad: draw their fire',
        lines: [
          { speaker: 'lincoln', text: 'General, that barge has the word "Ironclad" painted on it.', to: 'mcclellan' },
          { speaker: 'mcclellan', text: 'The navy has not finished building one, Mr. President. The umpires ask us to use our imagination.', to: 'lincoln' },
          { speaker: 'narrator', text: 'Ironclads also keep to deep water. They are slower than gunboats, but shrug off rifle fire, so they can lie close to the shore and draw it.' },
        ],
        hint: 'Move the barge marked "Ironclad" up to the gold tile, close to the River Pickets. Then choose Wait.',
        task: { unit: IRONCLAD, to: { x: 20, y: 9 } },
      },
      {
        title: 'End the turn',
        lines: [
          { speaker: 'reynolds', text: 'We are on the way.', to: 'mcclellan' },
          { speaker: 'narrator', text: 'Reynolds is one of the famous commanders: each lends the units they lead one advantage. His men move one tile farther. Select a unit to see its commander in the side panel.' },
          { speaker: 'narrator', text: 'See the arrow at the left edge of the map? It marks troops arriving next turn. Click it to see who is coming. Each unit moves and acts once a turn; when you are done, end your turn.' },
        ],
        hint: 'Press End Turn (or the {endTurn} key). If the game warns that units can still act, press End Turn again.',
        task: { endTurn: true },
      },
      // turn 2
      {
        title: "See an enemy's reach",
        lines: [
          { speaker: 'narrator', text: "Captain Tidball's horse battery has arrived at the edge of the map. And enemy raiders have ridden up to the far bank of the creek." },
          { speaker: 'narrator', text: 'Click an enemy unit to see how far it can go next turn. It is the best way to see trouble coming.' },
        ],
        hint: 'Click the Raiders (gold outline) to see where they could go.',
        task: { look: RAIDERS },
      },
      {
        title: 'Civilians: keep them safe',
        lines: [
          { speaker: 'narrator', text: 'The raiders can cross the ford and reach the visitors. Civilians cannot fight: any attack scatters them. In some battles you must keep them safe, or get them away.' },
        ],
        hint: 'Move the Visitors from Washington to the gold tile, out of reach. Then choose Wait.',
        task: { unit: VISITORS, to: { x: 1, y: 10 } },
      },
      {
        title: 'Wagons: keep them back',
        lines: [{ speaker: 'narrator', text: "Wagons carry an army's food and ammunition. They cannot fight either, and any attack takes them. Keep them back, behind the fighting." }],
        hint: 'Move the Supply Train up the road to the gold tile. Then choose Wait.',
        task: { unit: WAGONS, to: { x: 2, y: 7 } },
      },
      {
        title: 'Engineers: dig in',
        lines: [
          { speaker: 'mcclellan', text: 'Raiders over the creek! Engineers, dig in where you are.' },
          { speaker: 'narrator', text: 'Earthworks stay for the rest of the battle, and give three stars of cover to whoever stands in them. An engineer can dig on its own tile, or on one next to it where a friend stands.' },
        ],
        hint: 'Click the 50th New York Engineers, then click them again to stay put. Choose Dig in, then click the gold tile they stand on.',
        task: { unit: ENGINEERS, to: { x: 4, y: 9 }, work: 'dig', at: { x: 4, y: 9 } },
      },
      {
        title: 'Sharpshooters: fire',
        lines: [
          { speaker: 'berdan', text: 'The hill battery is in range. Pick off the gun crews!' },
          { speaker: 'narrator', text: 'Before you confirm an attack, point at the target to see the likely damage in the side panel. Sharpshooters are deadly against guns.' },
        ],
        hint: 'Click the Sharpshooters, then click them again to stay put. Choose Attack, then click the Hill Battery.',
        task: { unit: BERDAN, to: { x: 15, y: 4 }, target: BATTERY },
      },
      {
        title: 'Mortar: over the top',
        lines: [
          { speaker: 'narrator', text: 'The hill still protects that battery from the front. A mortar does not care: it throws a heavy shell high in the air, and lets it fall. Cover counts for 2 stars less against it.' },
          { speaker: 'narrator', text: 'It reaches 3 to 5 tiles, from high ground or low. But it moves only 2 tiles a turn, cannot move and fire in the same turn, and is helpless against anyone who gets close.' },
        ],
        hint: 'Click the 4th Connecticut, then click it again to stay put. Choose Attack, then click the Hill Battery.',
        task: { unit: MORTAR, to: { x: 12, y: 3 }, target: BATTERY },
      },
      {
        title: 'Artillery: fire, with a signal',
        lines: [
          { speaker: 'myer', text: 'My flagmen can see the village, Captain. Fire when you like.', to: 'griffin' },
          { speaker: 'griffin', text: 'Then the guns are ready. Fire on the crossroads!' },
          { speaker: 'narrator', text: 'This is what the Signal Corps is for: the village is within 4 tiles of its hill, so this shot hits 15% harder. The forecast counts it already.' },
          { speaker: 'narrator', text: 'A hit by artillery that takes 20% or more of what a unit has left can also stun it. Then it cannot fire back for the rest of the turn, which is the time to send in the infantry.' },
        ],
        hint: 'Click Battery D, then click it again to stay put. Choose Attack, then click the Village Guard. Artillery targets cannot fire back.',
        task: { unit: GRIFFIN, to: { x: 9, y: 6 }, target: GUARD },
      },
      {
        title: 'Infantry: move and attack',
        lines: [
          { speaker: 'hancock', text: 'The 5th Wisconsin will finish them. Into the village!' },
          { speaker: 'narrator', text: 'Infantry and cavalry fight units right next to them, and can move and attack in the same turn. The enemy fires back if it survives, so attack from good cover.' },
          { speaker: 'narrator', text: 'Hancock is famous too: units he leads take less damage. A weakened unit hits less hard, so finish off what you can.' },
        ],
        hint: 'Move the 5th Wisconsin to the gold village tile, choose Attack, then click the Village Guard.',
        task: { unit: WISCONSIN, to: { x: 12, y: 8 }, target: GUARD },
      },
      {
        title: 'Gunboat: move and fire',
        lines: [
          { speaker: 'narrator', text: 'The pickets came down to the bank and fired on the ironclad. Look at its health: rifles hardly scratch it.' },
          { speaker: 'narrator', text: 'Now the gunboat. Boats can move and fire in the same turn, from 1 to 3 tiles away. From 2 or 3, infantry cannot fire back.' },
        ],
        hint: 'Move the Potomac Flotilla to the gold tile, choose Attack, then click the River Pickets.',
        task: { unit: FLOTILLA, to: { x: 20, y: 11 }, target: PICKETS },
      },
      {
        title: 'Ironclad: fire from close by',
        lines: [
          { speaker: 'narrator', text: 'And the ironclad, from right beside them. It does not mind if they fire back.' },
          { speaker: 'narrator', text: 'Only infantry can take places, so boats support an army and cannot replace it. In a battle of ships, such as Mobile Bay, look out for torpedoes in the water too.' },
        ],
        hint: 'Click the barge marked "Ironclad", then click it again to stay put. Choose Attack, then click the River Pickets.',
        task: { unit: IRONCLAD, to: { x: 20, y: 9 }, target: PICKETS },
      },
      {
        title: 'End the turn',
        lines: [
          { speaker: 'narrator', text: 'In a battle the orders also have Guard. The unit then stays where it is, turn after turn, and is not counted among those still to act, until you give it another order.' },
          { speaker: 'mcclellan', text: 'Well done. End the turn, and watch the Pennsylvanians march on by themselves.' },
        ],
        hint: 'Press End Turn. Press it again if the game warns that units can still act.',
        task: { endTurn: true },
      },
      // turn 3
      {
        title: 'Horse artillery: move and fire',
        lines: [
          { speaker: 'narrator', text: 'The raiders found nobody to attack. Now drive them off.' },
          { speaker: 'narrator', text: 'Horse artillery is light and fast. Unlike other guns, it can move and fire in the same turn, from 2 tiles away, and fires back at that range.' },
        ],
        hint: "Move Tidball's horse battery to the gold tile, choose Attack, then click the Raiders.",
        task: { unit: TIDBALL, to: { x: 1, y: 12 }, target: RAIDERS },
      },
      {
        title: 'Cavalry: cross and charge',
        lines: [{ speaker: 'narrator', text: 'Cavalry moves farthest of all, but woods slow it down. It is deadly against guns and other horsemen, and suffers charging infantry in cover.' }],
        hint: 'Move the 5th U.S. Cavalry across the ford to the gold tile, choose Attack, then click the Raiders.',
        task: { unit: CAVALRY, to: { x: 4, y: 12 }, target: RAIDERS },
      },
      {
        title: 'Engineers: burn a bridge',
        lines: [
          { speaker: 'mcclellan', text: 'No more raiders are to cross that creek. Engineers, burn the bridge.' },
          { speaker: 'narrator', text: 'The engineers point out that they built it the day before yesterday.' },
          { speaker: 'narrator', text: 'Burning a bridge turns it back into creek. Do it before the enemy can use it, and after your own men have.' },
        ],
        hint: 'Click the 50th New York Engineers, then click them again to stay put. Choose Burn bridge, then click the gold bridge.',
        task: { unit: ENGINEERS, to: { x: 4, y: 9 }, work: 'burn', at: { x: 5, y: 9 } },
      },
      {
        title: 'Ambulances: tend the wounded',
        lines: [
          { speaker: 'hancock', text: 'The 5th Wisconsin has had a hard fight, and the umpires have ruled a good many of them out.' },
          { speaker: 'narrator', text: 'An ambulance can move, then tend the wounded of a unit beside it, which gets back up to 2 health, never more than it started with. Its supplies run out in the end, but the bigger your army, the more it carries.' },
          { speaker: 'narrator', text: 'The unit must not have attacked this turn, and it rests until the next. Ambulances cannot fight, and are easily taken, so keep them behind the line.' },
        ],
        hint: 'Move the Ambulances to the gold tile, beside the 5th Wisconsin. Then choose Tend wounded.',
        task: { unit: AMBULANCE, to: { x: 11, y: 8 }, work: 'tend', at: { x: 12, y: 8 } },
      },
      {
        title: 'Ordnance wagons: more powder',
        lines: [
          { speaker: 'narrator', text: "Captain Griffin's battery has been firing all morning, and would like to go on doing it." },
          { speaker: 'narrator', text: 'In this lesson nobody runs out. With the advanced rule Ammunition, each attack uses up a volley, and a unit that starts its turn beside ordnance wagons gets all of its volleys back. The wagons cannot fight, so keep them behind the line.' },
        ],
        hint: "Move the Ordnance Wagons to the gold tile, beside Captain Griffin's battery, and choose Wait.",
        task: { unit: ORDNANCE, to: { x: 7, y: 8 } },
      },
      {
        title: 'Infantry: start a capture',
        lines: [
          { speaker: 'mcclellan', text: 'The crossroads is empty. Take it!' },
          { speaker: 'narrator', text: 'In most battles you win by taking marked places. Only infantry can, and cavalry on foot. Move onto one and choose Capture: each turn takes away points by its health, from 20. Move off, and the enemy begins to win them back.' },
        ],
        hint: "Move the 6th Maine onto Bailey's Cross Roads (gold outline), then choose Capture.",
        task: { unit: MAINE, to: CROSSROADS, capture: true },
      },
      {
        title: 'End the turn',
        lines: [{ speaker: 'hancock', text: 'Hold there, Maine. One more turn will do it.' }],
        hint: 'Press End Turn. Press it again if the game warns that units can still act.',
        task: { endTurn: true },
      },
      // turn 4
      {
        title: 'Cavalry: dismount',
        lines: [
          { speaker: 'mcclellan', text: 'The cavalry has had its charge. Now let us see it fight on foot.' },
          { speaker: 'narrator', text: 'Cavalry can ride somewhere and then dismount. That ends its turn. From the next one it fights on foot: it moves 3 tiles and hits less hard than infantry, since one man in four holds the horses, but it can take objectives.' },
          { speaker: 'narrator', text: 'Mount up puts it back in the saddle, and takes a turn too. On horseback it cannot take a place, so dismount one turn before you need to.' },
        ],
        hint: 'Move the 5th U.S. Cavalry back over the ford to the gold tile. Then choose Dismount.',
        task: { unit: CAVALRY, to: { x: 7, y: 12 }, work: 'dismount', at: { x: 7, y: 12 } },
      },
      {
        title: 'Infantry: finish the capture',
        lines: [
          { speaker: 'reynolds', text: "The Reserves are on Upton's Hill, General.", to: 'mcclellan' },
          { speaker: 'narrator', text: 'A march goes on until it arrives, or the enemy comes near, or you give the unit other orders.' },
        ],
        hint: "Click the 6th Maine, then click it again to stay put. Choose Capture to finish taking Bailey's Cross Roads.",
        task: { unit: MAINE, to: CROSSROADS, capture: true },
      },
    ],
    enemy: {
      1: [
        { unitId: BATTERY, to: { x: 16, y: 3 }, targetId: BERDAN },
        { unitId: SECOND, to: { x: 13, y: 8 } },
        { unitId: RAIDERS, to: { x: 7, y: 12 } },
        { unitId: PICKETS, to: { x: 19, y: 9 }, targetId: IRONCLAD },
      ],
      2: [
        { unitId: PICKETS, to: { x: 18, y: 9 } },
        { unitId: RAIDERS, to: { x: 3, y: 12 }, targetId: VISITORS },
        { unitId: SECOND, to: { x: 13, y: 8 }, targetId: WISCONSIN },
        { unitId: BATTERY, to: { x: 16, y: 3 }, targetId: BERDAN },
      ],
      3: [
        { unitId: RAIDERS, to: { x: 3, y: 12 }, targetId: TIDBALL },
        { unitId: SECOND, to: { x: 13, y: 8 }, targetId: WISCONSIN },
        { unitId: BATTERY, to: { x: 16, y: 3 }, targetId: BERDAN },
      ],
    },
  },

  outro: {
    union: [
      { speaker: 'narrator', text: "On November 20, 1861, McClellan reviewed about 65,000 men here, the largest review America had seen. That same week Julia Ward Howe watched a review near Washington, and wrote the words of the Battle Hymn of the Republic." },
      { speaker: 'mcclellan', text: 'The army is ready to learn the rest in battle.' },
      { speaker: 'narrator', text: 'You have the basics. From the main menu, a Campaign leads one side through the whole war, battle by battle. Select battle lets you fight any battle from either side, against the computer or a friend on the same screen, or watch the computer play.' },
      { speaker: 'narrator', text: 'A battle has two shortcuts. With a unit chosen, click an enemy within its reach, and it goes to the best place to strike from and takes aim. The field glasses show all the ground that the enemy can strike on its next turn.' },
      { speaker: 'narrator', text: 'One rule of real battles was left out here. A unit fires back only at the first enemy that attacks it each turn, unless it is a ship or dug in, so choose with care who goes first.' },
      { speaker: 'narrator', text: 'Options holds the advanced rules, where you can turn that one off, and others such as zones of control, flanking, Annihilation (a fight to the finish) and the campaign rules. Historical mode shows where each unit really went. Start with Fort Sumter.' },
    ],
    confederate: [],
  },
};
