// Where each unit really went at Gettysburg, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Gettysburg" with its pages on each day,
// Little Round Top, Culp's Hill and Pickett's Charge, and well-known details
// about single units from general histories. Tracks marked `uncertain` tell a
// division's story along a guessed path.

import type { ScenarioHistory } from '../engine/types';

export const GETTYSBURG_HISTORY: ScenarioHistory = {
  times: [
    'July 1, 8 AM', 'July 1, 10:30 AM', 'July 1, noon', 'July 1, 2:30 PM', 'July 1, 4 PM', 'July 1, 5 PM',
    'July 2, noon', 'July 2, 4 PM', 'July 2, 5:30 PM', 'July 2, 7:30 PM',
    'July 3, 5 AM', 'July 3, 11 AM', 'July 3, 3 PM', 'July 3, 4 PM',
  ],
  units: {
    u_signal: { track: [
      { turn: 7, x: 12, y: 12, note: 'On Little Round Top. Their flags are the reason that Longstreet marches the long way round, to stay out of sight.' },
      { turn: 9, x: 12, y: 12, note: 'Goes on waving after the shooting starts, so that the enemy thinks the hill is held. Warren has asked for it.' },
    ] },
    u_berdan: { track: [
      { turn: 7, x: 8, y: 10, note: 'Goes into the woods on Seminary Ridge at noon, and finds a whole brigade in them.' },
      { turn: 8, x: 10, y: 11, note: 'Spread out in front of Sickles\'s line.' },
      { turn: 11, x: 13, y: 10, note: 'In reserve on the ridge.' },
    ] },
    c_dd_sharpshooters: { uncertain: true, track: [
      { turn: 7, x: 6, y: 12, note: 'Behind the Alabamians and Texans.' },
      { turn: 9, x: 10, y: 12, note: 'In the rocks of the Devil\'s Den, with Little Round Top in front.' },
      { turn: 14, x: 8, y: 13, note: 'Leaves the rocks after dark.' },
    ] },
    // ---- Union: Buford ----
    u_gamble: { track: [
      { turn: 1, x: 5, y: 4, note: 'Dismounted troopers with breech-loading carbines slow down a whole division.' },
      { turn: 2, x: 6, y: 7, note: 'Hands over to the infantry and moves to the flank.' },
      { turn: 5, x: 9, y: 7, note: 'Covers the retreat along Seminary Ridge.' },
      { turn: 7, x: 16, y: 12, note: 'Meade sends the tired cavalry off to guard the wagons. That leaves his left flank bare.' },
    ] },
    u_devin: { uncertain: true, track: [
      { turn: 1, x: 8, y: 2, note: 'Watches the roads to the north.' },
      { turn: 3, x: 15, y: 5, note: "Warns that Ewell's corps is coming, then shifts east of the town." },
      { turn: 5, x: 13, y: 10, note: 'Pulls back south.' },
      { turn: 7, x: 17, y: 12, note: 'Leaves the field with Buford.' },
    ] },
    u_calef: { track: [
      { turn: 1, x: 6, y: 4, note: 'Fires the first Union cannon shots of the battle.' },
      { turn: 3, x: 10, y: 6, note: 'Relieved by First Corps guns.' },
      { turn: 5, x: 12, y: 8, note: 'Ready on Cemetery Ridge.' },
      { turn: 7, x: 17, y: 13, note: 'Leaves with the cavalry.' },
    ] },

    // ---- Union: First Corps ----
    u_cutler: { track: [
      { turn: 2, x: 6, y: 3, note: "Runs straight into Davis north of the pike and loses nearly half its men in half an hour." },
      { turn: 3, x: 6, y: 3, note: 'Part of the brigade helps the 6th Wisconsin trap hundreds of Mississippians in the railroad cut.' },
      { turn: 5, x: 8, y: 3, note: 'Falls back to Seminary Ridge.' },
      { turn: 6, x: 10, y: 4, note: 'Through the streets of the town.' },
      { turn: 7, x: 11, y: 6, note: 'Behind Cemetery Hill.' },
      { turn: 8, x: 13, y: 7, note: 'Rests.' },
      { turn: 9, x: 15, y: 7, note: "Digs in on the north side of Culp's Hill." },
      { turn: 10, x: 16, y: 6, note: "Sends regiments over to help Greene." },
    ] },
    u_meredith: { track: [
      { turn: 2, x: 6, y: 5, note: 'The Iron Brigade charges into the woods, breaks Archer and captures him. Reynolds is killed just behind it.' },
      { turn: 4, x: 6, y: 5, note: 'Fights the 26th North Carolina at twenty paces. The 24th Michigan loses four men in five.' },
      { turn: 5, x: 8, y: 5, note: 'Last stand by the Lutheran Seminary.' },
      { turn: 6, x: 10, y: 6, note: 'Retreats through the town.' },
      { turn: 7, x: 12, y: 6, note: 'Of 1,885 men, about 670 are left.' },
      { turn: 8, x: 15, y: 6, note: "Sent to hold Culp's Hill, which saves it." },
    ] },
    u_baxter: { track: [
      { turn: 3, x: 9, y: 3, note: 'Hurries up along Seminary Ridge.' },
      { turn: 4, x: 9, y: 2, note: "Waits behind a stone wall, stands up and shatters Iverson's brigade with one volley." },
      { turn: 5, x: 10, y: 3, note: 'Out of ammunition and nearly surrounded.' },
      { turn: 6, x: 11, y: 5, note: 'Retreats through the town.' },
      { turn: 7, x: 11, y: 7, note: 'In the line by Cemetery Hill.' },
    ] },
    u_stone: { track: [
      { turn: 3, x: 7, y: 5, note: 'Pennsylvanians with deer tails in their caps line up around the McPherson farm.' },
      { turn: 5, x: 8, y: 6, note: 'Attacked from two sides and forced back. Stone is badly wounded.' },
      { turn: 6, x: 10, y: 7, note: 'Retreats past the town.' },
      { turn: 7, x: 13, y: 7, note: 'Behind Cemetery Hill.' },
      { turn: 8, x: 13, y: 9, note: 'In reserve on Cemetery Ridge.' },
    ] },
    u_wainwright: { track: [
      { turn: 3, x: 8, y: 4, note: 'Guns line up at the Seminary, almost wheel to wheel.' },
      { turn: 5, x: 10, y: 4, note: 'Fires double canister until the last moment, then gallops for the town.' },
      { turn: 6, x: 12, y: 6, note: 'Up Cemetery Hill.' },
      { turn: 7, x: 14, y: 6, note: "Covers the valley between Cemetery Hill and Culp's Hill." },
    ] },

    // ---- Union: Eleventh Corps ----
    u_amsberg: { uncertain: true, track: [
      { turn: 3, x: 11, y: 3, note: 'Through the town at a run, to the open fields north of it.' },
      { turn: 5, x: 11, y: 5, note: 'Flanked when Barlow is driven off his knoll.' },
      { turn: 6, x: 11, y: 6, note: 'Men get lost in the narrow streets. General Schimmelfennig hides in a garden shed for two days.' },
      { turn: 7, x: 14, y: 7, note: 'On Cemetery Hill.' },
    ] },
    u_ames: { track: [
      { turn: 3, x: 12, y: 3, note: "Barlow's division goes to the right of the line." },
      { turn: 4, x: 14, y: 2, note: 'Barlow moves it out to a small knoll, too far from everybody else.' },
      { turn: 5, x: 13, y: 4, note: 'Hit from the front and the side by Early. Barlow is wounded and captured, and Ames takes over.' },
      { turn: 6, x: 13, y: 5, note: 'Stops at the foot of East Cemetery Hill.' },
      { turn: 10, x: 13, y: 5, note: 'Overrun at dusk by Hays and Avery. There is hand-to-hand fighting among the guns until help comes.' },
    ] },
    u_smith: { track: [
      { turn: 3, x: 12, y: 7, note: 'Howard leaves this brigade on Cemetery Hill as a reserve. It may be the most important order of the day.' },
      { turn: 7, x: 12, y: 7, note: 'Trades fire with sharpshooters in the houses.' },
    ] },
    u_ambulance1: { uncertain: true, track: [
      { turn: 3, x: 13, y: 8, note: "Arrives with the First Corps. Many of its surgeons stay with the wounded in the town, and are captured there." },
    ] },
    u_osborn: { track: [
      { turn: 3, x: 13, y: 6, note: 'Guns go into position among the gravestones.' },
      { turn: 13, x: 13, y: 6, note: "Stops firing to save shells, which fools the Confederates into thinking the guns are knocked out. Then it opens on Pettigrew's flank." },
    ] },

    // ---- Union: Second Corps ----
    u_webb: { track: [
      { turn: 7, x: 11, y: 9, note: 'Takes its place behind a low stone wall with a small clump of trees.' },
      { turn: 10, x: 11, y: 9, note: "Throws back Wright's Georgians, who get in among the guns." },
      { turn: 13, x: 11, y: 9, note: 'The Angle. Armistead comes over the wall with perhaps a hundred men, and falls with his hand on a Union gun.' },
    ] },
    u_hays: { track: [
      { turn: 7, x: 11, y: 8, note: 'Lines up along the wall by the Bryan farm.' },
      { turn: 13, x: 11, y: 8, note: 'Waits until Pettigrew\'s men are climbing the fences along the road, then fires, four ranks deep. "Fredericksburg!" the men shout.' },
    ] },
    u_harrow: { track: [
      { turn: 7, x: 12, y: 10, note: 'In the thin part of Cemetery Ridge.' },
      { turn: 10, x: 12, y: 10, note: 'Its 1st Minnesota charges a whole brigade to win five minutes. Of 262 men, 215 are hit.' },
      { turn: 13, x: 12, y: 10, note: 'Rushes to the clump of trees to seal the gap.' },
    ] },
    u_kelly: { track: [
      { turn: 7, x: 12, y: 11, note: "Caldwell's division, in reserve." },
      { turn: 9, x: 10, y: 11, note: 'Father Corby blesses the kneeling Irish Brigade. Then it charges into the Wheatfield.' },
      { turn: 10, x: 13, y: 11, note: 'Driven out again when the Peach Orchard falls. The field has changed hands six times.' },
    ] },
    u_hazard: { track: [
      { turn: 7, x: 12, y: 9, note: 'Five batteries along the ridge.' },
      { turn: 13, x: 12, y: 9, note: 'Lt. Cushing, 22 and already hit twice, has his last gun rolled up to the wall. He dies giving the order to fire.' },
    ] },
    u_stannard: { track: [
      { turn: 7, x: 14, y: 9, note: 'Vermont men in their last week of service, who have never been in a battle.' },
      { turn: 9, x: 13, y: 10, note: 'Called forward.' },
      { turn: 10, x: 11, y: 10, note: 'Helps to plug the line and takes back some guns.' },
      { turn: 13, x: 11, y: 10, note: "Swings out like a gate and fires into the side of Pickett's division." },
    ] },

    // ---- Union: Third Corps and the reserve guns ----
    u_ward: { track: [
      { turn: 7, x: 10, y: 12, note: "The left end of Sickles's line, among the boulders of Devil's Den." },
      { turn: 8, x: 10, y: 12, note: 'Attacked by Texans and Georgians. The 124th New York counterattacks, led by two officers on horseback. Both are killed.' },
      { turn: 9, x: 11, y: 12, note: "Loses Devil's Den and three guns." },
      { turn: 10, x: 14, y: 11, note: 'To the rear.' },
    ] },
    u_graham: { track: [
      { turn: 7, x: 8, y: 10, note: 'Sickles moves his corps half a mile forward without orders, to the Peach Orchard.' },
      { turn: 9, x: 10, y: 10, note: "Crushed by Barksdale. Graham is captured, and a cannonball takes off Sickles's leg." },
      { turn: 10, x: 14, y: 10, note: 'What is left gathers behind the ridge.' },
    ] },
    u_carr: { track: [
      { turn: 7, x: 9, y: 9, note: "Humphreys's division, along the Emmitsburg Road." },
      { turn: 9, x: 9, y: 9, note: 'Attacked from two sides as the orchard falls.' },
      { turn: 10, x: 14, y: 12, note: 'Falls back slowly, turning around to fire about twenty times.' },
    ] },
    u_mcgilvery: { track: [
      { turn: 7, x: 13, y: 11, note: 'Part of the Artillery Reserve.' },
      { turn: 9, x: 12, y: 11, note: 'Builds a line of guns from wrecked batteries, with no infantry at all behind it. It holds.' },
      { turn: 13, x: 12, y: 11, note: "Keeps quiet during the great bombardment, then tears into Pickett's right." },
    ] },

    // ---- Union: Fifth Corps ----
    u_vincent: { track: [
      { turn: 7, x: 14, y: 12, note: 'Arrives after an all-night march.' },
      { turn: 8, x: 12, y: 12, note: 'Vincent takes his brigade up Little Round Top on his own responsibility, minutes before the enemy.' },
      { turn: 9, x: 12, y: 12, note: "On the far end, Chamberlain's 20th Maine runs out of cartridges and charges with the bayonet." },
      { turn: 10, x: 12, y: 12, note: 'The hill is safe. Vincent is mortally wounded.' },
    ] },
    u_weed: { track: [
      { turn: 7, x: 15, y: 12, note: 'In reserve.' },
      { turn: 8, x: 14, y: 13, note: 'On the way to help Sickles when it is called back to the hill.' },
      { turn: 9, x: 12, y: 13, note: "O'Rorke leads the 140th New York over the crest at a run and is killed. Soon Weed is, too." },
    ] },
    u_day: { track: [
      { turn: 7, x: 16, y: 11, note: 'Regular Army infantry, in reserve.' },
      { turn: 8, x: 14, y: 11, note: 'Sent toward the Wheatfield.' },
      { turn: 9, x: 11, y: 11, note: 'Surrounded on three sides.' },
      { turn: 10, x: 11, y: 12, note: 'Walks back to the hill in good order, losing almost a third of its men.' },
    ] },

    // ---- Union: Twelfth Corps ----
    u_greene: { track: [
      { turn: 7, x: 16, y: 7, note: "Pop Greene, 62 and an engineer, has his men build strong log walls on Culp's Hill." },
      { turn: 10, x: 16, y: 7, note: "When the rest of the corps is sent away, his 1,400 men hold off a division in the dark." },
      { turn: 12, x: 16, y: 7, note: 'Seven hours of shooting leave the trees on the hill dead.' },
    ] },
    u_ambulance2: { uncertain: true, track: [
      { turn: 7, x: 15, y: 10, note: "Behind Cemetery Ridge, taking the wounded back to the farms along Rock Creek." },
    ] },
    u_mcdougall: { track: [
      { turn: 7, x: 16, y: 8, note: "Digs in at the south end of Culp's Hill." },
      { turn: 9, x: 14, y: 9, note: 'Sent to help the left. The trenches behind it are empty.' },
      { turn: 11, x: 15, y: 8, note: 'Comes back to find the enemy in its works, and waits for daylight.' },
      { turn: 12, x: 16, y: 8, note: 'Takes the trenches back.' },
    ] },

    // ---- Confederate: A. P. Hill's corps ----
    c_archer: { track: [
      { turn: 1, x: 3, y: 5, note: 'Leads the march, expecting militia.' },
      { turn: 2, x: 5, y: 5, note: 'Meets the Iron Brigade in the woods. "Those are the black-hatted fellows again!" Archer is captured.' },
      { turn: 3, x: 2, y: 6, note: 'Pulled back to re-form.' },
      { turn: 7, x: 6, y: 8, note: 'Rests behind Seminary Ridge.' },
      { turn: 13, x: 9, y: 8, note: "Beside Pickett's left in the great charge. Col. Fry now leads it, and is wounded and captured." },
      { turn: 14, x: 6, y: 8, note: 'Back to the ridge.' },
    ] },
    c_davis: { track: [
      { turn: 1, x: 3, y: 3, note: "Left of the pike, led by Jefferson Davis's nephew." },
      { turn: 2, x: 5, y: 3, note: 'Drives back Cutler, then is trapped in the railroad cut.' },
      { turn: 3, x: 3, y: 3, note: 'Pulled out to recover.' },
      { turn: 4, x: 4, y: 3, note: 'Comes up again.' },
      { turn: 6, x: 5, y: 3, note: 'Rests on the ground it won.' },
      { turn: 7, x: 6, y: 6, note: 'Behind Seminary Ridge.' },
      { turn: 12, x: 7, y: 7, note: 'Lines up for the charge.' },
      { turn: 13, x: 9, y: 7, note: 'Crosses the fields under fire from Cemetery Hill.' },
      { turn: 14, x: 7, y: 7, note: 'What is left comes back.' },
    ] },
    c_pegram: { track: [
      { turn: 1, x: 2, y: 4, note: 'Fires the first Confederate shells.' },
      { turn: 5, x: 4, y: 4, note: "Moves up to Herr's Ridge." },
      { turn: 7, x: 8, y: 8, note: 'On Seminary Ridge, facing the Union center.' },
      { turn: 12, x: 8, y: 8, note: 'One of over 150 guns in the largest bombardment ever heard in America. Most shells go too high.' },
    ] },
    c_pettigrew: { track: [
      { turn: 2, x: 2, y: 5, note: 'Follows up the pike.' },
      { turn: 3, x: 3, y: 6, note: 'Waits for the order to attack again.' },
      { turn: 4, x: 5, y: 5, note: 'Attacks the Iron Brigade. In the 26th North Carolina thirteen men fall carrying the flag.' },
      { turn: 6, x: 6, y: 5, note: "Wins McPherson's Ridge at a terrible price. Pettigrew takes over for the wounded Heth." },
      { turn: 7, x: 7, y: 7, note: 'Rests for a day.' },
      { turn: 12, x: 7, y: 8, note: 'Waits in the woods during the bombardment.' },
      { turn: 13, x: 10, y: 8, note: 'Crosses nearly a mile of open ground and reaches the fences by the road.' },
      { turn: 14, x: 7, y: 8, note: 'Retreats. Pettigrew is wounded in the hand, and killed eleven days later.' },
    ] },
    c_brock: { uncertain: true, track: [
      { turn: 2, x: 1, y: 3, note: 'In support.' },
      { turn: 3, x: 3, y: 4, note: 'Moves up along the pike.' },
      { turn: 4, x: 5, y: 4, note: "Attacks Stone's Pennsylvanians at the McPherson farm." },
      { turn: 6, x: 7, y: 4, note: 'Takes the farm.' },
      { turn: 7, x: 7, y: 6, note: 'On Seminary Ridge.' },
      { turn: 13, x: 9, y: 6, note: 'The far left of the charge. Fired on from the side, it is the first to break.' },
      { turn: 14, x: 7, y: 6, note: 'Back on the ridge.' },
    ] },
    c_perrin: { track: [
      { turn: 3, x: 1, y: 5, note: "Pender's division is next in the column." },
      { turn: 4, x: 3, y: 5, note: 'Moves up.' },
      { turn: 5, x: 5, y: 6, note: 'Goes through the tired front line.' },
      { turn: 6, x: 7, y: 5, note: 'Breaks the last Union line at the Seminary and is first into the town.' },
      { turn: 7, x: 8, y: 6, note: 'On the ridge near the town.' },
    ] },
    c_scales: { track: [
      { turn: 3, x: 1, y: 3, note: "Follows with Pender." },
      { turn: 4, x: 3, y: 3, note: 'Moves up.' },
      { turn: 5, x: 5, y: 3, note: 'Goes forward.' },
      { turn: 6, x: 7, y: 3, note: 'Shot to pieces by the guns at the Seminary. Only one field officer is still standing.' },
      { turn: 7, x: 8, y: 5, note: 'Rests.' },
      { turn: 12, x: 8, y: 7, note: 'Given to General Trimble for the charge.' },
      { turn: 13, x: 10, y: 7, note: 'In the second line. Trimble loses a leg.' },
      { turn: 14, x: 8, y: 7, note: 'Back on the ridge.' },
    ] },
    c_wilcox: { track: [
      { turn: 7, x: 5, y: 8, note: "Anderson's division gets into line." },
      { turn: 8, x: 7, y: 9, note: 'In the edge of the woods.' },
      { turn: 10, x: 8, y: 9, note: 'Drives Humphreys off the road, then meets the 1st Minnesota.' },
      { turn: 11, x: 5, y: 8, note: 'Back where it started, with a third of its men gone.' },
    ] },
    c_wright: { track: [
      { turn: 7, x: 5, y: 7, note: "Anderson's division gets into line." },
      { turn: 8, x: 7, y: 8, note: 'In the edge of the woods.' },
      { turn: 10, x: 10, y: 8, note: 'Reaches the crest of Cemetery Ridge for a moment, with no one beside it. "The trouble is not in going there," Wright says later. "The trouble is to stay there."' },
      { turn: 11, x: 6, y: 7, note: 'Pushed back.' },
    ] },

    // ---- Confederate: Ewell's corps ----
    c_daniel: { track: [
      { turn: 3, x: 6, y: 0, note: "Rodes's division comes out on Oak Hill, right on the Union flank." },
      { turn: 4, x: 7, y: 2, note: 'Attacks toward the railroad cut.' },
      { turn: 5, x: 8, y: 2, note: 'Several charges fail before one works.' },
      { turn: 6, x: 9, y: 3, note: 'Reaches the edge of the town.' },
      { turn: 8, x: 17, y: 5, note: "Marches around the town in the night to help Johnson on Culp's Hill." },
      { turn: 12, x: 17, y: 5, note: 'Pinned down among the rocks below the hill.' },
    ] },
    c_iverson: { track: [
      { turn: 3, x: 7, y: 0, note: 'Arrives on Oak Hill.' },
      { turn: 4, x: 8, y: 1, note: 'Advances without scouts and without its general. Hundreds fall in one straight line.' },
      { turn: 6, x: 9, y: 1, note: 'Barely a brigade any more.' },
      { turn: 7, x: 9, y: 4, note: 'At the edge of the town.' },
    ] },
    c_doles: { uncertain: true, track: [
      { turn: 3, x: 11, y: 0, note: 'Comes down the Carlisle Road.' },
      { turn: 4, x: 11, y: 1, note: 'Keeps the Eleventh Corps busy.' },
      { turn: 5, x: 11, y: 2, note: "Joins Early's attack." },
      { turn: 6, x: 11, y: 3, note: 'Into the town.' },
      { turn: 7, x: 11, y: 4, note: 'Among the houses. A planned attack on Cemetery Hill is called off.' },
    ] },
    c_carter: { uncertain: true, track: [
      { turn: 3, x: 8, y: 0, note: 'Opens fire from Oak Hill down the length of the Union line.' },
      { turn: 7, x: 10, y: 3, note: 'North of the town, with no good target.' },
    ] },
    c_gordon: { track: [
      { turn: 4, x: 15, y: 1, note: "Early's division arrives at exactly the right place." },
      { turn: 6, x: 14, y: 3, note: "Sweeps Barlow's men off their knoll." },
      { turn: 7, x: 15, y: 4, note: 'In reserve.' },
    ] },
    c_hays: { track: [
      { turn: 4, x: 16, y: 1, note: 'Crosses Rock Creek.' },
      { turn: 5, x: 16, y: 2, note: 'Goes around the Union right.' },
      { turn: 6, x: 15, y: 4, note: 'Takes hundreds of prisoners in the streets.' },
      { turn: 7, x: 14, y: 4, note: 'Lies in a shallow valley all day under the Union guns.' },
      { turn: 10, x: 13, y: 4, note: 'Storms East Cemetery Hill at dusk, gets in among the guns, and waits for help that does not come.' },
      { turn: 11, x: 14, y: 4, note: 'Back in the town.' },
    ] },
    c_ambulance2: { uncertain: true, track: [
      { turn: 4, x: 14, y: 1, note: "Follows Ewell's corps in. On July 4 its wagons join a train of wounded said to be 17 miles long." },
    ] },
    c_avery: { track: [
      { turn: 4, x: 17, y: 1, note: 'On the far left.' },
      { turn: 5, x: 17, y: 2, note: 'Goes around the Union right.' },
      { turn: 6, x: 17, y: 4, note: "Stops in sight of Culp's Hill, which is empty." },
      { turn: 7, x: 16, y: 4, note: 'Waits.' },
      { turn: 10, x: 14, y: 5, note: 'Attacks with Hays. Avery is hit in the neck and writes a last note: "Tell my father I died with my face to the enemy."' },
      { turn: 11, x: 15, y: 5, note: 'Pulled back.' },
    ] },
    c_steuart: { track: [
      { turn: 7, x: 19, y: 5, note: "Johnson's division waits east of Culp's Hill." },
      { turn: 9, x: 18, y: 7, note: 'Crosses Rock Creek.' },
      { turn: 10, x: 17, y: 8, note: 'Takes empty trenches at the foot of the hill.' },
      { turn: 11, x: 16, y: 8, note: 'Only 500 yards from the Baltimore Pike, and does not know it.' },
      { turn: 12, x: 18, y: 8, note: 'Driven out. Steuart wrings his hands and says, "My poor boys!"' },
    ] },
    c_jones: { track: [
      { turn: 7, x: 18, y: 5, note: 'Supports the guns.' },
      { turn: 9, x: 18, y: 6, note: 'Moves up at sunset.' },
      { turn: 10, x: 17, y: 7, note: 'Climbs the steepest side of the hill in the dark. Jones is wounded.' },
      { turn: 12, x: 18, y: 6, note: 'Gives up.' },
    ] },
    c_nicholls: { uncertain: true, track: [
      { turn: 7, x: 20, y: 5, note: 'In support.' },
      { turn: 9, x: 19, y: 6, note: 'Moves up at sunset.' },
      { turn: 10, x: 17, y: 6, note: "Shoots it out with Greene's log walls for four hours." },
      { turn: 12, x: 19, y: 6, note: 'Gives up.' },
    ] },

    // ---- Confederate: Longstreet's corps ----
    c_law: { track: [
      { turn: 7, x: 5, y: 13, note: 'Has marched over twenty miles since 3 AM.' },
      { turn: 8, x: 8, y: 13, note: 'The far right of the attack. Law takes over when a shell smashes Hood\'s arm.' },
      { turn: 9, x: 10, y: 13, note: 'Over the rocks with empty canteens, toward Little Round Top.' },
      { turn: 10, x: 11, y: 13, note: "The 15th Alabama charges Chamberlain's regiment again and again, then breaks." },
      { turn: 11, x: 9, y: 13, note: 'Holds the low ground.' },
    ] },
    c_robertson: { track: [
      { turn: 7, x: 5, y: 12, note: "Hood's old brigade." },
      { turn: 8, x: 8, y: 12, note: "Heads for Devil's Den." },
      { turn: 9, x: 9, y: 12, note: 'Fights over the boulders at arm\'s length.' },
      { turn: 10, x: 10, y: 12, note: "Holds Devil's Den. Sharpshooters crawl in among the rocks." },
    ] },
    c_benning: { track: [
      { turn: 7, x: 4, y: 12, note: 'Second line.' },
      { turn: 8, x: 6, y: 12, note: 'Follows the Texans.' },
      { turn: 9, x: 8, y: 12, note: "Helps take Devil's Den." },
      { turn: 10, x: 9, y: 12, note: 'Stays there for the night.' },
    ] },
    c_kershaw: { track: [
      { turn: 7, x: 6, y: 11, note: 'Marched and countermarched for hours so as not to be seen.' },
      { turn: 8, x: 7, y: 11, note: 'Waits for its turn.' },
      { turn: 9, x: 9, y: 11, note: 'A mistaken order turns it away from the guns just as it is about to take them. Hundreds fall.' },
      { turn: 10, x: 9, y: 11, note: 'Wins the stony hill beside the Wheatfield.' },
    ] },
    c_barksdale: { track: [
      { turn: 7, x: 5, y: 10, note: 'Barksdale begs to be let loose.' },
      { turn: 8, x: 7, y: 10, note: 'Still waiting.' },
      { turn: 10, x: 9, y: 10, note: 'Smashes through the Peach Orchard and charges on for nearly a mile. Barksdale, white hair flying, is mortally wounded.' },
      { turn: 11, x: 6, y: 10, note: 'Pulled back.' },
    ] },
    c_alexander: { track: [
      { turn: 7, x: 5, y: 11, note: "Longstreet's best gunner is 28." },
      { turn: 8, x: 7, y: 12, note: 'Opens the attack.' },
      { turn: 10, x: 8, y: 10, note: 'Gallops into the captured Peach Orchard.' },
      { turn: 12, x: 8, y: 10, note: 'Told to judge when the guns have done enough. At last he writes to Pickett: "For God\'s sake come quick."' },
    ] },

    // ---- Confederate: Pickett ----
    c_garnett: { track: [
      { turn: 11, x: 5, y: 9, note: "Pickett's division is the last to arrive." },
      { turn: 12, x: 7, y: 9, note: 'Lies down behind the guns in the heat.' },
      { turn: 13, x: 10, y: 9, note: 'Garnett is too ill to walk, so he rides, an easy target. He is killed close to the wall.' },
      { turn: 14, x: 7, y: 9, note: 'More than half the division does not come back.' },
    ] },
    c_armistead: { track: [
      { turn: 11, x: 4, y: 9, note: "In the second line. Hancock, on the hill opposite, is one of Armistead's oldest friends." },
      { turn: 12, x: 6, y: 9, note: 'Waits behind Garnett.' },
      { turn: 13, x: 9, y: 9, note: 'Armistead leads the way over the stone wall with his hat on his sword, and is mortally wounded.' },
      { turn: 14, x: 6, y: 9, note: 'The survivors walk back.' },
    ] },
    c_kemper: { track: [
      { turn: 11, x: 5, y: 10, note: 'On the right of the division.' },
      { turn: 12, x: 7, y: 10, note: 'Loses men to Union shells before it even starts.' },
      { turn: 13, x: 10, y: 10, note: 'Stannard\'s Vermonters fire into its side. Kemper is badly wounded.' },
      { turn: 14, x: 7, y: 10, note: 'Back to the woods. Lee rides out to meet the men.' },
    ] },
  },
};
