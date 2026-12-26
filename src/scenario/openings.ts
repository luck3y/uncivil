// The short animated scenes that open each campaign: what has happened, and who is on the road. ui/interlude.ts plays them.
//
// The captions are a narrator's, and what they tell is meant to be true. Nobody's words are quoted here except Longstreet's
// about Grant, Grant's entry in the register of Willard's Hotel, and the nicknames "Tom Fool" and "cheese box on a raft",
// all of which are on record.

import type { Side, UnitType } from '../engine/types';

/** Where a scene is set: the pictures in assets/scenes/story-*.png. */
export type Place = 'camp' | 'road' | 'river' | 'bluff' | 'mountains' | 'burning' | 'winter' | 'trenches' | 'harbor' | 'valley' | 'prairie' | 'richmond';

/** Who goes by: the walking figures, or any kind of unit in one of its poses. `null` leaves a gap. */
export type Extra = `${Side}-march` | `${Side}-rider` | 'union-monitor' | `${Side}-colors` | `${Side}-${UnitType}` | null;

export interface Column {
  who: Extra[];
  /** 1 goes right, -1 left, 0 stands still. */
  way: 1 | -1 | 0;
  /** Picture pixels a second. */
  speed?: number;
  /** Pixels between one and the next. */
  gap?: number;
  /** The line they walk on, in the picture. */
  y?: number;
  /** Where the first stands, for those who stand still. */
  x?: number;
}

export interface Shot {
  place: Place;
  text: string;
  columns: Column[];
  /** Added over the picture. `guns` flash in the distance, `chimneys` smoke. */
  with?: ('snow' | 'rain' | 'guns' | 'fire' | 'chimneys' | 'night')[];
}

const foot = (side: Side, way: 1 | -1, n = 9, tail: Extra[] = []): Column => ({
  who: [`${side}-colors`, ...Array.from({ length: n }, (): Extra => `${side}-march`), null, ...tail],
  way,
});
const horse = (side: Side, way: 1 | -1, n = 5): Column => ({ who: [...Array.from({ length: n }, (): Extra => `${side}-rider`), null, null], way, speed: 46 });
const train = (side: Side, way: 1 | -1, kind: UnitType = 'wagon', n = 4): Column => ({ who: Array.from({ length: n }, (): Extra => `${side}-${kind}`), way, speed: 16 });
// the Union's gunboats here are seagoing, with masts: for the coast and for Farragut, not for the rivers inland
const boats = (side: Side, way: 1 | -1, ...kinds: ('ironclad' | 'gunboat')[]): Column => ({ who: kinds.map((k): Extra => `${side}-${k}`), way, gap: 146, speed: 11, y: 166 });
const stand = (x: number, gap: number, ...who: Extra[]): Column => ({ who, way: 0, x, gap });

