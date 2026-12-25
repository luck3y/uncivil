// Where each unit really went at Antietam, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main source: Wikipedia's "Battle of Antietam" and its orders of battle, with
// well-known details about single units from general histories. The source
// follows divisions more closely than brigades, so tracks marked `uncertain`
// tell the division's story along a guessed path.

import type { ScenarioHistory } from '../engine/types';

export const ANTIETAM_HISTORY: ScenarioHistory = {
  times: ['5:30 AM', '6:30 AM', '7:15 AM', '8:00 AM', '9:00 AM', '9:30 AM', '10:30 AM', '12 noon', '1:00 PM', '2:00 PM', '3:00 PM', '3:40 PM', '4:30 PM', '5:30 PM'],
  // Ripley's men burned the Mumma farm at dawn.
  fires: [
    { turn: 2, x: 10, y: 6 },
  ],
  units: {
    u_2uss: { track: [
      { turn: 1, x: 8, y: 2, note: 'With Phelps\'s brigade, into the Cornfield beside the Iron Brigade.' },
      { turn: 4, x: 8, y: 0, note: 'Pulls back to the North Woods.' },
    ] },
    u_engineers: { uncertain: true, track: [
      { turn: 1, x: 17, y: 10, note: 'Spent yesterday cutting down the banks at the fords, so that guns can cross.' },
      { turn: 9, x: 16, y: 10, note: 'By the Middle Bridge.' },
    ] },
    u_signal: { track: [
      { turn: 1, x: 18, y: 8, note: 'A log tower on the ridge east of the creek. Reports every move the Confederates make, and in the afternoon tells Burnside: look out well on your left.' },
    ] },
    // ---- Union: First Corps ----
    u_gibbon: { track: [
      { turn: 1, x: 7, y: 2, note: "Marches down the Hagerstown Pike, past Miller's farm, toward the Cornfield." },
      { turn: 2, x: 7, y: 3, note: 'Fights on both sides of the pike, firing into the Cornfield and the West Woods.' },
      { turn: 3, x: 7, y: 2, note: "Driven back by the sudden charge of Hood's division." },
      { turn: 4, x: 7, y: 0, note: 'Withdraws to the North Woods with heavy losses. The First Corps is finished for the day.' },
    ] },
    u_patrick: { uncertain: true, track: [
      { turn: 1, x: 6, y: 1, note: 'Follows the Iron Brigade down the pike.' },
      { turn: 2, x: 6, y: 2, note: 'Crosses to the west side of the pike to cover the flank.' },
      { turn: 5, x: 6, y: 1, note: 'Falls back when the West Woods are lost.' },
    ] },
    u_duryee: { track: [
      { turn: 1, x: 10, y: 2, note: "First into the Cornfield. Trades volleys with Lawton's Georgians at close range." },
      { turn: 2, x: 10, y: 1, note: 'Pulls out after about half an hour, having lost around a third of its men.' },
      { turn: 3, x: 9, y: 0, note: 'Re-forms behind the North Woods.' },
    ] },
    u_hartsuff: { track: [
      { turn: 1, x: 11, y: 1, note: 'Delayed. Hartsuff is badly wounded before his brigade gets going.' },
      { turn: 2, x: 11, y: 3, note: 'Comes in late at the East Woods and the edge of the corn, and stands there alone.' },
      { turn: 3, x: 11, y: 2, note: 'Out of ammunition. The 12th Massachusetts has lost two men in three.' },
      { turn: 4, x: 13, y: 1, note: 'Withdraws.' },
    ] },
    u_magilton: { uncertain: true, track: [
      { turn: 1, x: 8, y: 1, note: "Waits in the North Woods with Meade's Pennsylvania Reserves." },
      { turn: 2, x: 9, y: 2, note: 'Sent to fill a gap behind the Cornfield.' },
      { turn: 3, x: 9, y: 3, note: 'Hit by Hood in the corn and pushed back.' },
      { turn: 4, x: 9, y: 1, note: 'Back to the North Woods. Meade takes over the corps after Hooker is wounded.' },
    ] },
    u_ambulance1: { uncertain: true, track: [
      { turn: 1, x: 9, y: 0, note: "Waits behind the First Corps. The barns and farmhouses along the road are already hospitals." },
      { turn: 5, x: 9, y: 1, note: "Goes back and forth to the cornfield. By the next day nearly all the Union wounded are off the field." },
    ] },
    u_campbell: { track: [
      { turn: 1, x: 8, y: 2, note: "Unlimbers by Miller's barn." },
      { turn: 3, x: 8, y: 2, note: 'Fires double canister into the Texans at a few yards. General Gibbon, an old gunner, helps aim a piece himself.' },
      { turn: 4, x: 7, y: 1, note: 'Pulls back after losing 40 men.' },
    ] },

    // ---- Union: Twelfth Corps ----
    u_crawford: { track: [
      { turn: 2, x: 12, y: 1, note: 'The Twelfth Corps comes down the Smoketown Road.' },
      { turn: 3, x: 12, y: 3, note: 'Goes into the East Woods. General Mansfield is mortally wounded here, placing the new regiments.' },
      { turn: 4, x: 12, y: 4, note: 'Clears the East Woods. Crawford is wounded.' },
      { turn: 6, x: 13, y: 3, note: 'Pulled back to rest.' },
    ] },
    u_gordon: { track: [
      { turn: 2, x: 11, y: 1, note: 'Follows Crawford.' },
      { turn: 3, x: 10, y: 3, note: 'Comes into line at the Cornfield as Hood is driven out.' },
      { turn: 4, x: 10, y: 4, note: 'Holds the Cornfield, now trampled flat.' },
      { turn: 6, x: 10, y: 3, note: 'Out of the main fight for the rest of the day.' },
    ] },
    u_tyndale: { track: [
      { turn: 3, x: 13, y: 2, note: "Part of Greene's division." },
      { turn: 4, x: 13, y: 5, note: 'Passes through the East Woods, driving the Confederates ahead of it.' },
      { turn: 5, x: 10, y: 5, note: 'Pushes toward the Dunker Church.' },
      { turn: 6, x: 8, y: 6, note: 'Reaches the rise by the church and beats off counterattacks.' },
      { turn: 7, x: 7, y: 6, note: 'Holds a corner of the West Woods, the deepest the Union gets there.' },
      { turn: 8, x: 9, y: 5, note: 'Nobody comes to help, and the division is driven out. Tyndale is shot in the head but survives.' },
      { turn: 9, x: 11, y: 4, note: 'Goes to the rear.' },
    ] },

    // ---- Union: Second Corps ----
    u_gorman: { track: [
      { turn: 3, x: 15, y: 3, note: "Sedgwick's division crosses the Antietam, with old General Sumner riding in front." },
      { turn: 4, x: 12, y: 3, note: 'Through the East Woods.' },
      { turn: 5, x: 9, y: 3, note: 'Crosses the Cornfield over the dead and wounded.' },
      { turn: 6, x: 6, y: 3, note: "Enters the West Woods and is struck in front, flank and rear. Sedgwick's division loses over 2,200 men in less than half an hour." },
      { turn: 7, x: 8, y: 2, note: "The survivors rally near Miller's farm." },
    ] },
    u_dana: { track: [
      { turn: 3, x: 16, y: 3, note: "Second line of Sedgwick's division." },
      { turn: 4, x: 13, y: 3, note: 'Through the East Woods, close behind Gorman.' },
      { turn: 5, x: 10, y: 3, note: 'Over the Cornfield. The lines are so close together that the rear ones cannot fire.' },
      { turn: 6, x: 7, y: 3, note: 'Hit from the left and behind. Dana is wounded, and so is Sedgwick, three times.' },
      { turn: 7, x: 9, y: 2, note: 'Streams back to the north.' },
    ] },
    u_weber: { track: [
      { turn: 5, x: 15, y: 6, note: "French's division loses sight of Sedgwick and turns south." },
      { turn: 6, x: 12, y: 6, note: 'Passes the Roulette farm, where a shell upsets the beehives among the new recruits.' },
      { turn: 7, x: 11, y: 7, note: 'First to attack the sunken road. The opening volley cuts down most of the front rank, and Weber is badly wounded.' },
      { turn: 9, x: 11, y: 7, note: 'Hangs on at the crest of the ridge.' },
    ] },
    u_kimball: { track: [
      { turn: 5, x: 17, y: 6, note: "French's third brigade, all the way at the back." },
      { turn: 6, x: 15, y: 6, note: 'Over the creek.' },
      { turn: 7, x: 12, y: 6, note: 'Moves up through the wreck of the first two attacks.' },
      { turn: 8, x: 12, y: 7, note: "French's men have lost 1,750 in under an hour." },
    ] },
    u_meagher: { track: [
      { turn: 5, x: 16, y: 7, note: "Richardson's division wades the creek." },
      { turn: 6, x: 14, y: 7, note: 'The Irish Brigade kneels for a blessing from Father Corby, then goes forward under green flags.' },
      { turn: 7, x: 13, y: 8, note: 'Charges the sunken road and is stopped a few yards short. More than 500 men fall.' },
      { turn: 8, x: 14, y: 7, note: 'Out of ammunition, it changes places with Caldwell. Meagher has been hurt in a fall from his horse.' },
    ] },
    u_caldwell: { track: [
      { turn: 5, x: 17, y: 7, note: "Second in Richardson's column." },
      { turn: 6, x: 15, y: 7, note: 'Over the creek.' },
      { turn: 7, x: 14, y: 8, note: 'Takes over from the Irish Brigade.' },
      { turn: 8, x: 13, y: 9, note: 'Works round the end of the road. Col. Barlow gets two regiments where they can fire along its whole length.' },
      { turn: 9, x: 12, y: 8, note: "The sunken road is taken and Lee's center is open. Richardson is mortally wounded, and nobody orders the next attack." },
    ] },
    u_irwin: { track: [
      { turn: 8, x: 15, y: 3, note: 'The Sixth Corps has just marched in from the south.' },
      { turn: 9, x: 12, y: 3, note: 'Sent to steady the line by the East Woods.' },
      { turn: 10, x: 11, y: 5, note: 'Retakes the high ground that Greene had lost. Sumner forbids any bigger attack.' },
    ] },

    // ---- Union: Ninth Corps ----
    u_nagle: { track: [
      { turn: 1, x: 16, y: 12, note: 'Waits behind the hills near the lower bridge. Orders to attack come only at about 10:00.' },
      { turn: 6, x: 15, y: 12, note: 'Two of its regiments charge along the creek road toward the bridge and are shot down from the bluff.' },
      { turn: 8, x: 15, y: 13, note: 'Gives covering fire from the hillside.' },
      { turn: 10, x: 14, y: 12, note: 'Crosses the bridge.' },
    ] },
    u_ferrero: { track: [
      { turn: 1, x: 17, y: 12, note: 'In reserve.' },
      { turn: 8, x: 15, y: 12, note: 'The 51st New York and 51st Pennsylvania line up for the next try. Ferrero has promised the Pennsylvanians their whiskey ration back.' },
      { turn: 9, x: 14, y: 12, note: "They run straight down the hill and take the bridge. It is Burnside's Bridge from now on." },
      { turn: 10, x: 13, y: 12, note: 'Holds the far bank, out of ammunition, while others take two hours to cross.' },
    ] },
    u_christ: { uncertain: true, track: [
      { turn: 1, x: 18, y: 12, note: "In reserve with Willcox's division." },
      { turn: 9, x: 16, y: 12, note: 'Called forward.' },
      { turn: 10, x: 15, y: 12, note: 'Waits its turn at the narrow bridge.' },
      { turn: 11, x: 12, y: 12, note: 'Advances toward Sharpsburg beside the bridge road.' },
      { turn: 12, x: 9, y: 12, note: 'Reaches the edge of town.' },
      { turn: 13, x: 12, y: 12, note: 'Called back because the left of the corps has given way.' },
    ] },
    u_fairchild: { track: [
      { turn: 1, x: 16, y: 13, note: 'Part of Rodman\'s division, which is to find a ford below the bridge.' },
      { turn: 7, x: 15, y: 14, note: "The ford the engineers chose turns out to be useless, and the division marches on downstream." },
      { turn: 9, x: 13, y: 14, note: "Wades across at Snavely's Ford, on the flank of the bridge's defenders." },
      { turn: 10, x: 11, y: 13, note: 'Lines up for the advance.' },
      { turn: 11, x: 10, y: 12, note: 'Climbs the open slope under fire from twelve guns.' },
      { turn: 12, x: 8, y: 12, note: 'The 9th New York breaks the last line in front of Sharpsburg. The streets are full of retreating men.' },
      { turn: 13, x: 11, y: 12, note: 'Ordered back, very unwillingly.' },
    ] },
    u_harland: { track: [
      { turn: 1, x: 17, y: 13, note: "The other brigade of Rodman's division." },
      { turn: 7, x: 16, y: 14, note: 'Marches downstream, looking for the ford.' },
      { turn: 9, x: 14, y: 14, note: 'Waits to cross behind Fairchild.' },
      { turn: 10, x: 13, y: 14, note: "Across Snavely's Ford." },
      { turn: 11, x: 11, y: 14, note: 'Holds the far left of the whole army.' },
      { turn: 12, x: 10, y: 13, note: "Struck in a cornfield by A. P. Hill's men, some of them in captured blue coats. Rodman is mortally wounded." },
      { turn: 13, x: 12, y: 13, note: 'Breaks and runs for the creek. Some of these men have been soldiers for three weeks.' },
    ] },
    u_benjamin: { uncertain: true, track: [
      { turn: 1, x: 17, y: 11, note: 'Long-range guns on the hills above the bridge.' },
      { turn: 9, x: 16, y: 11, note: 'Covers the crossing.' },
    ] },
    u_taft: { track: [
      { turn: 1, x: 18, y: 9, note: 'Twenty-pounder guns beyond the creek, which shell the Confederate line from a distance all day.' },
    ] },
    u_farnsworth: { uncertain: true, track: [
      { turn: 1, x: 18, y: 10, note: 'McClellan keeps his cavalry massed in the center, where it can do very little.' },
      { turn: 9, x: 16, y: 10, note: 'Some of it goes over the Middle Bridge with horse artillery.' },
      { turn: 10, x: 14, y: 10, note: 'Skirmishes along the Boonsboro Pike toward Cemetery Hill.' },
    ] },

    // ---- Confederate: Jackson ----
    c_douglass: { track: [
      { turn: 1, x: 9, y: 4, note: "Lawton's old brigade lies south of the corn and fires when the bayonets show above it." },
      { turn: 2, x: 9, y: 5, note: 'Nearly half the brigade is down. Col. Douglass, hit again and again, is killed.' },
      { turn: 3, x: 7, y: 6, note: 'Falls back past the Dunker Church. General Lawton is wounded.' },
      { turn: 4, x: 6, y: 8, note: 'Out of the fight.' },
    ] },
    c_walker: { track: [
      { turn: 1, x: 11, y: 5, note: "Trimble's brigade holds the right of Jackson's line, by the East Woods." },
      { turn: 2, x: 10, y: 6, note: 'Bent back toward the burning Mumma farm. Col. Walker is wounded.' },
      { turn: 3, x: 9, y: 7, note: 'Relieved by Hood.' },
      { turn: 4, x: 8, y: 9, note: 'Goes to the rear.' },
    ] },
    c_hays: { track: [
      { turn: 1, x: 10, y: 4, note: 'The Louisiana Tigers charge into the Cornfield and drive the Union line back to the East Woods.' },
      { turn: 2, x: 8, y: 5, note: 'Cut down by artillery. 323 of its 500 men are lost.' },
      { turn: 3, x: 6, y: 6, note: 'What is left falls back to the West Woods.' },
      { turn: 4, x: 5, y: 8, note: 'Out of the fight.' },
    ] },
    c_early: { track: [
      { turn: 1, x: 3, y: 3, note: "Protects Stuart's guns on Nicodemus Heights." },
      { turn: 4, x: 4, y: 5, note: 'Called back as Jackson\'s line thins out. Early takes over the division.' },
      { turn: 5, x: 5, y: 4, note: 'Holds the West Woods almost alone until help comes.' },
      { turn: 6, x: 5, y: 4, note: "Joins the counterattack that wrecks Sedgwick's division." },
    ] },
    c_grigsby: { track: [
      { turn: 1, x: 6, y: 4, note: 'The Stonewall Brigade, down to about 250 men, holds the line west of the pike.' },
      { turn: 2, x: 6, y: 5, note: 'Pushed back into the West Woods.' },
      { turn: 6, x: 6, y: 5, note: 'Grigsby keeps a few hundred men together at the edge of the woods, and they hold.' },
    ] },
    c_starke: { track: [
      { turn: 1, x: 5, y: 4, note: 'In the second line, in the West Woods.' },
      { turn: 2, x: 6, y: 3, note: 'Charges to the fence along the pike and fires on the Iron Brigade from a few yards away. Starke is hit three times and dies.' },
      { turn: 3, x: 5, y: 5, note: 'Back into the woods.' },
    ] },
    c_wofford: { track: [
      { turn: 1, x: 6, y: 6, note: "Behind the Dunker Church, cooking breakfast." },
      { turn: 2, x: 7, y: 5, note: "Hood's division is called out. The men leave their food on the fire." },
      { turn: 3, x: 8, y: 4, note: 'Sweeps through the Cornfield. The 1st Texas goes too far and loses over 80 percent of its men.' },
      { turn: 4, x: 7, y: 6, note: 'Falls back to the church.' },
      { turn: 5, x: 5, y: 7, note: 'Hood tells Lee that his division is dead on the field.' },
    ] },
    c_law: { track: [
      { turn: 1, x: 5, y: 6, note: 'Behind the Dunker Church.' },
      { turn: 2, x: 8, y: 6, note: 'Moves out beside the Texans.' },
      { turn: 3, x: 9, y: 4, note: 'Attacks through the right of the Cornfield toward the East Woods.' },
      { turn: 4, x: 9, y: 6, note: 'Runs short of ammunition and falls back.' },
      { turn: 5, x: 7, y: 7, note: 'Withdraws behind the church.' },
      { turn: 6, x: 6, y: 7, note: 'The division has lost about 60 percent.' },
    ] },
    c_pelham: { track: [
      { turn: 1, x: 4, y: 2, note: 'Guns on Nicodemus Heights rake the Union attack from the side.' },
      { turn: 5, x: 4, y: 4, note: 'Moves closer to fire on the troops around the West Woods.' },
    ] },
    c_flee: { uncertain: true, track: [
      { turn: 1, x: 3, y: 2, note: "Stuart's cavalry fills the gap between Jackson and the Potomac." },
      { turn: 5, x: 3, y: 4, note: 'Guards the flank by the river.' },
    ] },
    c_sdlee: { track: [
      { turn: 1, x: 8, y: 7, note: 'On the rise opposite the Dunker Church, under fire from two sides. Lee later calls it artillery hell.' },
      { turn: 4, x: 8, y: 10, note: 'Driven off by Greene, refits near Sharpsburg.' },
      { turn: 11, x: 8, y: 10, note: 'Back in action near Cemetery Hill against Burnside.' },
    ] },

    // ---- Confederate: D. H. Hill ----
    c_ripley: { track: [
      { turn: 1, x: 9, y: 6, note: 'Sets fire to the Mumma house so that Union sharpshooters cannot use it.' },
      { turn: 2, x: 10, y: 5, note: 'Goes in to support Hood. Ripley is hit in the throat, but comes back after having it dressed.' },
      { turn: 4, x: 9, y: 7, note: 'Pulls back.' },
      { turn: 5, x: 8, y: 8, note: 'Near the western end of the sunken road.' },
      { turn: 8, x: 7, y: 9, note: 'Falls back toward town.' },
    ] },
    c_rodes: { track: [
      { turn: 1, x: 10, y: 8, note: 'Waits along the sunken road.' },
      { turn: 6, x: 10, y: 8, note: 'Piles up fence rails and gets ready. Col. Gordon promises Lee they will hold until the sun goes down.' },
      { turn: 7, x: 10, y: 8, note: 'Beats off one attack after another. Gordon is hit five times.' },
      { turn: 8, x: 9, y: 9, note: 'An order is misunderstood, and the whole brigade turns about and leaves the road.' },
    ] },
    c_gbanderson: { track: [
      { turn: 1, x: 12, y: 8, note: 'Waits along the sunken road.' },
      { turn: 6, x: 12, y: 8, note: 'Fires its first volley into the Union line at close range.' },
      { turn: 8, x: 12, y: 10, note: 'Caught by fire along the length of the road. Anderson is hit in the foot and later dies of it.' },
      { turn: 9, x: 10, y: 10, note: 'Scraps of regiments gather on the Boonsboro Pike. D. H. Hill leads some of them with a musket in his hands.' },
    ] },

    // ---- Confederate: Longstreet ----
    c_gtanderson: { track: [
      { turn: 1, x: 8, y: 10, note: 'In reserve by Sharpsburg.' },
      { turn: 3, x: 7, y: 8, note: 'Sent from the right to help Jackson.' },
      { turn: 4, x: 6, y: 7, note: 'Moves up behind the West Woods.' },
      { turn: 5, x: 6, y: 6, note: "Joins McLaws's counterattack." },
    ] },
    c_drayton: { uncertain: true, track: [
      { turn: 1, x: 9, y: 11, note: 'South of Sharpsburg. The division has fewer than 3,000 men for a mile of front.' },
      { turn: 11, x: 9, y: 10, note: 'Pushed back into the edge of the town.' },
      { turn: 13, x: 9, y: 11, note: 'Returns as A. P. Hill turns the tide.' },
    ] },
    c_kemper: { uncertain: true, track: [
      { turn: 1, x: 8, y: 12, note: 'South of Sharpsburg. One of its regiments, the 17th Virginia, has 55 men.' },
      { turn: 11, x: 7, y: 11, note: "Broken by Fairchild's charge." },
      { turn: 13, x: 8, y: 12, note: 'Back in its old line.' },
    ] },
    c_walton: { track: [
      { turn: 1, x: 8, y: 11, note: 'New Orleans gunners on Cemetery Hill, trading fire with the big guns over the creek.' },
    ] },
    c_toombs: { track: [
      { turn: 1, x: 13, y: 12, note: 'About 400 Georgians on the bluff above the lower bridge.' },
      { turn: 6, x: 13, y: 12, note: 'Stops the first rush at the bridge, and then a second.' },
      { turn: 9, x: 11, y: 11, note: 'Short of ammunition and with the enemy at the ford behind them, the Georgians leave. They have held a whole corps for three hours.' },
      { turn: 11, x: 10, y: 11, note: 'Forms again near the town.' },
      { turn: 13, x: 10, y: 12, note: "Joins A. P. Hill's counterattack. Toombs is wounded in the hand that night." },
    ] },
    c_ransom: { track: [
      { turn: 1, x: 12, y: 14, note: "Walker's division watches Snavely's Ford." },
      { turn: 4, x: 9, y: 14, note: 'Lee strips his right to save his left.' },
      { turn: 5, x: 7, y: 13, note: 'Hurries north through Sharpsburg.' },
      { turn: 6, x: 7, y: 10, note: 'Through the town.' },
      { turn: 7, x: 7, y: 7, note: 'Into the West Woods.' },
      { turn: 8, x: 7, y: 6, note: 'Drives Greene away from the Dunker Church.' },
    ] },
    c_barksdale: { track: [
      { turn: 4, x: 4, y: 7, note: "McLaws's division has marched all night from Harpers Ferry." },
      { turn: 5, x: 4, y: 5, note: 'Comes up behind the West Woods.' },
      { turn: 6, x: 5, y: 3, note: "Strikes Sedgwick's open flank." },
      { turn: 7, x: 6, y: 4, note: 'Holds the West Woods for the rest of the day.' },
    ] },
    c_kershaw: { track: [
      { turn: 4, x: 4, y: 8, note: "Arrives with McLaws." },
      { turn: 5, x: 4, y: 6, note: 'Forms for the counterattack.' },
      { turn: 6, x: 5, y: 6, note: 'Charges toward the Dunker Church and is stopped by the Union guns.' },
    ] },
    c_wright: { track: [
      { turn: 6, x: 9, y: 9, note: "R. H. Anderson's division arrives to back up D. H. Hill. Anderson is wounded at once." },
      { turn: 7, x: 11, y: 8, note: 'Crowds into the sunken road. Wright is wounded.' },
      { turn: 8, x: 11, y: 10, note: 'Driven out as the line collapses.' },
    ] },
    c_gregg: { track: [
      { turn: 10, x: 5, y: 11, note: "A. P. Hill's division crosses the Potomac after marching 17 miles from Harpers Ferry. Hill wears his red battle shirt." },
      { turn: 11, x: 7, y: 12, note: 'Straight into line south of the town.' },
      { turn: 12, x: 9, y: 13, note: "Hits Rodman's open flank in the tall corn." },
      { turn: 13, x: 10, y: 13, note: 'Drives Burnside back toward the bridge. The battle is over.' },
    ] },
    c_archer: { track: [
      { turn: 10, x: 4, y: 11, note: "Second in A. P. Hill's column. Archer is so ill that he came part of the way in an ambulance." },
      { turn: 11, x: 6, y: 12, note: 'Follows Gregg.' },
      { turn: 12, x: 8, y: 13, note: 'Moves up to counterattack.' },
      { turn: 13, x: 9, y: 12, note: "Retakes the guns lost in front of the town. General Branch, commanding the brigade next to it, is killed." },
    ] },
  },
};
