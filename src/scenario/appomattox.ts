// Battle of Appomattox Court House, April 9, 1865
//
// One tile is very roughly 200 yards, and north is up. A Union unit is a brigade; a Confederate one is a brigade or what used to be a
// division. Lee's army is between two Union armies, and only cavalry stands on the road west to Lynchburg, or so it is hoped. Gordon attacks
// at daybreak, in the fog, to open it for the wagons. It worked, for as long as it took two corps of infantry to walk out of the woods.
//
// Real, or told by those who were there: the argument of Gordon and Fitz Lee over whose job it was, Grimes's impatience, "Well, drive them
// off", the soldier's "make three more crops" and Grimes's quarrel with Gordon (all from Grimes's own account, shortened); Gordon's "frazzle"
// and Lee's "thousand deaths"; what Custer and Longstreet said, from Longstreet; Lee's and Parker's words about Americans; Grant's about our
// countrymen; and Wilmer McLean's two houses. The rest is made up.
//
// There are jokes here about generals, headaches and furniture. There are none about the end of it.
//
// Main sources: Wikipedia's "Battle of Appomattox Court House"; the National Park Service's pages on the battle; Bryan Grimes, "Extracts of
// Letters" (1883).
//
// Map legend:  .=fields  ==road  f=woods  h=hill  ~=Appomattox River  B=bridge  t=the village  o=house

import type { AIOrder, GameState, Scenario, Side } from '../engine/types';
import { APPOMATTOX_HISTORY } from './appomattoxHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

/** Go to a place and stay around it. */
const at = (x: number, y: number, radius: number, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });

export const APPOMATTOX: Scenario = {
  id: 'appomattox-1865',
  title: 'Appomattox Court House',
  date: 'April 9, 1865',
  blurb:
    "General Lee's army has marched west through Virginia for a week, and the trains with its food were taken last night. There is one road left, to Lynchburg, and General Sheridan's Union cavalry is sitting on it. " +
    'The Confederate general John Gordon has until the fog lifts to find out whether there is anybody behind the cavalry.',
  history: APPOMATTOX_HISTORY,
  terrainNames: { river: 'Appomattox River', house: 'McLean house', town: 'Appomattox Court House' },
  width: 22,
  height: 15,
  map: [
    'ff.f..=..ff.~.ff.f..=.',
    '..f.f.=...f.~~...====.',
    'f..f..=.f..f.~~~.=..f.',
    '.f....=.....f..~~B~~..',
    'f..f..=h.h.......=.~~~',
    '......=...h..o.t==..f.',
    '.f.f..=..hhh..ot=t...f',
    'f.f...=.==========.f..',
    '....h====hh....tt=...f',
    '=======...hh.....=f...',
    '....f.=.....f....==.f.',
    'f.f...=.f.f....f..=...',
    '.f....=......f....=f..',
    '...f..=.f..f......=..f',
    '.f....=..f....f...=f..',
  ],
  labels: [
    { text: 'Appomattox Court House', aka: ['the village'], x: 15.4, y: 4.3, area: [[13, 5, 17, 8]] },
    { text: 'McLean house', x: 12.6, y: 6.4, area: [[14, 6, 14, 6]] },
    { text: 'Lynchburg Road', aka: ['the road'], x: 2.4, y: 8.4, area: [[0, 9, 5, 9]] },
    { text: 'The crossroads', aka: ['the crossroads'], x: 6.4, y: 9.3, area: [[6, 8, 6, 8]] },
    { text: 'The ridge', aka: ['the ridge'], x: 10, y: 4.4, area: [[9, 4, 11, 9]] },
    { text: 'To the station', x: 6.2, y: 13.4, area: [[6, 11, 6, 14]] },
    { text: 'LeGrand Road', x: 18.2, y: 12.4, area: [[17, 9, 18, 14]] },
    { text: 'Appomattox River', aka: ['the river'], x: 14.6, y: 1.4, area: [[12, 0, 21, 4, '~B']] },
  ],
  firstSide: 'confederate',
  turnLimit: 9,
  turnLimitWinner: 'union',
  routThreshold: { union: 0.12, confederate: 0.1 },
  noRoutWhileWaiting: ['union'],
  dark: { until: 2, cut: 0.4, fog: true },
  objectives: [{ id: 'crossroads', name: 'the crossroads', x: 6, y: 8, owner: 'union', capturedBy: 'confederate' }],
  nightfall: 'A rider with a white dish towel comes out of the Confederate lines. The road to Lynchburg is shut.',

  units: [
    // ---- Confederate: Gordon's corps, west of the village ----
    { id: 'c_cox', side: 'confederate', type: 'infantry', name: "Cox's North Carolinians", leader: 'Brig. Gen. William R. Cox', x: 13, y: 7, hp: 62 },
    { id: 'c_cowand', side: 'confederate', type: 'infantry', name: "Cowand's North Carolinians", leader: 'Col. David Cowand', x: 13, y: 8, hp: 62 },
    { id: 'c_cook', side: 'confederate', type: 'infantry', name: "Cook's Georgians", leader: 'Col. Edwin Nash', x: 13, y: 9, hp: 53 },
    { id: 'c_battle', side: 'confederate', type: 'infantry', name: "Battle's Alabamians", leader: 'Col. Edwin Hobson', x: 13, y: 6, hp: 53 },
    { id: 'c_wallace', side: 'confederate', type: 'infantry', name: "Wallace's Division", leader: 'Brig. Gen. William Wallace', x: 14, y: 8, hp: 62 },
    { id: 'c_walker', side: 'confederate', type: 'infantry', name: "Walker's Division", leader: 'Brig. Gen. James A. Walker', x: 14, y: 9, hp: 62 },
    { id: 'c_evans', side: 'confederate', type: 'infantry', name: "Evans's Division", leader: 'Brig. Gen. Clement Evans', x: 14, y: 10, hp: 70 },
    { id: 'c_carter', side: 'confederate', type: 'artillery', name: "Carter's Guns", leader: 'Col. Thomas H. Carter', x: 14, y: 7, hp: 70 },
    // ---- Confederate: Fitz Lee's cavalry, on the right ----
    { id: 'c_roberts', side: 'confederate', type: 'cavalry', name: "Roberts's North Carolinians", leader: 'Brig. Gen. William P. Roberts', x: 12, y: 5, hp: 53 },
    { id: 'c_beale', side: 'confederate', type: 'cavalry', name: "Rooney Lee's Cavalry", leader: 'Maj. Gen. W. H. F. Lee', x: 12, y: 4, hp: 53 },
    { id: 'c_rosser', side: 'confederate', type: 'cavalry', name: "Rosser's Cavalry", leader: 'Maj. Gen. Thomas Rosser', x: 11, y: 3, hp: 53 },
    { id: 'c_munford', side: 'confederate', type: 'cavalry', name: "Munford's Virginians", leader: 'Col. Thomas Munford', x: 10, y: 3, hp: 53 },

    // ---- Union: Crook's cavalry, on the ridge ----
    { id: 'u_smithc', side: 'union', type: 'cavalry', name: "Crook's 3rd Brigade (Smith)", leader: 'Col. Charles H. Smith', x: 10, y: 7, hp: 80, order: at(10, 7, 1, 3) },
    { id: 'u_lord', side: 'union', type: 'horse', name: 'Horse Artillery', leader: 'Lt. James Lord', x: 9, y: 7, hp: 70, order: at(9, 7, 1, 3) },
    { id: 'u_young', side: 'union', type: 'cavalry', name: "Crook's 2nd Brigade (Young)", leader: 'Col. Samuel Young', x: 7, y: 6, hp: 80, order: at(7, 7, 2) },
    { id: 'u_mackenzie', side: 'union', type: 'cavalry', name: "Mackenzie's Cavalry", leader: 'Brig. Gen. Ranald Mackenzie', x: 7, y: 9, hp: 80, order: at(7, 9, 2) },
    { id: 'u_davies', side: 'union', type: 'cavalry', name: "Crook's 1st Brigade (Davies)", leader: 'Brig. Gen. Henry Davies', x: 11, y: 12, hp: 80, order: at(9, 9, 2) },
  ],

  reinforcements: [
    {
      turn: 3, side: 'union',
      units: [
        { id: 'u_osborn', side: 'union', type: 'infantry', name: "Foster's 1st Brigade (Osborn)", leader: 'Col. Thomas O. Osborn', x: 6, y: 14, hp: 90, order: at(6, 8, 1) },
        { id: 'u_dandy', side: 'union', type: 'infantry', name: "Foster's 3rd Brigade (Dandy)", leader: 'Col. George B. Dandy', x: 5, y: 14, hp: 90, order: at(6, 7, 2) },
      ],
    },
    {
      turn: 4, side: 'union',
      units: [
        { id: 'u_fairchild', side: 'union', type: 'infantry', name: "Foster's 4th Brigade (Fairchild)", leader: 'Col. Harrison Fairchild', x: 6, y: 14, hp: 90, order: at(7, 8, 2) },
        { id: 'u_doubleday', side: 'union', type: 'infantry', name: 'U.S. Colored Troops (Doubleday)', leader: 'Col. Ulysses Doubleday', x: 5, y: 14, hp: 90, order: at(6, 8, 2) },
        { id: 'u_woodward', side: 'union', type: 'infantry', name: 'U.S. Colored Troops (Woodward)', leader: 'Col. William W. Woodward', x: 7, y: 14, hp: 90, order: at(7, 9, 2) },
      ],
    },
    {
      turn: 5, side: 'union',
      units: [
        { id: 'u_curtis', side: 'union', type: 'infantry', name: "Turner's 2nd Brigade (Curtis)", leader: 'Col. William B. Curtis', x: 6, y: 14, hp: 90 },
        { id: 'u_harris', side: 'union', type: 'infantry', name: "Turner's 3rd Brigade (Harris)", leader: 'Col. Thomas M. Harris', x: 5, y: 14, hp: 90 },
        { id: 'u_pennington', side: 'union', type: 'cavalry', name: "Custer's 1st Brigade (Pennington)", leader: 'Col. Alexander Pennington', x: 18, y: 14, hp: 80 },
        { id: 'u_capehart', side: 'union', type: 'cavalry', name: "Custer's 3rd Brigade (Capehart)", leader: 'Col. Henry Capehart', x: 17, y: 14, hp: 80 },
      ],
    },
    {
      turn: 6, side: 'union',
      units: [
        { id: 'u_chamberlain', side: 'union', type: 'infantry', name: "Bartlett's 1st Brigade (Chamberlain)", leader: 'Brig. Gen. Joshua Chamberlain', x: 10, y: 14, hp: 90 },
        { id: 'u_gregory', side: 'union', type: 'infantry', name: "Bartlett's 2nd Brigade (Gregory)", leader: 'Col. Edgar Gregory', x: 11, y: 14, hp: 90 },
        { id: 'u_pearson', side: 'union', type: 'infantry', name: "Bartlett's 3rd Brigade (Pearson)", leader: 'Col. Alfred Pearson', x: 12, y: 14, hp: 90 },
      ],
    },
  ],

  characters: [
    { id: 'grant', name: 'Ulysses S. Grant', title: 'Lt. Gen., with a headache', side: 'union', at: { x: 27, y: 12 } },
    { id: 'eparker', name: 'Ely S. Parker', title: "Lt. Col., Grant's secretary", side: 'union', at: { x: 27, y: 13 } },
    { id: 'sheridan', name: 'Philip Sheridan', title: 'Maj. Gen., commanding the cavalry', side: 'union', units: ['u_davies', 'u_lord'] },
    { id: 'crook', name: 'George Crook', title: 'Maj. Gen., 2nd Cavalry Division', side: 'union', units: ['u_smithc', 'u_young'] },
    { id: 'rmackenzie', name: 'Ranald S. Mackenzie', title: 'Brig. Gen., Cavalry, Army of the James', side: 'union', units: ['u_mackenzie'] },
    { id: 'custer', name: 'George A. Custer', title: 'Maj. Gen., 3rd Cavalry Division', side: 'union', units: ['u_pennington', 'u_capehart'] },
    { id: 'ord', name: 'Edward O. C. Ord', title: 'Maj. Gen., Army of the James', side: 'union', units: ['u_osborn', 'u_dandy', 'u_fairchild', 'u_doubleday', 'u_woodward', 'u_curtis', 'u_harris'] },
    { id: 'griffin', name: 'Charles Griffin', title: 'Maj. Gen., Fifth Corps', side: 'union', units: ['u_gregory', 'u_pearson'] },
    { id: 'chamberlain', name: 'Joshua L. Chamberlain', title: 'Brig. Gen., 1st Brigade, 1st Division, Fifth Corps', side: 'union', units: ['u_chamberlain'] },
    { id: 'relee', name: 'Robert E. Lee', title: 'Gen., Army of Northern Virginia', side: 'confederate', at: { x: 21, y: 1 } },
    { id: 'longstreet', name: 'James Longstreet', title: 'Lt. Gen., the rear guard', side: 'confederate', at: { x: 22, y: 0 } },
    { id: 'gordon', name: 'John B. Gordon', title: 'Maj. Gen., Second Corps', side: 'confederate', units: ['c_evans', 'c_walker', 'c_wallace', 'c_carter'] },
    { id: 'bgrimes', name: 'Bryan Grimes', title: "Maj. Gen., Grimes's Division", side: 'confederate', units: ['c_cox', 'c_cowand', 'c_cook', 'c_battle'] },
    { id: 'fitzlee', name: 'Fitzhugh Lee', title: 'Maj. Gen., commanding the cavalry', side: 'confederate', units: ['c_roberts', 'c_beale', 'c_rosser', 'c_munford'] },
    { id: 'wmclean', name: 'Wilmer McLean', title: 'Sugar broker, formerly of Bull Run', side: 'neutral', at: { x: 14, y: 6 } },
    { id: 'narrator', name: 'April 1865', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. Philip Sheridan, and you command everyone who has got in front of General Lee's army. This morning that is the cavalry of Maj. Gen. George Crook and Brig. Gen. Ranald Mackenzie, and they are outnumbered. By nine o'clock it will be two corps of infantry.",
      "The crossroads on the Lynchburg Road, on the left of the map, is the Confederates' way out. Colonel Charles Smith's cavalry brigade is in front of it on the ridge, with two cannon. He cannot hold there for long, and does not have to.",
      "Maj. Gen. Edward Ord's infantry has marched all night, and comes up the road from Appomattox Station, at the bottom of the map, from turn 3 on. Maj. Gen. George Custer comes by the LeGrand Road on turn 5, and Maj. Gen. Charles Griffin's Fifth Corps from the south on turn 6.",
      'There is fog until the end of turn 2. Until then, fire from a distance does much less damage.',
      'VICTORY: If you hold the crossroads until the white flags come out (the end of turn 9), or break the Confederate army (reduce it below 10% strength), then you have won.',
      'DEFEAT: If the Confederates capture the crossroads, or you fall below 12% strength, then the war goes on and you will lose.',
    ],
    confederate: [
      "You are Maj. Gen. John Gordon, and you command the last attack of General Lee's army: your own infantry, a few guns, and Maj. Gen. Fitzhugh Lee's cavalry on the right. Lt. Gen. James Longstreet is holding the other side of the village, and cannot help you.",
      'You must open the road to Lynchburg. That means the crossroads on the left of the map, on the far side of the ridge. The enemy there is cavalry, and you have more men than he has.',
      'It is not certain that there is only cavalry. Expect infantry from turn 3 on, more of it every turn, and do not stop to count it.',
      'There is fog until the end of turn 2. Until then, fire from a distance does much less damage, so go in close.',
      'VICTORY: If you capture the crossroads, or break the Union army (reduce it below 12% strength), then you have won.',
      'DEFEAT: If the crossroads is still closed at the end of turn 9, or you fall below 10% strength, then there is nothing left but to surrender and you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is Palm Sunday, April 9, 1865. There is fog in the fields around Appomattox Court House, a village of some twenty buildings. Three Confederate generals are standing in it before daylight, discussing whose turn it is.' },
        { speaker: 'gordon', text: 'Those are cavalry in front of us, so General Fitzhugh Lee should attack them with his cavalry.', to: 'fitzlee' },
        { speaker: 'fitzlee', text: 'I believe that they are infantry, so General Gordon should, with his infantry.' },
        { speaker: 'bgrimes', text: "It is some one's duty to attack, and that immediately! I will undertake it.", aside: '(He wrote it down himself, some years later.)' },
        { speaker: 'gordon', text: 'Well, General Grimes, drive them off.' },
        { speaker: 'bgrimes', text: 'I cannot do it with my division alone.' },
        { speaker: 'gordon', text: 'Then take the rest of the corps. There is not much of it.' },
      ],
    },
    {
      id: 'smith',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 1,
      lines: [
        { speaker: 'crook', text: 'Can Colonel Smith hold that ridge in front of the crossroads, General Sheridan?', to: 'sheridan' },
        { speaker: 'sheridan', text: "No. But he can be a nuisance on it until General Ord's infantry gets here." },
        { speaker: 'crook', text: 'And when is that?' },
        { speaker: 'sheridan', text: "General Ord's men have marched thirty miles since yesterday, and I told them that there was only a little farther to go. I have told them that since midnight." },
      ],
    },
    {
      id: 'headache',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'eparker', text: 'How is your head this morning, General Grant?', to: 'grant' },
        { speaker: 'grant', text: 'The same as last night. I had my feet in hot water and mustard, and mustard plasters on my wrists. I smell like a ham.' },
        { speaker: 'eparker', text: 'Perhaps there will be a letter from General Lee, about surrendering.' },
        { speaker: 'grant', text: 'There was one last night. That is how I got the headache.' },
      ],
    },
    {
      id: 'ridge',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3,
      lines: (s) =>
        s.units.some((u) => u.side === 'confederate' && u.x <= 11)
          ? [
              { speaker: 'bgrimes', text: 'We are on the ridge! Send to General Gordon: the road to Lynchburg will be open for the wagons.', to: '' },
              { speaker: 'fitzlee', text: 'The fog is lifting, General Grimes. There is something in those woods.' },
              { speaker: 'bgrimes', text: 'More cavalry?' },
              { speaker: 'fitzlee', text: 'Cavalry rides, General Grimes. This is walking.' },
            ]
          : [
              { speaker: 'fitzlee', text: 'The fog is lifting, General Grimes. There is something in the woods beyond the ridge.' },
              { speaker: 'bgrimes', text: 'Then let us get to the ridge, and ask it what it is.' },
            ],
    },
    {
      id: 'ord',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'ord', text: 'My infantry is here, General Sheridan, the Army of the James. Some of it is even awake.' },
        { speaker: 'sheridan', text: 'Wake the rest! The rebels are coming over that ridge, and there is nothing between them and Lynchburg but my cavalry!' },
      ],
    },
    {
      id: 'usct',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4 && !!unit(s, 'u_doubleday'),
      lines: [
        { speaker: 'narrator', text: 'Two brigades of United States Colored Troops come out of the woods into the line. Many of their men were once slaves in this state and in the next ones.' },
        { speaker: 'ord', text: 'Form across the Lynchburg Road, if you please, and close it.' },
      ],
    },
    {
      id: 'mclean',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4,
      lines: [
        { speaker: 'wmclean', text: 'My name is Wilmer McLean. I had a farm at Bull Run, you know. In 1861 General Beauregard was in the house, and a shell came down the chimney and into his dinner. So I moved here, to Appomattox Court House, where nothing happens.', to: 'gordon' },
        { speaker: 'gordon', text: 'And what do you think of it now, sir?' },
        { speaker: 'wmclean', text: 'I think that the next general is not getting past the hall.', aside: '(The next two sat in his parlor. The shell is real, and so are both houses.)' },
      ],
    },
    {
      id: 'custer',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'custer', text: 'This is the LeGrand Road, and the end of the rebel line is open at the top of it! Sound the charge!', to: '' },
        { speaker: 'ord', text: 'General Custer has come to finish the war. Somebody tell him that we have started.' },
      ],
    },
    {
      id: 'frazzle',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'relee', text: 'Colonel Venable asks how you are getting on, General Gordon.' },
        { speaker: 'gordon', text: "Tell General Lee I have fought my corps to a frazzle, and I fear I can do nothing unless I am heavily supported by Longstreet's corps." },
        { speaker: 'longstreet', text: 'There are two Yankee corps in front of me, General Lee, on the other side of the village. I can send General Gordon my regards, and nothing else.', to: 'relee' },
      ],
    },
    {
      id: 'fifth',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6,
      lines: [
        { speaker: 'griffin', text: 'The Fifth Corps is here, General Sheridan. We are told that somebody here is trying to leave.' },
        { speaker: 'chamberlain', text: 'My men had an hour of sleep, sir. They would not have missed this for two.' },
      ],
    },
    {
      id: 'thousand',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8,
      lines: [
        { speaker: 'relee', text: 'Then there is nothing left for me to do but to go and see General Grant, and I would rather die a thousand deaths.' },
        { speaker: 'longstreet', text: 'I know General Grant well, sir. He will give you what you would give him.' },
        { speaker: 'bgrimes', text: 'We are not finished here yet!', to: 'gordon' },
      ],
    },
    {
      id: 'flag_down',
      trigger: 'afterAction',
      when: (s) => s.objectives[0].capturePoints <= 10,
      lines: [
        { speaker: 'bgrimes', text: 'We are capturing the crossroads! Hold on to it, and bring up the wagons!', to: '' },
        { speaker: 'sheridan', text: 'Get the rebels out of that crossroads! I do not care whose infantry it is!' },
      ],
    },
    {
      id: 'smith_gone',
      trigger: 'afterAction',
      when: (s) => s.turn < 6 && !unit(s, 'u_smithc'),
      lines: [
        { speaker: 'crook', text: "The rebels have driven Colonel Smith's brigade off the ridge." },
        { speaker: 'rmackenzie', text: 'Then it is our turn to be a nuisance. Dismount!', to: '' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'gordon', text: 'General Grimes, that is infantry as far as I can see to the left.' },
        { speaker: 'bgrimes', text: 'Then I shall look to the right.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 2 && left(s, 'union') < 0.6,
      lines: [
        { speaker: 'ord', text: 'The rebels have had nothing to eat for two days. How do they do it?' },
        { speaker: 'sheridan', text: 'I took the trains with their food last night, General. I expect that they are angry.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because you stopped half of General Lee's army at Sailor's Creek, General Devin did not have to watch the fords: his Michigan Brigade is by the crossroads.",
      unit: { id: 'u_stagg', side: 'union', type: 'cavalry', name: 'Michigan Brigade (Stagg)', leader: 'Col. Peter Stagg', x: 8, y: 9, hp: 80, order: at(7, 8, 2) },
    },
    confederate: {
      text: "Because the rear guard got away at Sailor's Creek, General Longstreet has a brigade to spare: General Pickett's last Virginians are with you.",
      unit: { id: 'c_pickett', side: 'confederate', type: 'infantry', name: "Pickett's Virginians", leader: 'Maj. Gen. George Pickett', x: 15, y: 9, hp: 60 },
    },
  },

  outro: {
    union: [
      { speaker: 'custer', text: 'In the name of General Sheridan, I demand the unconditional surrender of this army!', to: 'longstreet' },
      { speaker: 'longstreet', text: 'I am not in command of it. General Lee has gone to meet General Grant, and it is for them to determine the future of the armies.' },
      { speaker: 'narrator', text: "This is how it really ended. General Lee and General Grant met that afternoon in Wilmer McLean's parlor. Lee's men could go home, and keep their horses for the spring plowing. Grant sent them food, and wrote it all down in a book." },
      { speaker: 'relee', text: 'It is good to have one real American here.', to: 'eparker' },
      { speaker: 'eparker', text: 'Sir, we are all Americans.', aside: '(Colonel Parker was a Seneca. By the law of the time, he was not a citizen.)' },
      { speaker: 'wmclean', text: 'The war began in my front yard, and it has ended in my front parlor. Has anybody seen my chairs?', aside: '(The officers took them as souvenirs. Most paid.)' },
      { speaker: 'grant', text: 'Stop that cheering. The Confederates are now our countrymen.' },
      { speaker: 'narrator', text: 'Other armies held out for some weeks. More than 600,000 soldiers were dead. Four million people who had been slaves were free.' },
    ],
    confederate: [
      { speaker: 'bgrimes', text: 'We have captured the crossroads, General Gordon! The Lynchburg Road is open!', to: 'gordon' },
      { speaker: 'gordon', text: 'Then get the wagons on it, and do not let anybody look back.' },
      { speaker: 'narrator', text: 'In the real battle the road was open for about an hour. Then the Union infantry came, and General Lee sent out the white flags. One of Grimes\'s soldiers shook his hand and said that they would go home, "make three more crops, and try them again."' },
      { speaker: 'narrator', text: 'Nobody tried them again. More than 600,000 soldiers were dead. Four million people who had been slaves were free.' },
    ],
  },
};