export const OPENINGS: Record<string, Shot[]> = {
  'potomac-1': [
    { place: 'harbor', text: 'Charleston harbor, April 1861. Seven states have left the Union, to keep slavery safe from Abraham Lincoln. Fort Sumter has not left. It has food for a few more days.', columns: [] },
    { place: 'camp', text: 'If it does come to war, hardly anybody in Washington expects it to last the summer. The dome of the Capitol is not finished either.', columns: [foot('union', 1, 6), stand(48, 30, 'union-engineer', 'union-infantry')], with: ['chimneys'] },
    { place: 'road', text: 'The army that is to march to Richmond does not exist yet. It has to be made out of clerks, farmers, and a great many brass bands.', columns: [foot('union', -1, 10, ['union-artillery', null])] },
  ],
  'tennessee-1': [
    { place: 'river', text: 'Winter, 1862. In the West the best roads are rivers, and two of them run straight into the Confederacy.', columns: [boats('union', 1, 'ironclad', 'ironclad')] },
    { place: 'river', text: 'James Eads has built ironclads for them, in a few months, for a navy that never thought it would need to fight on a river.', columns: [boats('union', 1, 'ironclad', 'ironclad', 'ironclad', 'ironclad')], with: ['rain'] },
    { place: 'winter', text: 'A quiet general named Ulysses Grant asks for leave to go along. Before the war he was a clerk in his father\'s leather store.', columns: [foot('union', 1, 9)], with: ['snow', 'chimneys'] },
  ],
  'potomac-2': [
    { place: 'road', text: 'After Second Bull Run the army walks back to Washington in the rain. President Lincoln gives it to General George McClellan again, because the men will still cheer for him.', columns: [foot('union', 1, 6, ['union-ambulance', null])], with: ['rain'] },
    { place: 'valley', text: 'In September 1862 General Lee\'s army crosses the Potomac into Maryland. The bands play "Maryland, My Maryland". Maryland mostly stays indoors.', columns: [foot('confederate', -1, 10)] },
    { place: 'road', text: 'Near Frederick, Maryland, a Union soldier finds three cigars in the grass, wrapped in a lost copy of General Lee\'s orders. They show that Lee has split up his army. If General McClellan is quick, he can beat it one piece at a time.', columns: [stand(60, 30, 'union-infantry', 'union-infantry'), horse('union', 1, 1)] },
  ],
  'tennessee-2': [
    { place: 'bluff', text: 'Only one stretch of the Mississippi is left to the Confederacy, and from high up on its bluffs Vicksburg looks down on all of it.', columns: [boats('union', -1, 'ironclad', 'ironclad')], with: ['guns'] },
    { place: 'road', text: 'First there are the railroads. Two of them cross at Corinth, and General Sterling Price and General Earl Van Dorn are on their way to take them back.', columns: [foot('confederate', 1, 8, ['confederate-artillery', null])] },
    { place: 'river', text: 'Then General Grant will try to reach Vicksburg by canal, by swamp and by bayou. None of that is going to work. After that he will think of something else.', columns: [boats('union', -1, 'ironclad', 'ironclad', 'ironclad')], with: ['rain'] },
  ],
  cumberland: [
    { place: 'road', text: 'Autumn, 1862. General Braxton Bragg has marched into Kentucky, with wagonloads of spare rifles for the Kentuckians who are sure to join him.', columns: [foot('confederate', 1, 5, ['confederate-wagon', null, 'confederate-wagon', null])] },
    { place: 'road', text: 'Hardly any do. The Union army has raced him to Louisville, got there first, and turned around to look for him.', columns: [foot('union', -1, 10)] },
    { place: 'mountains', text: 'Beyond Kentucky is Tennessee, and at the far end of Tennessee is Chattanooga, the gate to Georgia. Getting there will take this army a year.', columns: [train('union', 1, 'wagon', 4)] },
  ],
  sherman: [
    { place: 'mountains', text: 'Spring, 1864. General Grant has gone east to face General Lee, and has left the West to his friend General William Sherman.', columns: [foot('union', 1, 9)] },
    { place: 'road', text: 'General Sherman has worked out what his armies need: 130 railroad cars of supplies a day. All of it must come down a single track.', columns: [train('union', 1, 'wagon', 6)] },
    { place: 'road', text: 'At the other end of the track is Atlanta, where the railroads of the South meet. In between is General Joseph Johnston, who is very good at being in between.', columns: [foot('confederate', -1, 9, ['confederate-artillery', null])] },
  ],
  'potomac-3': [
    { place: 'camp', text: 'March, 1864. A man in a worn coat signs in at Willard\'s Hotel in Washington: "U. S. Grant and son, Galena, Illinois." The clerk suddenly finds a better room.', columns: [stand(70, 34, 'union-infantry', 'union-signal')], with: ['chimneys'] },
    { place: 'winter', text: 'General Grant commands all the Union armies now, and will make his camp with the Army of the Potomac. For three years it has fought General Lee, and gone home afterwards.', columns: [horse('union', -1, 4)], with: ['chimneys', 'snow'] },
    { place: 'road', text: 'In May it crosses the Rapidan River, in Virginia, again. Nobody has told the men yet that this time they are not going home.', columns: [foot('union', -1, 11)], with: ['night'] },
  ],
  valley: [
    { place: 'valley', text: 'The Shenandoah Valley feeds General Lee\'s army, and it lies between its mountains like a road that somebody has pointed at Washington.', columns: [train('confederate', 1, 'wagon', 3)] },
    { place: 'valley', text: 'General Stonewall Jackson is in it. He used to be a professor here, and his students found him dull. That is about to change.', columns: [foot('confederate', 1, 10)] },
    { place: 'road', text: 'The Union will send one general after another up the Valley. Most of them will come back down it, faster.', columns: [foot('union', -1, 7), horse('union', 1, 2)] },
  ],
  navy: [
    { place: 'harbor', text: 'In April 1861 President Lincoln orders the whole Southern coast closed, some 3,500 miles of it. The navy has about forty ships ready to do it.', columns: [boats('union', 1, 'gunboat', 'gunboat')] },
    { place: 'harbor', text: 'At Norfolk the Confederates have raised a burned frigate from the bottom, and are covering it with iron.', columns: [boats('confederate', 1, 'ironclad')], with: ['night'] },
    { place: 'harbor', text: 'In Brooklyn John Ericsson is building the answer. People will say that it looks like a cheese box on a raft.', columns: [{ ...boats('union', -1), who: ['union-monitor'] }], with: ['rain'] },
  ],
  'far-west': [
    { place: 'prairie', text: 'Missouri, 1861. The state sends men to both armies, and will end up with two governments, one for each side.', columns: [foot('union', 1, 5), { ...foot('confederate', 1, 3), y: 172 }] },
    { place: 'winter', text: 'In Arkansas the armies are small, the roads are bad, and everything that anybody needs is on the other side of the mountains.', columns: [train('union', -1, 'wagon', 3)], with: ['snow'] },
    { place: 'prairie', text: 'And far out in New Mexico, volunteers from Colorado will walk four hundred miles in thirteen days, to be in time for a battle.', columns: [foot('union', -1, 11)] },
  ],
  'virginia-1': [
    { place: 'richmond', text: 'Richmond, summer of 1861. It is the new capital of the Confederacy, about a hundred miles from the capital of the Union. That is not very far.', columns: [foot('confederate', 1, 9)], with: ['chimneys'] },
    { place: 'road', text: 'The regiments have homemade uniforms in every color, and boast that any one of them can beat ten Yankees. The Yankees are coming to see about that.', columns: [foot('confederate', 1, 8, ['confederate-artillery', null])] },
    { place: 'richmond', text: 'General Robert E. Lee has no army of his own. He gives advice in an office, and the newspapers do not think much of him.', columns: [stand(150, 34, 'confederate-infantry'), horse('confederate', -1, 1)], with: ['night'] },
  ],
  'confederate-tennessee-1': [
    { place: 'mountains', text: 'General Albert Sidney Johnston has to hold a border of four hundred miles, from the mountains to the Mississippi, with not half the men that it needs.', columns: [foot('confederate', 1, 6)] },
    { place: 'winter', text: 'Some of the men have shotguns. Some have flintlocks that their grandfathers carried.', columns: [stand(60, 36, 'confederate-infantry', 'confederate-infantry', null, 'confederate-infantry'), foot('confederate', 1, 4)], with: ['snow', 'chimneys'] },
    { place: 'river', text: 'Two forts guard the rivers behind him, and one of those was built where the river floods. The gunboats are already on their way.', columns: [boats('union', -1, 'ironclad', 'ironclad', 'ironclad')], with: ['rain'] },
  ],
  'mississippi-1': [
    { place: 'river', text: 'The Mississippi is the great road of the South. If it is lost, the Confederacy is cut in two.', columns: [boats('confederate', -1, 'gunboat', 'gunboat')] },
    { place: 'river', text: 'At New Orleans and Memphis, shipyards are hammering together ironclads out of railroad iron, green wood, and any engines they can find.', columns: [boats('confederate', 1, 'ironclad')], with: ['night'] },
    { place: 'harbor', text: 'The Union\'s ironclads are coming down the river. And up it, from the sea, comes David Farragut, who lived in New Orleans as a boy.', columns: [boats('union', 1, 'gunboat', 'gunboat', 'gunboat')] },
  ],
  'virginia-2': [
    { place: 'road', text: 'September, 1862. General Lee\'s army is going north. Thousands of the men have no shoes, and they have been living on green corn and apples.', columns: [foot('confederate', 1, 11)] },
    { place: 'valley', text: 'General Lee hopes that Maryland will rise, that Europe will take notice, and that General McClellan will be slow. The last is the safest bet.', columns: [foot('confederate', 1, 6, ['confederate-artillery', null, 'confederate-artillery', null])] },
    { place: 'camp', text: 'He has written out his plan, and sent a copy to each of his generals. One copy will not get there.', columns: [horse('union', 1, 2), { ...stand(60, 34, 'union-signal'), y: 172 }] },
  ],
  'mississippi-2': [
    { place: 'bluff', text: 'Summer, 1862. Two Union fleets have met below the bluffs of Vicksburg, shot at it for weeks, and gone away again. The town is rather proud of itself.', columns: [boats('union', 1, 'gunboat', 'gunboat', 'ironclad')], with: ['guns'] },
    { place: 'road', text: 'To keep it safe, somebody has to win back Corinth, where two railroads cross. General Earl Van Dorn and General Sterling Price mean to try.', columns: [foot('confederate', 1, 9)] },
    { place: 'bluff', text: 'In October a new general comes to hold the river. General John Pemberton was born in Philadelphia, and everybody mentions it.', columns: [], with: ['rain'] },
  ],
  'confederate-tennessee-2': [
    { place: 'mountains', text: 'September, 1863. General Bragg has left Chattanooga without a battle, and the enemy is coming through the mountains after him, in three separate pieces.', columns: [foot('union', -1, 9)] },
    { place: 'road', text: 'And help is coming: General Longstreet and his men, all the way from Virginia, some nine hundred miles on railroads that are falling apart.', columns: [foot('confederate', -1, 10)] },
    { place: 'mountains', text: 'For once General Bragg will have more men than the other side. Beyond the ridge there is a creek called Chickamauga.', columns: [foot('confederate', -1, 6, ['confederate-artillery', null])], with: ['guns', 'night'] },
  ],
  'confederate-tennessee-3': [
    { place: 'road', text: 'August, 1864. Atlanta has held out all summer. Now General Sherman\'s army is marching around it, to cut the last railroad that feeds it.', columns: [foot('union', -1, 10)] },
    { place: 'burning', text: 'If that is lost, the army has to leave by night, and to blow up its own ammunition trains before it goes.', columns: [foot('confederate', 1, 7)], with: ['fire', 'night'] },
    { place: 'winter', text: 'After that General John Bell Hood means to go north, to Tennessee, with winter coming on. The war has cost him a leg and the use of an arm, but none of his confidence.', columns: [foot('confederate', 1, 8, ['confederate-wagon', null])], with: ['snow'] },
  ],
  'virginia-3': [
    { place: 'winter', text: 'Winter on the Rapidan River in Virginia, 1864. General Lee\'s men are living on a little corn meal and a little bacon, and some days only on the corn meal.', columns: [stand(64, 40, 'confederate-infantry', 'confederate-infantry', null, null, 'confederate-sharpshooter')], with: ['snow', 'chimneys'] },
    { place: 'camp', text: 'There is a new general across the river. General Longstreet, an old friend of his, says that he "will fight us every day and every hour till the end of this war."', columns: [horse('union', 1, 3)] },
    { place: 'road', text: 'In May the whole Union army starts over the river, about 120,000 men. The woods on this side are called the Wilderness.', columns: [foot('union', -1, 11), { ...foot('union', -1, 11), y: 172 }] },
  ],
  'confederate-valley': [
    { place: 'valley', text: 'The Shenandoah Valley is full of wheat and horses, with mountains on both sides to hide behind. At its far end is the way to Washington.', columns: [horse('confederate', 1, 4)] },
    { place: 'valley', text: 'General Thomas Jackson taught at Lexington, in this valley, for ten years. His students called him Tom Fool. Since Bull Run people call him something else.', columns: [foot('confederate', 1, 9)] },
    { place: 'road', text: 'He has a few thousand men, and is to keep as many Yankees busy as he can, so that they do not go to Richmond.', columns: [foot('confederate', 1, 11)], with: ['rain'] },
  ],
  'confederate-coast': [
    { place: 'harbor', text: 'Norfolk, March 1862. The war began in a harbor, at Fort Sumter, a year ago. Now a ship covered in iron is about to leave another one, and nobody knows whether she can steer.', columns: [boats('confederate', 1, 'ironclad')], with: ['night'] },
    { place: 'harbor', text: 'From Virginia to Texas there are some 3,500 miles of coast. The Union has a navy to close them, and is buying anything that floats.', columns: [boats('union', -1, 'gunboat', 'gunboat', 'gunboat')] },
    { place: 'harbor', text: 'The Confederacy has hardly a ship. It will have to do with sand, with torpedoes, and with iron taken from its own railroads.', columns: [boats('confederate', 1, 'ironclad')], with: ['rain'] },
  ],
  'confederate-far-west': [
    { place: 'prairie', text: 'General Sterling Price was once governor of Missouri, and was against leaving the Union. Now he leads the Missourians who are fighting it.', columns: [foot('confederate', 1, 8)] },
    { place: 'prairie', text: 'About two thousand of his men have no guns at all. They come along anyway, in case somebody else puts one down.', columns: [{ who: ['confederate-civilian', 'confederate-civilian', 'confederate-civilian', null, 'confederate-civilian', 'confederate-civilian', null, 'confederate-wagon', null], way: 1 }] },
    { place: 'prairie', text: 'In Texas, General Henry Sibley wants to take New Mexico, then Colorado, then California, with one brigade. He is best known for inventing a tent.', columns: [horse('confederate', -1, 6)] },
  ],
  war: [
    { place: 'harbor', text: 'Charleston harbor, April 12, 1861. Seven states have left the Union, to keep slavery safe from Abraham Lincoln. At half past four in the morning, the guns begin.', columns: [], with: ['night', 'guns'] },
    { place: 'road', text: 'Before it is over some three million men will have worn one uniform or the other. Hardly anybody expects that this morning.', columns: [foot('union', 1, 11), { ...foot('confederate', -1, 11), y: 172 }] },
    { place: 'winter', text: 'More than six hundred thousand of them will not come home. Four years from now, it will end in a village in Virginia called Appomattox Court House.', columns: [], with: ['snow'] },
  ],
};

