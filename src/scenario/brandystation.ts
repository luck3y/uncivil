// Battle of Brandy Station, June 9, 1863
//
// One tile is very roughly half a mile; one unit is a brigade or a group of guns.
// North is up. The Rappahannock runs along the top of the map and down its east
// side. Buford's wing crosses at Beverly's Ford at the top, Gregg's at Kelly's
// Ford in the southeast. Stuart's headquarters hill, Fleetwood Hill, stands over
// Brandy Station on the Orange and Alexandria Railroad. It was the largest mostly
// cavalry battle of the war: about 11,000 Union men against 9,500 Confederates.
//
// Whoever holds Fleetwood Hill at nightfall wins, as in the real battle, which
// was decided there. Dialog is dramatized.
//
// Main sources: Wikipedia's "Battle of Brandy Station" and the American
// Battlefield Trust, with well-known details from general histories.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=hill  ~=river  F=ford  B=bridge
//              s=stone wall  o=church or farmhouse  t=Brandy Station, Stevensburg

import type { GameState, Scenario, Side } from '../engine/types';
import { BRANDY_STATION_HISTORY } from './brandystationHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const near = (s: GameState, sd: Side, x: number, y: number, r: number) => side(s, sd).some((u) => Math.abs(u.x - x) + Math.abs(u.y - y) <= r);

const FLEETWOOD = { x: 11, y: 7 };

