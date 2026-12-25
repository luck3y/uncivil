// Where each unit really went at Chancellorsville, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Chancellorsville" and orders of battle,
// and the American Battlefield Trust, with well-known details about single
// units from general histories. Tracks marked `uncertain` tell a division's
// story along a guessed path.

import type { ScenarioHistory } from '../engine/types';

export const CHANCELLORSVILLE_HISTORY: ScenarioHistory = {
  times: [
    'May 2, 8 AM', 'May 2, 10 AM', 'May 2, noon', 'May 2, 2 PM', 'May 2, 4 PM', 'May 2, 5:30 PM', 'May 2, 6:30 PM', 'May 2, 8 PM', 'May 2, 9 PM',
    'May 3, 5:30 AM', 'May 3, 7:30 AM', 'May 3, 9:30 AM', 'May 3, 10 AM', 'May 3, 11 AM',
  ],
  // May 3: Union shells from Fairview set the dry leaves in the woods west of it on fire, and it ran through the wounded
  // (National Park Service). Its course is a guess. The Chancellor house was set on fire by shells about 10 AM.
  fires: [
    { turn: 11, x: 10, y: 7, guess: true },
    { turn: 12, x: 9, y: 7, guess: true },
    { turn: 12, x: 10, y: 5, guess: true },
    { turn: 13, x: 8, y: 7, guess: true },
    { turn: 13, x: 9, y: 8, guess: true },
    { turn: 13, x: 15, y: 6 },
  ],
  units: {
    u_martin: { track: [
      { turn: 1, x: 10, y: 8, note: 'With the cavalry at Hazel Grove.' },
      { turn: 7, x: 11, y: 9, note: 'Fires canister into the dark, at whatever is coming out of the woods.' },
      { turn: 10, x: 13, y: 3, note: 'With the cavalry, behind the new line.' },
    ] },
    u_engineers: { track: [
      { turn: 1, x: 14, y: 1, note: 'Keeps the road to the bridges at U.S. Ford open.' },
      { turn: 9, x: 14, y: 2, note: 'Lays out a new line at the Bullock house during the night, and the army falls back to it.' },
    ] },
    u_berdan: { track: [
      { turn: 1, x: 8, y: 11, note: 'Goes south to Catharine Furnace, and takes most of the 23rd Georgia prisoner.' },
      { turn: 7, x: 11, y: 9, note: 'Back at Hazel Grove in the dark, with the enemy behind.' },
      { turn: 10, x: 13, y: 6, note: 'In the woods west of Fairview.' },
    ] },
    c_blackford: { track: [
      { turn: 5, x: 2, y: 4, note: 'Goes in front of Rodes\'s line, and is on the Union pickets with the deer and the rabbits.' },
      { turn: 7, x: 8, y: 5, note: 'Lost in the woods, with everybody else.' },
    ] },
    // ---- Union: Eleventh Corps ----
    u_vongilsa: { track: [
      { turn: 1, x: 2, y: 5, note: 'The very end of the Union line. Only two of its regiments face west.' },
      { turn: 5, x: 2, y: 5, note: 'Keeps sending warnings about troops in the woods. Nobody at headquarters believes them.' },
      { turn: 7, x: 5, y: 5, note: 'Hit first, from the side and from behind. It fires a few volleys and breaks.' },
      { turn: 8, x: 8, y: 5, note: 'Streams east with the rest of its division.' },
      { turn: 9, x: 11, y: 5, note: 'Gets behind the fresh troops near Fairview.' },
      { turn: 10, x: 13, y: 2, note: 'Sorted out again in the rear.' },
    ] },
    u_mclean: { track: [
      { turn: 1, x: 3, y: 6, note: 'In trenches along the turnpike, facing south.' },
      { turn: 7, x: 6, y: 6, note: 'Cannot turn its trenches around. General Devens is shot in the foot, and McLean takes over the broken division.' },
      { turn: 8, x: 9, y: 6, note: 'Falls back down the turnpike in a crowd.' },
      { turn: 9, x: 12, y: 6, note: 'Reaches the guns at Fairview.' },
      { turn: 10, x: 16, y: 1, note: 'Moved to a quiet part of the line.' },
    ] },
    u_schimmel: { uncertain: true, track: [
      { turn: 1, x: 5, y: 4, note: 'In reserve near the Hawkins farm. Schimmelfennig has sent out scouts, and they found the enemy.' },
      { turn: 7, x: 5, y: 4, note: 'Schurz turns these men to face west. They hold for about twenty minutes.' },
      { turn: 8, x: 8, y: 4, note: 'Outflanked on both sides and forced back.' },
      { turn: 9, x: 11, y: 4, note: 'Withdraws in fair order.' },
      { turn: 10, x: 17, y: 1, note: 'Out of the fight.' },
    ] },
    u_krzy: { uncertain: true, track: [
      { turn: 1, x: 6, y: 4, note: 'In reserve near Wilderness Church.' },
      { turn: 7, x: 6, y: 4, note: 'The 26th Wisconsin and 58th New York, both new to battle, stand and fight at the edge of the woods.' },
      { turn: 8, x: 9, y: 4, note: 'Falls back with heavy losses.' },
      { turn: 9, x: 11, y: 3, note: 'Covers the retreat.' },
      { turn: 10, x: 18, y: 1, note: 'Out of the fight.' },
    ] },
    u_buschbeck: { track: [
      { turn: 1, x: 6, y: 7, note: "By Dowdall's Tavern, Howard's headquarters." },
      { turn: 7, x: 7, y: 7, note: 'Takes over a shallow trench across the road and makes the last stand of the Eleventh Corps. It buys about half an hour.' },
      { turn: 8, x: 10, y: 7, note: 'Marches back still in formation.' },
      { turn: 9, x: 11, y: 7, note: 'Forms up again beside the guns.' },
      { turn: 10, x: 18, y: 2, note: 'Sent to the rear to rest.' },
    ] },
    u_barlow: { track: [
      { turn: 1, x: 7, y: 7, note: "The Eleventh Corps's only reserve." },
      { turn: 4, x: 8, y: 9, note: 'Sent off to help Sickles. Now nothing stands behind the Union flank.' },
      { turn: 5, x: 8, y: 11, note: "Chases the end of Jackson's column, miles from where it is needed." },
      { turn: 8, x: 10, y: 11, note: 'Finds itself cut off in the dark.' },
      { turn: 9, x: 12, y: 10, note: 'Slips back past Hazel Grove.' },
      { turn: 10, x: 14, y: 8, note: 'Waits behind Fairview.' },
      { turn: 12, x: 16, y: 2, note: 'Rejoins its corps.' },
    ] },
    u_dilger: { track: [
      { turn: 1, x: 5, y: 6, note: 'Earlier that day Dilger rode out, ran into Jackson\'s men and galloped back with the news. He was told to go and tell somebody else.' },
      { turn: 7, x: 7, y: 6, note: 'Fires down the turnpike and loses a gun when its horses are shot.' },
      { turn: 8, x: 11, y: 6, note: 'Pulls back one gun at a time, firing as it goes. Dilger gets the Medal of Honor.' },
      { turn: 9, x: 14, y: 6, note: 'Safe behind the line.' },
      { turn: 10, x: 17, y: 2, note: 'In reserve.' },
    ] },

    // ---- Union: Third Corps ----
    u_ward: { track: [
      { turn: 1, x: 10, y: 9, note: "Birney's division sees the long column going by to the south." },
      { turn: 3, x: 10, y: 11, note: 'Sickles gets leave to advance carefully toward the road.' },
      { turn: 5, x: 9, y: 12, note: 'Reaches Catharine Furnace. The prize is the rear guard, while the column itself is gone.' },
      { turn: 7, x: 9, y: 10, note: 'Ordered back in a hurry.' },
      { turn: 8, x: 10, y: 10, note: 'Around midnight part of the brigade attacks by moonlight. In the confusion it is shot at by both sides.' },
      { turn: 10, x: 12, y: 9, note: 'Leaves Hazel Grove on orders from Hooker.' },
      { turn: 12, x: 13, y: 8, note: 'Fights around Fairview.' },
      { turn: 13, x: 14, y: 7, note: 'Falls back on the crossroads.' },
      { turn: 14, x: 15, y: 5, note: 'Retreats to the new line.' },
    ] },
    u_hayman: { uncertain: true, track: [
      { turn: 1, x: 9, y: 9, note: "On the edge of Birney's line." },
      { turn: 3, x: 9, y: 11, note: "Moves on the furnace with Berdan's sharpshooters in front." },
      { turn: 5, x: 10, y: 12, note: 'Pushes along the furnace road.' },
      { turn: 7, x: 10, y: 11, note: 'Turned around. Jackson is now behind it.' },
      { turn: 8, x: 10, y: 9, note: 'Camps at Hazel Grove, nearly cut off.' },
      { turn: 10, x: 13, y: 9, note: 'Pulled back at dawn.' },
      { turn: 12, x: 14, y: 8, note: 'Counterattacks with the bayonet near Fairview.' },
      { turn: 13, x: 13, y: 7, note: 'Covers the last guns.' },
      { turn: 14, x: 13, y: 5, note: 'Retreats to the new line.' },
    ] },
    u_graham: { track: [
      { turn: 1, x: 12, y: 9, note: 'In support between Hazel Grove and Fairview.' },
      { turn: 10, x: 13, y: 8, note: 'The last brigade to leave Hazel Grove, chased off by Archer.' },
      { turn: 12, x: 13, y: 7, note: 'Defends Fairview and loses more than 700 men.' },
      { turn: 13, x: 14, y: 6, note: 'Driven back with the rest.' },
      { turn: 14, x: 14, y: 3, note: 'In the new line by the Bullock house.' },
    ] },
    u_franklin: { uncertain: true, track: [
      { turn: 1, x: 13, y: 6, note: "Whipple's division waits in reserve." },
      { turn: 5, x: 11, y: 9, note: 'Follows Birney to Hazel Grove.' },
      { turn: 10, x: 12, y: 8, note: 'Back to Fairview. General Whipple is shot by a sharpshooter the next day and dies.' },
      { turn: 12, x: 14, y: 7, note: 'Falls back.' },
      { turn: 13, x: 14, y: 5, note: 'Moves behind the new line.' },
    ] },
    u_carr: { track: [
      { turn: 1, x: 14, y: 3, note: "Berry's division is Hooker's reserve." },
      { turn: 8, x: 12, y: 4, note: 'Hooker sends his old division in with the bayonet. It stops the rout in the woods north of the road.' },
      { turn: 11, x: 12, y: 4, note: 'Holds log breastworks against three lines of attackers. General Berry is killed crossing the road, and Carr takes the division.' },
      { turn: 12, x: 13, y: 3, note: 'Gives ground slowly.' },
    ] },
    u_mott: { track: [
      { turn: 1, x: 14, y: 4, note: 'In reserve.' },
      { turn: 8, x: 12, y: 5, note: 'Lines up across the road by Fairview.' },
      { turn: 11, x: 12, y: 5, note: 'Mott is badly wounded. The 5th New Jersey takes several flags.' },
      { turn: 12, x: 14, y: 5, note: 'Falls back.' },
      { turn: 13, x: 14, y: 4, note: 'In the new line.' },
    ] },
    u_randolph: { uncertain: true, track: [
      { turn: 1, x: 11, y: 10, note: 'Guns on Hazel Grove, the best artillery position on the field.' },
      { turn: 7, x: 11, y: 10, note: "Pleasonton lines up every gun he can find and stops Jackson's right. He will make it sound even grander in his report." },
      { turn: 10, x: 14, y: 7, note: 'Ordered to abandon the hill.' },
      { turn: 12, x: 18, y: 3, note: 'Out of ammunition, to the rear.' },
    ] },
    u_huey: { track: [
      { turn: 1, x: 11, y: 8, note: 'The 8th Pennsylvania Cavalry waits by Hazel Grove. The officers play cards.' },
      { turn: 7, x: 8, y: 6, note: 'Sent to help Howard, it rides straight into the middle of Rodes\'s infantry and cuts its way through.' },
      { turn: 8, x: 13, y: 6, note: 'Gathers behind the guns, three officers and thirty men short.' },
      { turn: 10, x: 19, y: 1, note: 'To the rear.' },
    ] },

    // ---- Union: Twelfth Corps ----
    u_knipe: { track: [
      { turn: 1, x: 13, y: 8, note: "Williams's division holds log works facing south." },
      { turn: 5, x: 12, y: 10, note: 'Leaves its works to help Sickles.' },
      { turn: 9, x: 12, y: 8, note: 'Comes back in the dark to find Confederates in its old trenches.' },
      { turn: 10, x: 11, y: 7, note: 'In the front line west of Fairview.' },
      { turn: 12, x: 13, y: 6, note: 'Out of ammunition after hours of fighting.' },
      { turn: 13, x: 13, y: 4, note: 'Relieved.' },
    ] },
    u_ruger: { track: [
      { turn: 1, x: 14, y: 8, note: 'In the works near Fairview.' },
      { turn: 5, x: 13, y: 10, note: 'Goes with the rest of the division toward the furnace.' },
      { turn: 9, x: 13, y: 7, note: 'Called back.' },
      { turn: 10, x: 11, y: 6, note: 'Holds beside the plank road and beats back one attack after another.' },
      { turn: 12, x: 13, y: 5, note: 'Falls back with its cartridges gone.' },
      { turn: 14, x: 12, y: 3, note: 'In the new line.' },
    ] },
    u_candy: { track: [
      { turn: 1, x: 15, y: 8, note: "Geary's division guards the plank road, facing south." },
      { turn: 11, x: 15, y: 8, note: 'Attacked by Anderson in front, and shelled from Hazel Grove along its whole line.' },
      { turn: 12, x: 15, y: 5, note: 'Driven out of its trenches.' },
      { turn: 13, x: 15, y: 3, note: 'Marches toward the ford.' },
    ] },
    u_greene: { track: [
      { turn: 1, x: 14, y: 9, note: "Geary's right, in the log works." },
      { turn: 11, x: 15, y: 7, note: 'Taken from the side by fire from Hazel Grove.' },
      { turn: 12, x: 15, y: 4, note: 'Pulled out to the north.' },
      { turn: 13, x: 15, y: 2, note: 'In reserve.' },
    ] },
    u_best: { track: [
      { turn: 1, x: 12, y: 7, note: 'Guns dig in on the open rise at Fairview.' },
      { turn: 8, x: 12, y: 7, note: 'Over thirty guns fire down the plank road and bring the Confederate advance to a stop.' },
      { turn: 11, x: 12, y: 7, note: 'A gun duel with Hazel Grove, only about 1,000 yards away. The Union guns are short of shells.' },
      { turn: 12, x: 14, y: 6, note: 'Fairview is given up.' },
      { turn: 13, x: 15, y: 4, note: 'Passes through the crossroads.' },
      { turn: 14, x: 15, y: 1, note: 'Covers the way to the ford.' },
    ] },

    // ---- Union: Second and Fifth Corps ----
    u_zook: { track: [
      { turn: 1, x: 17, y: 6, note: "Hancock's division faces east across the turnpike. Col. Miles's picket line alone keeps McLaws busy." },
      { turn: 12, x: 16, y: 5, note: 'Hancock holds the crossroads while everybody else leaves, with lines facing east and west.' },
      { turn: 13, x: 16, y: 4, note: 'Among the last to go. Its men drag off the guns of a wrecked battery by hand.' },
      { turn: 14, x: 16, y: 3, note: 'In the new line.' },
    ] },
    u_caldwell: { track: [
      { turn: 1, x: 17, y: 5, note: 'Digs in on the left of the turnpike.' },
      { turn: 13, x: 17, y: 4, note: 'Part of the rear guard at the Chancellor house.' },
      { turn: 14, x: 17, y: 3, note: 'In the new line.' },
    ] },
    u_carroll: { track: [
      { turn: 1, x: 16, y: 4, note: "French's division, in reserve." },
      { turn: 11, x: 13, y: 4, note: "Counterattacks into Stuart's left flank and takes hundreds of prisoners." },
      { turn: 12, x: 14, y: 2, note: 'Pulled back when nobody follows up.' },
    ] },
    u_ayres: { uncertain: true, track: [
      { turn: 1, x: 18, y: 3, note: "Meade's corps holds the left, toward the river." },
      { turn: 9, x: 12, y: 2, note: "Moves to the Ely's Ford Road to guard the right." },
      { turn: 12, x: 12, y: 2, note: "Stands within reach of Stuart's open flank. Meade begs for leave to attack, and Hooker says no." },
    ] },
    u_ambulance: { uncertain: true, track: [
      { turn: 1, x: 14, y: 2, note: "On the road to the river. Most of the ambulances were left on the far bank, to keep the roads clear." },
    ] },
    u_mcquade: { uncertain: true, track: [
      { turn: 1, x: 19, y: 2, note: 'On the far left.' },
      { turn: 9, x: 11, y: 2, note: "Marches through the night to the Ely's Ford Road." },
      { turn: 12, x: 11, y: 2, note: 'Hardly fires a shot all morning.' },
    ] },
    u_meredith: { uncertain: true, track: [
      { turn: 9, x: 15, y: 0, note: "Reynolds's First Corps has marched all day from below Fredericksburg." },
      { turn: 10, x: 11, y: 1, note: "On the far right by Hunting Run. Thousands of fresh men stay here unused." },
    ] },
    u_root: { uncertain: true, track: [
      { turn: 9, x: 16, y: 0, note: 'Arrives with the First Corps.' },
      { turn: 10, x: 12, y: 1, note: 'Waits for an order to attack that never comes.' },
    ] },

    // ---- Confederate: with Lee ----
    c_semmes: { track: [
      { turn: 1, x: 20, y: 5, note: 'Skirmishes noisily, so that Hooker will not guess how few men are here.' },
      { turn: 11, x: 18, y: 5, note: 'Presses in on Hancock.' },
      { turn: 13, x: 17, y: 5, note: 'Moves up as Hancock leaves. By afternoon it is marching to Salem Church to stop Sedgwick.' },
    ] },
    c_wofford: { track: [
      { turn: 1, x: 20, y: 6, note: 'Keeps up a show across the turnpike.' },
      { turn: 11, x: 18, y: 6, note: 'Pushes forward from the east.' },
      { turn: 12, x: 17, y: 6, note: 'Closes on the crossroads.' },
      { turn: 13, x: 16, y: 6, note: 'Cuts off and captures part of the Union picket line.' },
    ] },
    c_kershaw: { track: [
      { turn: 1, x: 20, y: 7, note: 'Skirmishes south of the turnpike.' },
      { turn: 11, x: 18, y: 7, note: 'Advances with McLaws.' },
      { turn: 13, x: 17, y: 7, note: 'Joins the rest of the army at the crossroads.' },
    ] },
    c_mahone: { track: [
      { turn: 1, x: 19, y: 9, note: 'Holds the plank road with fewer men than it pretends to have.' },
      { turn: 10, x: 18, y: 8, note: 'Anderson attacks at dawn, to reach out toward Stuart.' },
      { turn: 11, x: 17, y: 8, note: "Presses Geary's front." },
      { turn: 12, x: 16, y: 7, note: 'Into the clearing. Soon it will be sent after Sedgwick.' },
    ] },
    c_cabell: { uncertain: true, track: [
      { turn: 1, x: 20, y: 9, note: "Shells the clearing at Chancellorsville from a distance." },
    ] },
    c_wright: { track: [
      { turn: 1, x: 15, y: 12, note: 'Holds the woods near the furnace road after the fight of the day before.' },
      { turn: 10, x: 15, y: 10, note: "Lee's right wing starts forward." },
      { turn: 11, x: 15, y: 9, note: "Fights at the edge of Geary's trenches." },
      { turn: 12, x: 15, y: 7, note: 'Over the trenches and into the clearing.' },
      { turn: 13, x: 15, y: 6, note: 'The two halves of the army meet around the burning Chancellor house.' },
      { turn: 14, x: 15, y: 6, takes: true, note: 'Chancellorsville is in Confederate hands.' },
    ] },
    c_posey: { track: [
      { turn: 1, x: 13, y: 12, note: "Covers the road while Jackson's wagons pass, and trades shots with Sickles." },
      { turn: 10, x: 13, y: 11, note: 'Moves forward at dawn.' },
      { turn: 11, x: 13, y: 10, note: "Links up with Stuart's right near Hazel Grove." },
      { turn: 12, x: 13, y: 9, note: 'Storms the log works.' },
      { turn: 13, x: 14, y: 8, note: 'Into the clearing.' },
      { turn: 14, x: 14, y: 7, note: 'At the crossroads.' },
    ] },
    c_perry: { track: [
      { turn: 10, x: 13, y: 12, note: 'Three small Florida regiments, just up from Fredericksburg.' },
      { turn: 12, x: 14, y: 10, note: 'Follows Posey.' },
      { turn: 13, x: 14, y: 9, note: "In Geary's old trenches." },
    ] },
    c_ga23: { lostOn: 5, track: [
      { turn: 1, x: 9, y: 12, note: "Left behind at Catharine Furnace to guard Jackson's wagons." },
      { turn: 4, x: 9, y: 13, note: 'Falls back to an unfinished railroad cut.' },
      { turn: 5, x: 8, y: 13, note: 'Surrounded. Nearly 300 men surrender, but the column has got away.' },
    ] },

    // ---- Confederate: Jackson's corps ----
    c_archer: { track: [
      { turn: 1, x: 10, y: 14, note: "At the tail of Jackson's column." },
      { turn: 4, x: 9, y: 14, note: 'Turns back to help the rear guard at the furnace.' },
      { turn: 5, x: 8, y: 14, note: 'Marches on after the rest of the corps.' },
      { turn: 6, x: 6, y: 13, note: 'Hours behind, on narrow roads.' },
      { turn: 7, x: 5, y: 11, note: 'Still marching.' },
      { turn: 8, x: 6, y: 10, note: 'Comes up on the right of the line at night.' },
      { turn: 9, x: 8, y: 10, note: 'Waits for daylight, with Hazel Grove just ahead.' },
      { turn: 10, x: 10, y: 10, note: 'Takes Hazel Grove, and four guns, as Sickles is leaving it.' },
      { turn: 11, x: 11, y: 10, note: 'Makes room for the artillery.' },
      { turn: 12, x: 12, y: 10, note: "Joins hands with Anderson's men." },
    ] },
    c_iverson: { track: [
      { turn: 5, x: 0, y: 3, note: 'Forms the left end of the first line.' },
      { turn: 6, x: 2, y: 4, note: 'Comes out of the woods behind von Gilsa.' },
      { turn: 7, x: 4, y: 4, note: 'Sweeps on past the Hawkins farm.' },
      { turn: 8, x: 7, y: 4, note: 'Slowed by the thickets. Regiments get mixed up.' },
      { turn: 9, x: 7, y: 4, note: 'Stops to re-form.' },
      { turn: 11, x: 9, y: 5, note: 'In the third line of the morning attack.' },
      { turn: 12, x: 11, y: 5, note: 'Crosses the log works.' },
      { turn: 13, x: 12, y: 5, note: 'Advances toward the clearing.' },
    ] },
    c_oneal: { track: [
      { turn: 5, x: 1, y: 5, note: 'In the center of the first line, across the turnpike. Rodes used to command this brigade.' },
      { turn: 6, x: 2, y: 6, note: 'Hits the end of the Union trenches.' },
      { turn: 7, x: 5, y: 6, note: 'Runs down the turnpike past Wilderness Church.' },
      { turn: 8, x: 8, y: 6, note: 'Two miles gained. It is too dark and too mixed up to go on.' },
      { turn: 9, x: 7, y: 6, note: "Hill's men come forward to take its place." },
      { turn: 11, x: 9, y: 6, note: 'Goes in again behind the first two lines.' },
      { turn: 12, x: 11, y: 6, note: 'Along the plank road.' },
      { turn: 13, x: 13, y: 6, note: 'Into the clearing at Fairview.' },
      { turn: 14, x: 14, y: 6, note: 'At the crossroads.' },
    ] },
    c_doles: { track: [
      { turn: 5, x: 1, y: 7, note: 'Right of the turnpike, in the first line.' },
      { turn: 6, x: 3, y: 7, note: "Takes the guns at the Talley farm." },
      { turn: 7, x: 5, y: 7, note: "Pushes on toward Dowdall's Tavern." },
      { turn: 8, x: 8, y: 7, note: 'Stops in the dark.' },
      { turn: 9, x: 7, y: 7, note: 'Re-forms.' },
      { turn: 11, x: 9, y: 7, note: 'Advances with Rodes.' },
      { turn: 12, x: 11, y: 7, note: 'Turns the flank of the Fairview line.' },
      { turn: 13, x: 12, y: 7, note: 'Among the empty gun pits at Fairview.' },
      { turn: 14, x: 13, y: 7, note: 'In the clearing.' },
    ] },
    c_ramseur: { track: [
      { turn: 5, x: 0, y: 7, note: 'Behind Colquitt, on the right.' },
      { turn: 6, x: 1, y: 9, note: 'Stuck behind Colquitt, who has stopped.' },
      { turn: 7, x: 2, y: 8, note: 'Told to guard the right flank.' },
      { turn: 8, x: 4, y: 8, note: 'Catches up.' },
      { turn: 9, x: 5, y: 8, note: 'Rests.' },
      { turn: 10, x: 7, y: 8, note: 'Moves up.' },
      { turn: 11, x: 10, y: 8, note: 'Climbs over a brigade that will not get up and charges. More than half the men who go are hit.' },
      { turn: 12, x: 11, y: 8, note: 'Takes the log works. Ramseur is wounded.' },
      { turn: 13, x: 12, y: 8, note: 'Holds what it has won.' },
    ] },
    c_colquitt: { track: [
      { turn: 5, x: 0, y: 9, note: 'The right end of the first line.' },
      { turn: 6, x: 1, y: 8, note: 'Stops to face Union cavalry that is not there, and holds up thousands of men behind it.' },
      { turn: 7, x: 3, y: 9, note: 'Moves on, too late for the chase.' },
      { turn: 8, x: 5, y: 9, note: 'Guards the right.' },
      { turn: 10, x: 7, y: 9, note: 'In the third line.' },
      { turn: 12, x: 10, y: 9, note: 'Comes up near Hazel Grove.' },
    ] },
    c_beckham: { track: [
      { turn: 5, x: 0, y: 6, note: "Two of Stuart's horse guns stand on the turnpike, ready to roll with the infantry." },
      { turn: 6, x: 1, y: 6, note: 'Opens fire down the road.' },
      { turn: 7, x: 4, y: 6, note: 'Leapfrogs forward with the front line.' },
      { turn: 8, x: 6, y: 6, note: 'Jackson leans from his saddle to shake the young major\'s hand.' },
      { turn: 12, x: 8, y: 6, note: 'In support.' },
    ] },
    c_warren: { uncertain: true, track: [
      { turn: 6, x: 1, y: 4, note: "Second line, under Colston." },
      { turn: 7, x: 3, y: 4, note: 'Crowds in behind the first line.' },
      { turn: 8, x: 6, y: 4, note: 'Mixed up with the brigades in front.' },
      { turn: 9, x: 6, y: 5, note: 'Sorted out by moonlight.' },
      { turn: 10, x: 8, y: 4, note: 'North of the plank road.' },
      { turn: 11, x: 10, y: 4, note: 'Attacks the log works.' },
      { turn: 12, x: 11, y: 4, note: 'Pushes on.' },
    ] },
    c_nicholls: { track: [
      { turn: 6, x: 1, y: 5, note: 'Second line.' },
      { turn: 7, x: 3, y: 5, note: 'Follows Rodes.' },
      { turn: 8, x: 5, y: 5, note: 'A shell takes off Nicholls\'s foot. He had already lost an arm.' },
      { turn: 10, x: 8, y: 5, note: 'In the second line of the attack.' },
      { turn: 11, x: 9, y: 4, note: "Hit by French's counterattack north of the road." },
    ] },
    c_jones: { uncertain: true, track: [
      { turn: 6, x: 0, y: 8, note: 'Second line, right of the turnpike.' },
      { turn: 7, x: 2, y: 7, note: 'Follows along.' },
      { turn: 8, x: 4, y: 7, note: 'General Jones leaves the field, and never commands again.' },
      { turn: 9, x: 5, y: 7, note: 'Rests.' },
      { turn: 10, x: 8, y: 7, note: 'Moves up.' },
      { turn: 11, x: 9, y: 8, note: 'Stalls at the captured log works and will not go on.' },
    ] },
    c_ambulance2: { uncertain: true, track: [
      { turn: 6, x: 0, y: 6, note: "At the rear of Jackson's column." },
      { turn: 8, x: 2, y: 6, note: "Brings Jackson back along the turnpike after he is shot. McGuire takes off his left arm that night." },
    ] },
    c_paxton: { track: [
      { turn: 6, x: 1, y: 10, note: 'The Stonewall Brigade has been guarding a road junction to the south.' },
      { turn: 7, x: 3, y: 10, note: 'Comes up late.' },
      { turn: 8, x: 5, y: 10, note: 'Moves up in the dark.' },
      { turn: 9, x: 6, y: 9, note: 'Paxton is sure he will die tomorrow. He reads his Bible by the fire.' },
      { turn: 10, x: 8, y: 9, note: 'Goes in.' },
      { turn: 11, x: 9, y: 9, note: 'Paxton is shot through the heart.' },
      { turn: 12, x: 11, y: 9, note: 'Carries the works with Ramseur.' },
      { turn: 13, x: 12, y: 9, note: 'Nearly a third of the brigade is gone.' },
    ] },
    c_heth: { track: [
      { turn: 7, x: 2, y: 3, note: "Part of A. P. Hill's division, at the back of the column." },
      { turn: 8, x: 4, y: 3, note: 'Moves up on the left. Heth takes over the division when Hill is wounded.' },
      { turn: 9, x: 7, y: 3, note: 'In the dark woods north of the road.' },
      { turn: 10, x: 10, y: 3, note: 'First line of the dawn attack.' },
      { turn: 12, x: 11, y: 3, note: "Holds off French on the left." },
    ] },
    c_pender: { track: [
      { turn: 7, x: 2, y: 5, note: 'Comes up the turnpike.' },
      { turn: 8, x: 4, y: 5, note: 'Takes over part of the front line.' },
      { turn: 9, x: 7, y: 5, note: 'Pender tells the wounded Jackson he may have to fall back. "You must hold your ground," Jackson answers.' },
      { turn: 10, x: 10, y: 5, note: 'Attacks at dawn and breaks through for a moment.' },
      { turn: 12, x: 12, y: 4, note: 'Over the breastworks at last.' },
    ] },
    c_lane: { track: [
      { turn: 7, x: 3, y: 6, note: 'Comes up the turnpike.' },
      { turn: 8, x: 5, y: 6, note: 'Goes to the front to lead a night attack.' },
      { turn: 9, x: 8, y: 6, note: 'In the dark, its 18th North Carolina fires on horsemen riding in from the front. They are Jackson and his staff.' },
      { turn: 10, x: 10, y: 6, note: 'Attacks along the plank road and loses over 900 men.' },
      { turn: 13, x: 12, y: 6, note: 'Reaches the clearing.' },
    ] },
    c_mcgowan: { track: [
      { turn: 7, x: 1, y: 7, note: "Maxcy Gregg's old South Carolina brigade." },
      { turn: 8, x: 3, y: 8, note: 'Moves up.' },
      { turn: 9, x: 6, y: 8, note: 'On the right of the plank road.' },
      { turn: 10, x: 8, y: 8, note: 'Attacks at dawn.' },
      { turn: 11, x: 10, y: 7, note: 'Takes the log works, loses them again, and McGowan is wounded.' },
    ] },
    c_pegram: { track: [
      { turn: 9, x: 9, y: 12, note: 'Porter Alexander has spent the night finding roads to bring guns through the woods.' },
      { turn: 10, x: 10, y: 11, note: 'The first guns race for Hazel Grove.' },
      { turn: 11, x: 10, y: 10, note: 'Around thirty guns fire across the fields at Fairview. "A glorious day, Colonel!" shouts Pegram, who is 21.' },
    ] },
  },
};