/**
 * In the whole war one campaign hands over to the next (WAR_ORDER in campaigns.ts): a scene before the opening of each but
 * the first. It says where the story goes, and when, since that is often some way back. It must be true however the
 * player's own battles went.
 */
export const HANDOVERS: Record<string, Shot> = {
  // ---- the Union ----
  'far-west': { place: 'prairie', text: 'The Army of the Potomac can rest for a while. Go back to the summer of 1861, and a thousand miles west, where Missouri is trying to be on both sides at once.', columns: [train('union', -1, 'wagon', 3)] },
  'tennessee-1': { place: 'river', text: 'Missouri will keep them busy to the end. Now to Cairo, Illinois, where two great rivers meet. It is the winter of 1862, and an army there is waiting for a navy.', columns: [boats('union', 1, 'ironclad')], with: ['snow'] },
  navy: { place: 'harbor', text: 'All the rivers run down to the sea, and so does the story. The navy has been at war all this time, and it has a whole coast to close.', columns: [boats('union', -1, 'gunboat', 'gunboat')] },
  valley: { place: 'valley', text: 'Leave the sea, and go back to the spring of 1862. Behind the Blue Ridge lies a green valley, where the Union is about to have a very bad month.', columns: [foot('union', 1, 8)] },
  'potomac-2': { place: 'road', text: 'Back over the Blue Ridge, and back to September 1862. The Army of the Potomac has a new battle to fight, and an old general to lead it.', columns: [foot('union', -1, 10)] },
  'tennessee-2': { place: 'river', text: 'While the East was on its way to Gettysburg, General Grant was busy on the Mississippi. His story goes on in September 1862, two days after Antietam.', columns: [boats('union', -1, 'ironclad', 'ironclad')] },
  cumberland: { place: 'road', text: 'The big river has had its turn. Between it and the mountains there is a third army. In the fall of 1862 it is in Kentucky, looking for the enemy, and for water.', columns: [foot('union', 1, 9, ['union-wagon', null])] },
  sherman: { place: 'winter', text: 'The winter passes in Chattanooga, and the wagons fill up. In the spring of 1864 three armies will march together, under one man.', columns: [train('union', 1, 'wagon', 5)], with: ['snow', 'chimneys'] },
  'potomac-3': { place: 'camp', text: 'One army is left, and one story. Go back to the spring of 1864 once more. This is how it ends.', columns: [foot('union', -1, 11)], with: ['night'] },

  // ---- the Confederacy ----
  'confederate-far-west': { place: 'prairie', text: 'News from Virginia takes a while to reach Missouri. It is August 1861 there. General Sterling Price has an army, if not a gun for every man in it.', columns: [foot('confederate', -1, 7)] },
  'mississippi-1': { place: 'river', text: 'East of Missouri runs the biggest river of them all. It is February 1862, and the Yankees have noticed the river too.', columns: [boats('confederate', 1, 'gunboat')], with: ['rain'] },
  'confederate-tennessee-1': { place: 'winter', text: 'The river has its defenders, and the land beside it has an army of its own. It is still February 1862, and that army is on its way to Fort Donelson.', columns: [foot('confederate', 1, 9)], with: ['snow'] },
  'confederate-coast': { place: 'harbor', text: 'All the rivers run down to the sea, and so does the story. It is March 1862, and at Norfolk they have put an iron roof on a burnt ship.', columns: [boats('confederate', 1, 'ironclad')] },
  'confederate-valley': { place: 'valley', text: 'Leave the sea, and go back to the spring of 1862. A strict professor is marching his men up and down a valley in Virginia. He has not told them why.', columns: [foot('confederate', -1, 9)] },
  'virginia-2': { place: 'road', text: 'Back over the Blue Ridge, and back to September 1862. General Lee has an army of his own now, and would like to see what Maryland is like.', columns: [foot('confederate', 1, 8, ['confederate-artillery', null])] },
  'mississippi-2': { place: 'bluff', text: 'General Lee went north, and came home again, twice. On the Mississippi it is still September 1862, and Vicksburg still looks down on the river.', columns: [boats('union', -1, 'ironclad')], with: ['guns'] },
  'confederate-tennessee-2': { place: 'mountains', text: 'The war leaves the river and climbs into the mountains. It is September 1863, and General Braxton Bragg would like his generals to like him. They do not.', columns: [horse('confederate', 1, 4)] },
  'confederate-tennessee-3': { place: 'trenches', text: 'The same army, later in the summer of 1864. It has a new general, who was chosen because he does not step back. Everybody has noticed by now.', columns: [], with: ['guns'] },
  'virginia-3': { place: 'camp', text: 'One army is left, and one story. Go back to the spring of 1864 once more, to General Lee and his men on the Rapidan. This is how it ends.', columns: [foot('confederate', 1, 10)], with: ['night'] },
};