export const BRANDY_STATION: Scenario = {
  id: 'brandy-station-1863',
  title: 'Brandy Station',
  date: 'June 9, 1863',
  blurb:
    "Jeb Stuart's horsemen have ridden rings around the Union cavalry for two years. At dawn, in the fog, Alfred Pleasonton " +
    'crosses the Rappahannock to catch them in their camps. The prize is Fleetwood Hill.',
  history: BRANDY_STATION_HISTORY,
  terrainNames: { river: 'Rappahannock River', lane: 'Stone wall', town: 'Brandy Station' },
  width: 22,
  height: 15,
  map: [
    '..ff..=.....=...ff....',
    '~~~~~~F~~~~~F~~.......',
    '......=.....=f~~....ff',
    '.....f=o.sf.=f.~~.....',
    '...ff...hs..o.f.~~....',
    '...f...hh....f...~~...',
    'ff.........h..ff..~~..',
    '....o.....hh....ff.~..',
    '..ff...ff..h.......~..',
    '.....ff.....#######B##',
    '###########t#.o....~.f',
    '...........=.......~..',
    '========t==========F==',
    '...ff...thh..f..ff.~..',
    '..........h........~f.',
  ],
  labels: [
    { text: 'Rappahannock River', aka: ['the river', 'the Rappahannock'], x: 3, y: 1, area: [[0, 1, 14, 1, '~F']] },
    { text: "Welford's Ford", x: 6, y: 1 },
    { text: "Beverly's Ford", aka: ['the ford'], x: 12, y: 1 },
    { text: "Kelly's Ford", x: 19, y: 12 },
    { text: 'St. James Church', aka: ['the church'], x: 12, y: 4 },
    { text: 'Yew Ridge', x: 8, y: 4.4, area: [[7, 4, 9, 5, 'hs']] },
    { text: 'Fleetwood Hill', aka: ['the hill'], x: 10.6, y: 6, area: [[10, 6, 11, 8, 'h']] },
    { text: 'Brandy Station', aka: ['the station'], x: 11, y: 10 },
    { text: 'Stevensburg', x: 8, y: 12.4, area: [[8, 12, 8, 13]] },
    { text: 'Orange and Alexandria Railroad', aka: ['the railroad'], x: 4, y: 10, area: [[0, 10, 10, 10, '#'], [12, 9, 21, 9, '#B']] },
    { text: 'To Culpeper', x: 1, y: 11.4 },
  ],
  firstSide: 'union',
  turnLimit: 14,
  turnLimitWinner: 'confederate',
  noRoutWhileWaiting: ['confederate'],
  routThreshold: { union: 0.3, confederate: 0.2 },
  objectives: [],
  contest: { x: FLEETWOOD.x, y: FLEETWOOD.y, name: 'Fleetwood Hill' },
  nightfall: 'Night falls with Fleetwood Hill in Confederate hands.',

  units: [
    // ---- Union: Buford's wing, at Beverly's Ford ----
    { id: 'u_davis', side: 'union', type: 'cavalry', name: '1st Brigade (Davis)', leader: 'Col. Benjamin F. Davis', x: 12, y: 0, hp: 78, order: { kind: 'defend', x: 11, y: 7, radius: 1 } },
    { id: 'u_devin', side: 'union', type: 'cavalry', name: '2nd Brigade (Devin)', leader: 'Col. Thomas Devin', x: 11, y: 0, hp: 78, order: { kind: 'defend', x: 11, y: 6, radius: 1 } },
    { id: 'u_whiting', side: 'union', type: 'cavalry', name: 'Reserve Brigade (Whiting)', leader: 'Maj. Charles J. Whiting', x: 13, y: 0, hp: 83, order: { kind: 'defend', x: 12, y: 5, radius: 2, untilTurn: 5 } },
    { id: 'u_ames', side: 'union', type: 'infantry', name: "Ames's Brigade", leader: 'Brig. Gen. Adelbert Ames', x: 10, y: 0, hp: 83, order: { kind: 'defend', x: 12, y: 2, radius: 1, untilTurn: 10 } },
    { id: 'u_robertson', side: 'union', type: 'horse', name: 'Horse Artillery, right wing', leader: 'Capt. James M. Robertson', x: 14, y: 0, hp: 83, order: { kind: 'defend', x: 12, y: 2, radius: 2, untilTurn: 6 } },

    // ---- Confederate: Stuart's cavalry in its camps ----
    { id: 'c_jones', side: 'confederate', type: 'cavalry', name: "Jones's Brigade", leader: 'Brig. Gen. William E. Jones', x: 12, y: 3, hp: 100, order: { kind: 'attack' } },
    { id: 'c_beckham', side: 'confederate', type: 'horse', name: 'Stuart Horse Artillery', leader: 'Maj. Robert F. Beckham', x: 13, y: 4, hp: 100, order: { kind: 'defend', x: 12, y: 5, radius: 2 } },
    { id: 'c_whflee', side: 'confederate', type: 'cavalry', name: "W. H. F. Lee's Brigade", leader: 'Brig. Gen. W. H. F. "Rooney" Lee', x: 9, y: 4, hp: 100, order: { kind: 'defend', x: 9, y: 4, radius: 2 } },
    { id: 'c_hampton', side: 'confederate', type: 'cavalry', name: "Hampton's Brigade", leader: 'Brig. Gen. Wade Hampton', x: 10, y: 9, hp: 100, order: { kind: 'attack' } },
    { id: 'c_robertson', side: 'confederate', type: 'cavalry', name: "Robertson's Brigade", leader: 'Brig. Gen. Beverly H. Robertson', x: 16, y: 11, hp: 90, order: { kind: 'defend', x: 17, y: 12, radius: 2 } },
    { id: 'c_butler', side: 'confederate', type: 'cavalry', name: '2nd South Carolina and 4th Virginia', leader: 'Col. M. Calbraith Butler', x: 9, y: 12, hp: 55, order: { kind: 'defend', x: 9, y: 12, radius: 2 } },
    { id: 'c_carter', side: 'confederate', type: 'artillery', name: "Carter's Howitzer", leader: "Lt. John W. Carter, Chew's Battery", x: 11, y: 7, hp: 25, order: { kind: 'defend', x: 11, y: 7, radius: 0 } },
    { id: 'c_signal', side: 'confederate', type: 'signal', name: 'Signal Station, Fleetwood Hill', leader: 'Capt. Richard Frayser', x: 11, y: 6, hp: 40, order: { kind: 'hold', radius: 0 } },
  ],

  reinforcements: [
    {
      // Gregg's wing: gathering its scattered units at Kelly's Ford cost two hours
      turn: 3, side: 'union', from: 'east',
      units: [
        { id: 'u_wyndham', side: 'union', type: 'cavalry', name: "Gregg's 1st Brigade (Wyndham)", leader: 'Col. Sir Percy Wyndham', x: 21, y: 11, hp: 73, order: { kind: 'defend', x: 11, y: 8, radius: 1 } },
        { id: 'u_kilpatrick', side: 'union', type: 'cavalry', name: "Gregg's 2nd Brigade (Kilpatrick)", leader: 'Col. Judson Kilpatrick', x: 20, y: 11, hp: 73, order: { kind: 'defend', x: 12, y: 8, radius: 1 } },
        { id: 'u_martin', side: 'union', type: 'horse', name: '6th New York Battery', leader: 'Capt. Joseph W. Martin', x: 20, y: 10, hp: 62, order: { kind: 'defend', x: 12, y: 9, radius: 2 } },
        { id: 'u_russell', side: 'union', type: 'infantry', name: "Russell's Brigade", leader: 'Brig. Gen. David A. Russell', x: 21, y: 14, hp: 73, order: { kind: 'defend', x: 17, y: 12, radius: 2, untilTurn: 8 } },
      ],
    },
    {
      // Duffié's division lost its way to the ford
      turn: 4, side: 'union', from: 'east',
      units: [
        { id: 'u_cesnola', side: 'union', type: 'cavalry', name: "Duffié's 1st Brigade (di Cesnola)", leader: 'Col. Luigi P. di Cesnola', x: 20, y: 13, hp: 57, order: { kind: 'defend', x: 8, y: 12, radius: 2, untilTurn: 9 } },
        { id: 'u_igregg', side: 'union', type: 'cavalry', name: "Duffié's 2nd Brigade (J. I. Gregg)", leader: 'Col. J. Irvin Gregg', x: 21, y: 13, hp: 57, order: { kind: 'defend', x: 9, y: 12, radius: 2, untilTurn: 9 } },
      ],
    },
    {
      turn: 5, side: 'confederate', from: 'west',
      units: [{ id: 'c_munford', side: 'confederate', type: 'cavalry', name: "Fitz Lee's Brigade (Munford)", leader: 'Col. Thomas T. Munford', x: 0, y: 4, hp: 100, order: { kind: 'attack' } }],
    },
  ],

  characters: [
    { id: 'pleasonton', name: 'Alfred Pleasonton', title: 'Brig. Gen., commanding the Cavalry Corps', side: 'union', at: 'u_ames' },
    { id: 'buford', name: 'John Buford', title: 'Brig. Gen., commanding the right wing', side: 'union', units: ['u_davis', 'u_devin', 'u_whiting', 'u_robertson'] },
    { id: 'ames', name: 'Adelbert Ames', title: 'Brig. Gen., infantry brigade', side: 'union', units: ['u_ames'] },
    { id: 'dmgregg', name: 'David McM. Gregg', title: 'Brig. Gen., commanding the left wing', side: 'union', units: ['u_wyndham', 'u_kilpatrick', 'u_martin', 'u_russell'] },
    { id: 'kilpatrick', name: 'Judson Kilpatrick', title: "Col., brigade in Gregg's division", side: 'union', units: ['u_kilpatrick'] },
    { id: 'duffie', name: 'Alfred N. Duffié', title: 'Col., 2nd Cavalry Division', side: 'union', units: ['u_cesnola', 'u_igregg'] },
    { id: 'stuart', name: 'J. E. B. Stuart', title: 'Maj. Gen., commanding the Cavalry Division', side: 'confederate', at: { x: 11, y: 7 } },
    { id: 'hampton', name: 'Wade Hampton', title: 'Brig. Gen., cavalry brigade', side: 'confederate', units: ['c_hampton'] },
    { id: 'wejones', name: 'William E. Jones', title: 'Brig. Gen., cavalry brigade', side: 'confederate', units: ['c_jones'] },
    { id: 'whflee', name: 'W. H. F. Lee', title: 'Brig. Gen., cavalry brigade', side: 'confederate', units: ['c_whflee'] },
    { id: 'hbmcclellan', name: 'Henry B. McClellan', title: "Maj., Stuart's adjutant", side: 'confederate', at: { x: 11, y: 7 } },
    { id: 'narrator', name: 'June 1863', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You command Pleasonton's Cavalry Corps, with two brigades of infantry. General Hooker wants Jeb Stuart's Confederate cavalry scattered and destroyed.",
      "Buford's wing crosses Beverly's Ford at the top of the map. Gregg's wing arrives at Kelly's Ford, in the southeast, on turn 3, two hours late, and Duffié's division on turn 4.",
      'The two wings should meet on Fleetwood Hill, behind the Confederate camps. Stuart has made it his headquarters.',
      'VICTORY: Hold Fleetwood Hill at night after turn 14 (stand on it, or have more health within 2 tiles of it), or break the Confederate cavalry (reduce it below 20% strength).',
      'DEFEAT: The Confederates hold the hill at nightfall, or your corps falls below 30% strength.',
    ],
    confederate: [
      "You command Stuart's cavalry, camped around Brandy Station after yesterday's grand review. At dawn, Yankees come out of the fog at Beverly's Ford.",
      "A second Union column is crossing Kelly's Ford, in the southeast. Only Robertson's brigade watches that way, and Fleetwood Hill behind you has a single howitzer on it.",
      "Fitz Lee's brigade, under Munford, arrives from the west on turn 5.",
      'VICTORY: Hold Fleetwood Hill at night after turn 14 (stand on it, or have more health within 2 tiles of it), or break the Union corps (reduce it below 30% strength).',
      'DEFEAT: The Union holds the hill at nightfall, or your cavalry falls below 20% strength.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: "Half past four in the morning, June 9. Fog lies on the Rappahannock. Yesterday Stuart's whole cavalry paraded for General Lee." },
        { speaker: 'buford', text: 'Colonel Davis, take your brigade over the river first. Quietly.', to: '', places: ["Beverly's Ford"] },
        { speaker: 'pleasonton', text: "General Hooker wants the rebel cavalry broken up before Lee can send it on a raid. And we will find out what Lee's army is doing behind it." },
        { speaker: 'wejones', text: "Our sentries are firing at Beverly's Ford! The Yankees are over the river! Saddle up, never mind your boots!", places: ["Beverly's Ford"] },
      ],
    },
    {
      id: 'davis_falls',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'narrator', text: 'At a bend in the road, Colonel Davis leads a charge and is shot dead. His men keep coming.', places: ["Beverly's Ford"] },
        { speaker: 'buford', text: 'Get General Ames and his infantry over the ford, and the cannon behind them.' },
      ],
    },
    {
      id: 'church',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3,
      lines: [
        { speaker: 'stuart', text: 'Line up our cannon by St. James Church. General Hampton, bring your brigade up on the right of them. Rooney Lee, hold Yew Ridge.', places: ['St. James Church', 'Yew Ridge'] },
        { speaker: 'hampton', text: 'We are on the way, General.' },
      ],
    },
    {
      id: 'lancers',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4 && !!unit(s, 'u_whiting'),
      lines: [
        { speaker: 'narrator', text: 'The 6th Pennsylvania, of the Reserve Brigade, charges the Confederate guns at St. James Church. It loses more men than any other regiment in the battle.', places: ['St. James Church'] },
        { speaker: 'wejones', text: 'A brilliant charge. I never saw Yankees ride like that.', to: '' },
      ],
    },
    {
      id: 'gregg_close',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn >= 5 && near(s, 'union', 11, 8, 4),
      lines: [
        { speaker: 'hbmcclellan', text: 'General, the Yankees are behind us, at Brandy Station! There is nothing on Fleetwood Hill but one howitzer, a single short cannon!', to: 'stuart', places: ['Fleetwood Hill'] },
        { speaker: 'stuart', text: 'Nonsense, Major. Ride and see.', to: 'hbmcclellan' },
        { speaker: 'hbmcclellan', text: 'Lieutenant Carter, fire whatever shells you have left. Slowly, so that the Yankees think we have more.', to: '' },
      ],
    },
    {
      id: 'munford',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && !!unit(s, 'c_munford') && s.turn === 5,
      lines: [{ speaker: 'narrator', text: "Fitz Lee is sick in bed with rheumatism, so Colonel Munford brings his brigade. He has taken his time about it." }],
    },
    {
      id: 'gregg_over',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'dmgregg', text: "Two hours lost gathering the brigades at Kelly's Ford, and Duffié has lost his way with a whole division. We go without him.", places: ["Kelly's Ford"] },
        { speaker: 'pleasonton', text: 'Make for Fleetwood Hill. That is where you meet General Buford, and we catch Stuart between us.', to: 'dmgregg', places: ['Fleetwood Hill'] },
      ],
    },
    {
      id: 'stevensburg',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7,
      lines: [
        { speaker: 'duffie', text: 'My orders say Stevensburg. To Stevensburg we go.', places: ['Stevensburg'] },
        { speaker: 'dmgregg', text: 'The colonel has gone to Stevensburg, and the fight is at Brandy Station. Kilpatrick, Wyndham, bring your brigades to Fleetwood Hill, at the trot!', places: ['Brandy Station'] },
      ],
    },
    {
      id: 'hill_fight',
      trigger: 'afterAction',
      when: (s) => s.turn >= 5 && near(s, 'union', 11, 7, 1) && near(s, 'confederate', 11, 7, 2),
      lines: [
        { speaker: 'narrator', text: 'Charge meets countercharge on the slopes of Fleetwood Hill, in a cloud of dust so thick that men cannot tell friend from foe.', places: ['Fleetwood Hill'] },
        { speaker: 'kilpatrick', text: 'Draw sabers! Forward!', to: '' },
        { speaker: 'hampton', text: 'Clear the Yankees off that hill!', to: '' },
      ],
    },
    {
      id: 'rooney',
      trigger: 'afterAction',
      when: (s) => s.turn >= 6 && !!unit(s, 'c_whflee') && unit(s, 'c_whflee')!.hp < 50,
      lines: [
        { speaker: 'narrator', text: "Rooney Lee, General Lee's son, is badly wounded in the thigh. Two weeks later Union raiders capture him at a friend's house, where he lies recovering." },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'union') < 0.55,
      lines: [
        { speaker: 'pleasonton', text: "We have found out what we came for: Lee's infantry is close by, near Culpeper. Another hour of this and we lose our whole corps." },
        { speaker: 'buford', text: 'Then let us make that hour count, General.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.5,
      lines: [{ speaker: 'stuart', text: "Send to General Lee for infantry. Hold on, gentlemen. Lee's whole army is watching us today." }],
    },
  ],

  edge: {
    union: {
      text: "Because Port Hudson has fallen, the whole Mississippi is open, and Washington feels safe enough to lend horses: a brigade of Stahel's cavalry, left behind in history, rides with Gregg.",
      unit: { id: 'u_stahel', side: 'union', type: 'cavalry', name: "Stahel's Brigade", leader: 'Col. Othniel De Forest', x: 21, y: 12, hp: 73, order: { kind: 'defend', x: 12, y: 8, radius: 2 } },
    },
    confederate: {
      text: "Because Port Hudson still holds, nobody asks Lee for men, and he can call in more horsemen: Jenkins's brigade, still in the Shenandoah Valley in history, reaches Culpeper in time.",
      unit: { id: 'c_jenkins', side: 'confederate', type: 'cavalry', name: "Jenkins's Brigade", leader: 'Brig. Gen. Albert G. Jenkins', x: 0, y: 9, hp: 75, order: { kind: 'defend', x: 10, y: 9, radius: 3 } },
    },
  },

  outro: {
    union: [
      { speaker: 'pleasonton', text: "Fleetwood Hill is ours, and Stuart's cavalry is scattered over half of Culpeper County." },
      { speaker: 'buford', text: "For two years Stuart's men laughed at us. Not after today." },
      { speaker: 'narrator', text: "In the real battle the Union cavalry fell back over the river near sunset. But as Stuart's adjutant wrote, the day made the Federal cavalry: from then on it fought Stuart's men as equals." },
    ],
    confederate: [
      { speaker: 'stuart', text: 'The field is ours, gentlemen, and so is Fleetwood Hill.' },
      { speaker: 'hampton', text: 'It is. But the Yankees nearly had us, General, and the newspapers will say so.' },
      { speaker: 'narrator', text: "Southern papers called Stuart's command \"puffed up cavalry\". A week later Lee's army marched north, toward Pennsylvania." },
    ],
  },
};
