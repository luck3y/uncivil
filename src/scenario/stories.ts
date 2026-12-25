/**
 * A quote or a short story for everyone on the People screen. The quotes of the
 * commanders and politicians were checked against their Wikipedia articles,
 * and so were most of the stories; doubtful ones say so ("the story goes").
 * The ordinary people are invented, so theirs are about real people like
 * them, or about soldiers' life, and were written from general knowledge.
 */
export interface Story {
  /** In their own words, unless the note says otherwise. Without quote marks. */
  quote?: string;
  note: string;
}

export const STORIES: Record<string, Story> = {
  // division commanders of sheets 22 and 23
  steinwehr: {
    note: 'He first came to America to fight in the Mexican War, was turned down, and went home again with a wife from Alabama. After the Civil War he made maps and wrote geography books for schools.',
  },
  whfrench: {
    note: "Before the war he was General Stonewall Jackson's commanding officer in Florida. They got on so badly that each filed charges against the other. His daughter Anna married John Clem, the famous drummer boy.",
  },
  rwjohnson: {
    note: "In August 1862 he was sent to drive John Hunt Morgan's raiders out of Tennessee. Morgan captured him instead. In 1881 he ran for governor of Minnesota, and lost.",
  },
  jcrobinson: {
    note: 'West Point expelled him for insubordination, and the army took him back the next year. In 1861 he held Fort McHenry with 60 men by making it look as if many more were about to arrive.',
  },
  swcrawford: {
    note: 'He was the army doctor at Fort Sumter, and commanded some of its guns when the first shots were fired. Four years later he was at Appomattox. Very few men saw both the beginning and the end.',
  },
  devens: {
    note: "As a U.S. marshal in 1851 he had to send Thomas Sims back to slavery. He tried in vain to buy Sims's freedom. Years later, as Attorney General of the United States, he gave him a job in his department.",
  },
  devin: {
    note: 'Before the war he was a house painter in New York, with a share in a paint and varnish company, and a militia officer in his spare time. His men called him "Uncle Tommy".',
  },
  ehatch: {
    note: 'He was in the lumber business in Iowa when the war began, and joined as a private. The village of Hatch, New Mexico, now known for its chili peppers, is named after him.',
  },
  kimball: {
    note: 'He was a country doctor in Indiana, and had already led a company in the Mexican War. He ended his days as postmaster of Ogden, Utah.',
  },
  morell: {
    note: 'First in his class at West Point. When Porter was put on trial over the defeat at Second Bull Run, Morell spoke up for him, and it finished his own career. He took up farming.',
  },
  negley: {
    note: 'He was a farmer who specialized in gardens and fruit. Fort Negley at Nashville, the largest inland stone fort built in the war, has his name.',
  },
  ruger: {
    note: 'He finished third in his class at West Point, and left after a year to be a lawyer in Wisconsin. In the 1870s he went back to run the place.',
  },
  mlsmith: {
    quote: 'He was one of the bravest men in action I ever knew.',
    note: 'General Sherman said it of him. After the war Smith was the American consul in Honolulu.',
  },
  wheaton: {
    note: 'His first wife was the daughter of Samuel Cooper, the highest-ranking general in the Confederate army. In 1897 he was made a major general, and retired a month later because he had turned 64.',
  },
  aswilliams: {
    note: "He had been a judge, a banker, a newspaper owner and the postmaster of Detroit. Men of his division found General Lee's lost orders, wrapped around some cigars, before Antietam. He led his division from March 1862 to the end of the war, was given a corps to look after three times, and never once to keep.",
  },
  drjones: {
    note: "His wife's brother, a Union colonel, was killed at Antietam in the attack on Jones's own part of the line. Jones already had a weak heart, and died four months later.",
  },
  pattonanderson: {
    note: 'Before the war he had been a doctor, a lawyer, a gold prospector, and a congressman for Washington Territory, on the far side of the country. Around 1850 he lived in the house of Nathan Bedford Forrest.',
  },
  jcbrown: {
    note: 'He was against secession until after Fort Sumter, and then joined as a private. In 1875 he ran for the Senate, and lost to former President Andrew Johnson on the 54th ballot.',
  },
  gist: {
    note: 'That is his real name. His father chose it in 1831, when South Carolina was quarreling with Washington over what a state could refuse to do. The family called him "States".',
  },
  johnpegram: {
    note: "He married Hetty Cary, a famous beauty, in Richmond in January 1865. Less than three weeks later he was killed at Hatcher's Run, and his funeral was in the same church, with many of the same guests.",
  },
  rosser: {
    note: "He and George Custer were friends at West Point. When Custer captured his baggage in 1864, he is said to have written to ask that Rosser's tailor make the coat tails shorter next time. In 1898 Rosser was a general again, for the United States.",
  },
  whtwalker: {
    note: 'He was called "Shot Pouch", for all the lead he had been hit with: five wounds in one day in Florida in 1837, and more in Mexico. An upturned cannon in Atlanta stands where the last one found him.',
  },
  walthall: {
    note: 'He was a lawyer from Mississippi, and later one of its senators for most of thirteen years. His funeral was held in the Senate itself.',
  },
  withers: {
    note: 'He was the mayor of Mobile when the war began, and briefly mayor again two years after it ended. In between he left the army once, and was back within a week.',
  },
  ames: {
    note: "He won the Medal of Honor at Bull Run, for staying with his guns after he was shot in the thigh. He was later governor of Mississippi. The last full general of the war left alive, he spent his winters in Florida playing golf with John D. Rockefeller, and died in 1933 at 97.",
  },
  banks: {
    note: "He began by changing bobbins in a cotton mill, and it took two months and 133 ballots to elect him Speaker of the House. General Jackson captured so much food from him in 1862 that the Confederates called him Commissary Banks.",
  },
  burrell: {
    note: "He held the wharf at Galveston with three companies, behind a gap where he had taken up the planks. When he surrendered, General Scurry would not take his sword: “Keep your sword, colonel; a man who's done what you have deserves to wear it.” He was a prisoner until July 1864.",
  },
  collins: {
    quote: "There was nothing after me.",
    note: "The pilot of the Tecumseh. He and Captain Craven reached the ladder together as she sank. “After you, pilot,” said Craven, and Collins got out. He said that the ship seemed to drop from under him as he reached the top.",
  },
  duffie: {
    note: "A Frenchman who said that he was a count's son from the famous academy of Saint-Cyr. In truth he had deserted from the French army, which gave him ten years in his absence. Mosby's men caught him in 1864, and General Sheridan wrote that “he was captured by his own stupidity.”",
  },
  ericsson: {
    note: "He built a locomotive that lost to Stephenson's Rocket, and the navy blamed him for years for a gun that burst and was not his. Then he gave them the Monitor in about 100 days. When he died the navy took him home to Sweden in a warship.",
  },
  foote: {
    note: "He started a temperance society aboard the Cumberland, which grew into the movement that ended the navy's rum ration. He hunted slave ships off Africa, and then led the ironclads that opened the western rivers. He died in 1863 on his way to a new command.",
  },
  dmgregg: {
    note: "He held off Stuart's cavalry behind the Union line on the third day at Gettysburg, with Custer's help. Early in 1865 he resigned, and nobody knows quite why. He was sent to Prague as consul, and came home because his wife was homesick.",
  },
  keyes: {
    note: "He had been General Scott's military secretary, and led a corps on the Peninsula. After the war he went to San Francisco and did much better: he ran a Mexican gold mine, and was vice president of the state's society of wine growers.",
  },
  kilpatrick: {
    note: "His own men called him Kill-Cavalry. “I know that Kilpatrick is a hell of a damned fool,” said General Sherman, “but I want just that sort of man to command my cavalry on this expedition.” Hampton once caught him in bed, and he got away in his underclothes. He also wrote plays.",
  },
  edwardlea: {
    quote: "My father is here.",
    note: "The story goes that these were his last words. He was mortally wounded aboard the Harriet Lane at Galveston. His father, Major Albert Lea of the Confederate army, had watched the fight from the shore, and reached him in time to hold him as he died.",
  },
  ord: {
    note: "He drew the first map of Los Angeles, in 1849, and took $3,000 for it rather than building lots downtown. At Appomattox he bought the table that General Lee had sat at, for $40.",
  },
  baird: {
    note: "He taught mathematics at West Point before the war. One of his students was James McNeill Whistler, who did better as a painter. General Sherman complained that his division did not like to attack. At Jonesborough he rode in with the first line, to make certain that nobody could say so again. In 1896 he was given the Medal of Honor for it.",
  },
  bharrison: {
    note: "A lawyer from Indianapolis whose grandfather had been President for a month. He told the governor that if he could be of any service, he would go, and led the 70th Indiana over the wall at Resaca. In 1889 he became President himself, and the first to have electric light in the White House.",
  },
  bierce: {
    note: 'He drew maps of battlefields for General Hazen, and was shot in the head at Kennesaw Mountain. Later he wrote the bitterest war stories that America has, and "The Devil\'s Dictionary". One story is called "Killed at Resaca". In 1913, at 71, he went to Mexico to see a revolution, and was never heard from again.',
  },
  hinks: {
    note: 'A printer from Maine whose name was Hincks. The army left out the c in 1861, and he let it, for ten years. He led a division of United States Colored Troops at Petersburg. They took their first gun there in the morning, and more in the evening, and might have gone on into the city if anyone had said so.',
  },
  hawise: {
    note: "Governor of Virginia when John Brown was hanged. He had no training as a soldier, a very loud voice, and strong opinions. His son Obadiah was killed under him at Roanoke Island. He held Petersburg at 57 with boys and old men, and was with General Lee to the end. He never asked for a pardon, and became a strong supporter of President Grant.",
  },
  kautz: {
    note: 'Born in Baden, in Germany, and raised in Ohio. He fought in Mexico as a private, and went to West Point afterward. He wrote the handbooks from which the army\'s clerks, sergeants and officers learned what they were supposed to be doing. One of his brothers became an admiral.',
  },
  dearing: {
    note: 'He left West Point in 1861 to join the Confederates, and was an artilleryman, then a cavalryman, and called a general at 24, though the Confederate Senate never confirmed it. He was shot in a pistol fight at close range at High Bridge, three days before General Lee surrendered. A classmate from the other side came to the hospital and paroled him, and he died there.',
  },
  darussell: {
    note: 'A regular officer from New York, and one of the best division commanders in the army, which is why few people have heard of him. At Winchester the center broke, and he led his men into the gap. He was shot in the chest, did not mention it, and was killed by a shell a little later. General Sheridan had served under him as a young officer.',
  },
  averell: {
    note: 'He led good cavalry raids, but slowly enough to be sent home twice, once by Hooker and once by General Sheridan. Then he became rich. He invented a better way to lay asphalt pavement, made steel and insulated cable, and had his revenge on the generals by building roads that they could have used.',
  },
  shelby: {
    note: 'A rope maker from Missouri, one of the richest men in the state, and one of the best cavalry generals on either side, which Pleasonton said, who had fought him. He never surrendered. In 1865 he took his men to Mexico and offered them to Emperor Maximilian, who gave them land instead, and lost his empire two years later. In 1893 he became a United States marshal, and gave a Black man a post in his office. When the neighbors objected, he defended it.',
  },
  marmaduke: {
    note: 'He went to Yale, Harvard and West Point. In 1863 he said that another Confederate general, Lucius Walker, had not been where the fighting was. Walker challenged him to a duel, and Marmaduke killed him. His troops murdered Black soldiers after the fight at Poison Spring in 1864, and nobody was ever tried for it. A private from Iowa captured him at Mine Creek. He was governor of Missouri when he died.',
  },
  blunt: {
    note: 'He went to sea as a boy, became a doctor in Ohio, and then a friend of John Brown in Kansas. He was the only major general that Kansas had. Black soldiers and Cherokees fought in his army before almost anyone else would have them. At Cane Hill, Prairie Grove and Westport he attacked first and counted afterward.',
  },
  jennison: {
    note: 'A very small doctor in a very tall fur hat. He hated slavery, and he loved other people\'s horses, and in Missouri nobody could tell which came first. He freed people, burned towns, shot prisoners and civilians, and was thrown out of the army for plundering in 1865. Kansas then elected him to its legislature.',
  },
  fagan: {
    note: 'A farmer from Arkansas who had fought in Mexico, and led infantry at Shiloh, Prairie Grove and Helena before he was given horsemen. In 1875 President Grant made him a United States marshal, under the hanging judge at Fort Smith, and he hired Bass Reeves, one of the first Black deputies in the West, and probably the best.',
  },
  hindman: {
    note: 'A very short congressman from Helena, Arkansas, who is said to have worn pink kid gloves, and quarreled with everyone taller. In 1862 he took over a district with no army, no arms and no money, and made all three by declaring martial law. It worked, and the people of Arkansas never forgave him. In 1868 somebody shot him through the window of his own house. It was never found out who.',
  },
  herron: {
    note: 'A banker from Dubuque who was wounded and captured at Pea Ridge, and got the Medal of Honor for it. After Prairie Grove he was the youngest major general in the war. He was one of the three generals who led the army into Vicksburg. Later he was a lawyer in New York. The story that he died a pauper in a tenement is probably wrong: it was a respectable address.',
  },
  ahterry: {
    note: 'A court clerk from Connecticut who had never been to West Point, and got on with everybody, the navy included. Congress voted him its thanks for Fort Fisher. In 1876 he commanded the column that found what was left of Custer on the Little Bighorn. Two years later he sat on the board that cleared Fitz John Porter.',
  },
  nmcurtis: {
    quote: "Dig, Johnnies, for I'm coming for you!",
    note: 'Six feet seven. President Lincoln asked him: "Mr. Curtis, how do you know when your feet are cold?" He was first through the palisade at Fort Fisher, was hit four times, lost an eye, and got the Medal of Honor. In the hospital he met Colonel Lamb, whose fort it had been, and they were friends from then on. He was later in Congress.',
  },
  gpennypacker: {
    note: 'He joined at sixteen, and was a colonel at twenty or so. Terry called him the real hero of Fort Fisher. He was told that he would die of his wound, and spent ten months in the hospital deciding not to. No younger man has ever been a general in the United States Army, if the date on his papers is right, about which there is some doubt. He died of the wound in the end, in 1916.',
  },
  wlamb: {
    note: 'A newspaper editor from Norfolk who read about the siege of Sevastopol and spent two and a half years building the same thing out of sand. He was on crutches for seven years after it fell. Later he was mayor of Norfolk, as his father and grandfather had been, and a good friend of General Curtis, who had come over his wall.',
  },
  dgovan: {
    note: "He dug for gold in California in 1849, and was a deputy sheriff in Sacramento before he grew cotton in Arkansas. He led his brigade under General Cleburne to the end. At Jonesborough he was captured with most of it, and was exchanged within weeks for George Stoneman, a Union general who had been captured in a raid that was meant to free prisoners. He had fourteen children.",
  },
  jhlewis: {
    note: "A lawyer from Glasgow, Kentucky, who led the Orphan Brigade in its last years. Kentucky stayed in the Union, so its Confederates could not go home while the war lasted. After Jonesborough the brigade was given horses, and fought General Sherman on his way to the sea. Lewis went to Congress later, and was chief justice of Kentucky's highest court.",
  },
  gpeste: {
    note: "A lawyer from Toledo, Ohio, who shared an office with Morrison Waite, later Chief Justice of the United States. His name is spelled Este or Estey, depending on who is asked. His brigade was the first over the works at Jonesborough. He was wounded in the leg there, and lost about 330 of his 1,139 men in under an hour.",
  },
  bgrimes: {
    note: "A North Carolina planter who began the war as a major and ended it as the last major general made in General Lee's army. A horse fell on him at Seven Pines, and another kicked him out of the Maryland campaign. He led the army's last attack, and was so angry about the surrender that Gordon had to talk him out of riding away. In 1880 a hired assassin shot him, to keep him from giving evidence at a trial.",
  },
  rmackenzie: {
    note: "First in his class at West Point in 1862, and a general two years later. General Grant called him the most promising young officer in the army. He was wounded again and again, and lost two fingers at Petersburg, which gave him the name of Bad Hand. After the war he led campaigns against the Comanche and the Cheyenne. He fell ill in his mind, and died at 48.",
  },
  eparker: {
    note: "A chief of the Tonawanda Seneca, an engineer, and General Grant's friend and secretary. He had studied law, but New York would not let him be a lawyer, because an Indian was not a citizen. At Appomattox he wrote out the terms of the surrender in his good hand. President Grant made him the first Native American to be Commissioner of Indian Affairs. New York admitted him to the bar in 2025.",
  },
  wmclean: {
    note: "A sugar broker. The first big battle of the war was fought on his farm at Bull Run, and a shell landed in General Beauregard's dinner. He moved his family 120 miles away, to a village where nothing happened, and General Lee surrendered in his parlor. The officers paid him for the tables, whether he wanted to sell or not. He lost the house two years later, and went to work for the tax office.",
  },
  rtaylor: {
    note: "The only son of President Zachary Taylor, and once the brother-in-law of Jefferson Davis. He read military history at Yale when he should have been reading something else. General Jackson used his Louisianans whenever a hill had to be taken in a hurry, and he was made the youngest major general in the Confederacy. His memoirs are among the best of the war, and he moved to Winchester afterwards.",
  },
  cswinder: {
    note: "As a young officer he was promoted for his courage aboard a ship in a hurricane. He got the Stonewall Brigade after General Jackson had arrested its last general, and was so strict that people said his own men would shoot him in the next battle. In the next battle, at Cedar Mountain, a Union shell killed him. He had left his sickbed against his doctor's orders.",
  },
  crwheat: {
    note: "A clergyman's son, six feet four, who had fought in Mexico, in Cuba and with Garibaldi. He raised the Louisiana Tigers on the wharves of New Orleans, and was one of the few people they obeyed. Shot through both lungs at Bull Run, he was told that nobody had ever survived it. \"Well then,\" he said, \"I will put my case on record.\" He was killed at Gaines's Mill, a month after Winchester.",
  },
  jwlatimer: {
    note: "He learned gunnery from General Stonewall Jackson at the Virginia Military Institute, and left in his second year to use it. He was 18 at Winchester. General Ewell called him his \"Young Napoleon\", and everybody else called him the Boy Major. At Gettysburg he went back to a bad hill to stay with his last four guns, and he died of the wound four weeks later, before he was 20.",
  },
  ghgordon: {
    note: "A Boston lawyer from West Point's class of 1846, the same class as General Stonewall Jackson. He raised the 2nd Massachusetts, and led the brigade that Jackson broke at Winchester. After the war he went back to the law, helped to found a society for military history, and wrote four books about it.",
  },
  etyler: {
    note: "He sold furs in western Virginia before the war. General Stonewall Jackson beat him at Port Republic, and he was wounded in front of the stone wall at Fredericksburg. At the Monocacy he held the stone bridge with men who had joined up for a hundred days. He married in Baltimore, stayed, and became its postmaster.",
  },
  sewardjr: {
    note: "He was the youngest son of the Secretary of State, and a banker. At the Monocacy his horse was shot and fell on him, and broke his leg. The next April a man with a knife nearly killed his father in bed, on the night that President Lincoln was shot. He went home to the bank, and lived to be 80.",
  },
  gedavis: {
    note: "He was a clerk in a shop, and a lieutenant of 24. With a handful of men he kept a division away from two bridges for most of a day, and brought the rest home over the ties of the railroad bridge. Later his winter cabin fell in on him and ended his war. He got the Medal of Honor 28 years after the battle.",
  },
  mccausland: {
    note: "He taught mathematics beside General Stonewall Jackson at the Virginia Military Institute. Three weeks after the Monocacy he burned the town of Chambersburg, on General Early's orders, when it did not pay. He would not surrender at Fort Donelson or at Appomattox, went to Mexico, and came home to farm in West Virginia for sixty years. He was one of the last Confederate generals alive.",
  },
  clevans: {
    note: "He was a judge at 21 and a state senator at 25. He was wounded five times in the war, once at the Monocacy, and decided to become a minister if he lived. He did both, and his church in Atlanta had a thousand members. He also edited a history of the Confederate army in twelve volumes.",
  },
  stahel: {
    note: "He was a Hungarian officer who fought the Austrian emperor in 1848, lost, and came to New York to work for a German newspaper. Three weeks after New Market he got the Medal of Honor at Piedmont, for leading a charge with a bullet in his shoulder. Later he was American consul in Japan.",
  },
  thoburn: {
    note: "Born in Ireland, and a doctor: he had worked at the Ohio Lunatic Asylum before the war, and joined the army as a surgeon. He was killed at Cedar Creek, trying to stop his men from running.",
  },
  hadupont: {
    note: "He was first in his class at West Point, and his family made the gunpowder. He covered Sigel's retreat from New Market and got the Medal of Honor for doing it again, for somebody else, at Cedar Creek. Then he ran a railroad and was a senator for Delaware. His only son turned their house, Winterthur, into a museum.",
  },
  wharton: {
    note: "A mining engineer. He marched his men out of Fort Donelson the night before it surrendered, and was still in the army when there was hardly any army left. Then he helped to bring the railroad to the town of Radford, Virginia, which has his wife's family name.",
  },
  gspatton: {
    note: "He was wounded at Scary Creek, wounded at Giles Court House, and killed at Winchester four months after New Market. His son, who was called George William, took the name George Smith Patton in his honor, and gave it to his own son, who had the tanks.",
  },
  imboden: {
    note: "He fired one of his own cannon at Bull Run and was deaf in the left ear for life. After Gettysburg it was he who brought General Lee's wagons full of wounded men home through the rain. He was married five times, and founded a town in Virginia called Damascus.",
  },
  shipp: {
    quote: 'It seemed impossible that any living creature could escape.',
    note: "He was 24, and the cadets called him Old Billy. He had once offered his resignation because he had taken a drink. A piece of shell hit him just as his cadets went into line. He was at the Institute for most of his life, at the end as its superintendent, and was once president of Virginia Tech for thirteen days.",
  },
  snbenjamin: {
    quote: 'I saw one man use an ax.',
    note: "He was 24 and a lieutenant, and ran Fort Sanders with a general sitting in it. He left one corner looking weak so that it would be attacked, and it was. He wrote to Burnside afterward that the report was miserably written, because he was very busy. He got the Medal of Honor for the whole war at once, from Bull Run to Spotsylvania.",
  },
  fwjudge: {
    note: "Born in England, and first sergeant of Company K in a regiment of New York Scots. He took the flag of the 51st Georgia from the man who had carried it up the wall of Fort Sanders, went back inside with it under fire, and got the Medal of Honor in 1870.",
  },
  bghumphreys: {
    note: "He was at West Point with General Robert E. Lee until Christmas 1826, when the cadets smuggled in whiskey for their eggnog and it ended in a riot. He was expelled. Lee was not there. Humphreys was elected governor of Mississippi in 1865, before anybody had pardoned him, and stayed until the army put him out in 1868.",
  },
  gbryan: {
    note: "He finished West Point, served ten months and went home to be a planter. At Gettysburg he was sure that his men could have taken the hill in front of them if General Longstreet had not called them back, and he stayed sure of it until he died.",
  },
  gillmore: {
    note: 'An engineer who knocked down the stone walls of Fort Pulaski from a mile away, and showed that forts of brick and stone were finished. Then he met one made of sand. After the war he wrote books about cement.',
  },
  gcstrong: {
    note: "He let the 54th Massachusetts lead because Shaw had asked him to. He was hit in the thigh while he was rallying his men, and died twelve days later, at 30. He was made a major general after his death, dated from the day of the battle.",
  },
  hsputnam: {
    note: 'He finished West Point near the top of his class. When the war began he was carrying a secret message through the South, and was arrested in Alabama on the way back. He took his brigade into the corner of Fort Wagner and was killed there. He was 27.',
  },
  rgshaw: {
    quote: 'I will.',
    note: "The son of rich Boston abolitionists. He first said no to the command of the 54th Massachusetts, and soon changed his mind. With his men he refused to be paid until they were paid the same as white soldiers. He was killed on the wall of Fort Wagner at 25, and buried with them. When the army offered to look for his body, his father asked for it to be left where it was.",
  },
  whcarney: {
    quote: 'Boys, I only did my duty; the old flag never touched the ground!',
    note: 'He was born a slave in Norfolk, Virginia, and had wanted to be a minister. At Fort Wagner he took the flag when the man who carried it was shot, planted it on the wall and brought it back with four wounds. He was a mailman in New Bedford for over thirty years, and got the Medal of Honor in 1900.',
  },
  lhdouglass: {
    quote: 'Remember if I die I die in a good cause.',
    note: "The oldest son of Frederick Douglass, and a printer on his father's newspaper. His brother Charles joined the 54th too. Two days after Fort Wagner he wrote to Amelia Loguen that not a man had flinched, and in 1869 he married her.",
  },
  gaillard: {
    note: 'A West Point man who led the battalion of his own city. He lost a hand on Morris Island a month after the battle, and came home to be mayor of Charleston from 1865 to 1868.',
  },
  jhagood: {
    note: "He took over the fort on the morning after the battle. He sent back the bodies of other Union officers, but had Shaw's robbed and thrown into a trench with his Black soldiers, as an insult. Shaw's family thought it an honor. Hagood was governor of South Carolina from 1880 to 1882.",
  },
  slough: {
    note: 'A lawyer who had been thrown out of the Ohio legislature for hitting another member. His Colorado regiment disliked him so much that he expected to be shot by it, and he resigned soon after the battle. He became chief justice of New Mexico, and was shot by a member of its legislature.',
  },
  tappan: {
    note: "A newspaperman who had gone to Kansas to fight slavery. He held Pigeon's Ranch for most of the battle, and was seen on his horse firing his pistols as calmly as if he were hunting rabbits. Two years later he led the inquiry into Chivington's massacre at Sand Creek, and he spent the rest of his life working for the rights of Native Americans.",
  },
  chivington: {
    note: "A Methodist preacher who burned the Texans' wagons, and was the hero of Glorieta Pass. In November 1864 he led an attack on a peaceful camp of Cheyenne and Arapaho at Sand Creek, under an American flag and a white one. His men murdered at least 150 people, most of them women, children and the old. Congress condemned it. He was never punished, and that is what he is remembered for.",
  },
  mchaves: {
    note: "They called him the Little Lion. As a boy of about sixteen he was the only one to come home from a fight with the Navajo, on foot, with arrows in him. He guided Chivington's men sixteen miles over the mesa to the top of the cliff above the wagons.",
  },
  scurry: {
    note: "A Texas lawyer who won his battle at Glorieta Pass and heard at sunset that he had nothing left to eat. He helped to take Galveston back on New Year's Day, 1863, and was killed at Jenkins' Ferry in Arkansas a year later, after refusing to be carried away from his men.",
  },
  pyron: {
    note: "A rancher from San Antonio. His riders found the Coloradans first, in Apache Canyon, two days before the battle. On the 28th he had his horse shot under him, and went up the ridge on foot. He fought at Galveston too.",
  },
  raguet: {
    note: "He led the Texan attack along the ridge above Pigeon's Ranch, which decided the fight there, and was mortally wounded in it.",
  },
  shropshire: {
    note: "A planter from Columbus, Texas, and very tall. He was shot at the head of his men on the hill south of Pigeon's Ranch. In 1987 somebody digging a foundation there found the grave of 31 Texans, and he was in one of his own beside it.",
  },
  valle: {
    note: "He kept the biggest inn on the Santa Fe Trail east of the city. Both armies drank his whiskey, used his house as a hospital and shot holes in his wall. He told the story to every traveler for years, in an accent that they all tried to write down.",
  },
  harker: {
    note: "He worked in a shop in New Jersey until the congressman who owned it sent him to West Point. His brigade held on at Chickamauga when much of the army had gone. He was 26 when he was killed at Kennesaw Mountain.",
  },
  danmccook: {
    note: 'One of the Fighting McCooks: so many of them were in the Union army that they need a list. He practiced law in Kansas with General William T. Sherman, who chose him to lead the attack at Kennesaw Mountain. He was made a general while he was dying.',
  },
  sgfrench: {
    note: 'Born in New Jersey, he went to West Point with General Grant, married in Mississippi, and fought for it. His guns on Little Kennesaw could fire at nearly all of the Union army. He was past 80 when his memoirs came out, and was still angry with several people.',
  },
  cockrell: {
    note: "A Missouri lawyer whose brigade was thought to be one of the best on either side. It fought at Champion Hill, Vicksburg and Kennesaw, and was nearly destroyed at Franklin. He was a senator for thirty years afterwards.",
  },
  maney: {
    note: "His Tennesseans held the Dead Angle at Kennesaw Mountain. After the war he ran a railroad, became a Republican, and was the United States minister to four countries in South America, one after another.",
  },
  whmartin: {
    note: "The woods in front of his Arkansas regiment caught fire, with Union wounded lying in them. He stood up on the wall with a white handkerchief and stopped the battle until they had been carried out. Union officers gave him a pair of pistols for it.",
  },
  watkins: {
    note: "A private in the 1st Tennessee from the first year of the war to the last. Of the 120 men who joined his company, he wrote, seven were left at the end. His book about it, Company Aytch, is one of the best that any soldier wrote, and one of the funniest.",
  },
  steele: {
    note: "General Grant's classmate at West Point. At Vicksburg it took him most of a day to get his men a mile through the ravines. That autumn he took Little Rock, the capital of Arkansas, with very little fighting.",
  },
  jegriffith: {
    note: 'A sergeant of the 22nd Iowa. With no ladders, he and some fifteen men lifted one another over the wall of the Railroad Redoubt. Only he and one other came out again, and they brought prisoners.',
  },
  jhforney: {
    note: 'He held the middle of the line at Vicksburg, where the fighting was worst, and surrendered with it on the Fourth of July. After the war he went home to Alabama, and lived there until 1902.',
  },
  martinsmith: {
    note: "A New Yorker, and an engineer. He had married in Georgia. He laid out the forts of Vicksburg, commanded a division in them, and was captured in them. Of all the generals there he had the least cause to complain about the works.",
  },
  waul: {
    note: "A Texas lawyer who raised a legion of two thousand men and named it after himself. At Vicksburg his Texans took back the Railroad Redoubt. He lived to be 90.",
  },
  stembel: {
    note: 'He and Ledyard Phelps were rowed into Fort Henry to put up the flag. He was shot at Plum Point while his ship was being rammed, and was not expected to live. He lived to be 89.',
  },
  kilty: {
    note: "A midshipman at 13. The Mound City was sunk under him at Plum Point, raised and mended. A month later, on the White River, a shot burst her steam drum, and more than a hundred of her men were killed. Kilty lost his left arm. He stayed in the navy, and ended as a rear admiral.",
  },
  wdporter: {
    note: "He tried to stow away on his uncle's ship as a boy, and joined the navy at twelve. The brother of David Dixon Porter and foster brother of David Farragut. He named the Essex after his father's frigate. Blinded by steam at Fort Henry, he went on giving orders. A destroyer named after him in the Second World War was called the unluckiest ship in the navy.",
  },
  slphelps: {
    note: 'After Fort Henry he took three wooden gunboats up the Tennessee as far as Alabama, and came back with a half-built Confederate ironclad. Two years later he had to blow her up himself. He said openly that the navy promoted men for being old. He ended as minister to Peru.',
  },
  heiman: {
    note: 'Born in Potsdam, Prussia. He designed churches, a hospital for the insane and a suspension bridge in Nashville, and Fort Heiman, across the river from Fort Henry, is named after him. He was captured at Fort Donelson, and died soon after he was let go.',
  },
  jgfoster: {
    note: 'He helped to build Fort Sumter, and was inside it when it was knocked down. After the war he became an expert on blowing things up under water, and wrote the book on it.',
  },
  njhall: {
    note: "When the flag was shot down at Fort Sumter, he ran through the flames to save it, and burned off his eyebrows for good. At Gettysburg his brigade helped to stop Pickett's Charge. Jefferson Davis had appointed him to West Point.",
  },
  gvfox: {
    note: 'His parents named him after a king of Sweden, though none of them was Swedish. He was making woolen goods when he volunteered to save Fort Sumter. President Lincoln then made him Assistant Secretary of the Navy. In 1866 he crossed the Atlantic in a monitor, the first anyone had taken over, to congratulate the Tsar on not being killed.',
  },
  rsripley: {
    note: 'A Confederate general from Ohio. He was in the same class at West Point as General Ulysses S. Grant, and wrote a history of the Mexican War in two volumes. He had once served at Fort Moultrie for the other side.',
  },
  pryor: {
    quote: 'I could not fire the first gun of the war.',
    note: "Said at Fort Johnson, when he was offered the honor. He had been one of the loudest voices for secession. After the war he moved to New York, became a judge there, and took Benjamin Butler, of all people, for a law partner.",
  },
  wigfall: {
    note: 'He challenged people to duels from his student days on. During the bombardment he had himself rowed to Fort Sumter with a white handkerchief on his sword, and arranged a surrender. He had not spoken to General Beauregard for two days. He was in the U.S. Senate until March 1861.',
  },
  carlin: {
    note: "At Bentonville he told his men \"No use, boys,\" and was nearly captured himself. He stayed in the army for 28 more years, and died on a train in Montana.",
  },
  jdmorgan: {
    note: "Before the war he was a sailor on a ship whose crew mutinied and set fire to it, and he spent two weeks in a lifeboat. At Bentonville he was attacked from three sides, behind log works that he had built without being asked. He was 54, one of the oldest division commanders in General Sherman's army.",
  },
  taliaferro: {
    note: "He complained about General Stonewall Jackson to his friends in politics, and Jackson protested when he was promoted. Then Jackson kept giving him a division to lead. In July 1863 he held Fort Wagner against the 54th Massachusetts. The name is said \"Tolliver.\"",
  },
  tomcuster: {
    note: "He was the first soldier to receive the Medal of Honor twice, for flags he took on April 3 and April 6, 1865. After the second he had a bullet hole in his face, and his brother had to arrest him to get him to a surgeon. Both brothers were killed at the Little Bighorn.",
  },
  custislee: {
    note: "General Robert E. Lee's eldest son was first in his class at West Point, and spent most of the war at a desk in Richmond because President Jefferson Davis would not let him go. A private from Massachusetts captured him at Sailor's Creek. In 1882 he won Arlington back from the government in the Supreme Court, and sold it to them the next year.",
  },
  humphreys: {
    note: "He was one of the country's great engineers, and wrote the book on the Mississippi River. His men called him Old Goggle Eyes, for his spectacles. The War Department's man at headquarters admired his \"distinguished and brilliant profanity.\"",
  },
  keifer: {
    note: "At Sailor's Creek he rode up to accept the surrender of Commodore Tucker's sailors before they had decided to give it. In 1881 he became Speaker of the House of Representatives. One magazine said that no Speaker had been more successful in displeasing the majority of it.",
  },
  hunt: {
    note: 'He helped to write the book on field artillery that the whole Union army used, and hated to see a shell wasted. At Gettysburg he made his guns stop firing before the great charge, to save ammunition and to make the Confederates think that they were wrecked.',
  },
  chilton: {
    note: "In Mexico he carried a wounded colonel out of the fire at Buena Vista. The colonel was Jefferson Davis. As General Lee's chief of staff he signed the order for Malvern Hill, and in September the one that was found by the enemy wrapped around three cigars.",
  },
  trimble: {
    note: 'He was sixty at Malvern Hill, and had built railroads for thirty years. In 1861 he burned the railroad bridges around Baltimore to keep the Union army out of it. A bullet broke his leg at Second Bull Run, and another hit the same leg at Gettysburg. It had to come off, and he complained that if they had done it the first time, the second bullet would have missed.',
  },
  isstevens: {
    note: 'He was first in his class at West Point, and surveyed a railroad route to the Pacific. As governor of Washington Territory he forced treaties on its peoples that took most of their land, and declared martial law when judges objected. He was killed leading the charge at Chantilly, and was found with the flag still in his hands.',
  },
  hstevens: {
    note: 'In 1870 he and a friend made the first recorded climb of Mount Rainier. They spent the night in an ice cave at the top, kept warm by steam from the volcano. He climbed it again when he was 63.',
  },
  poe: {
    note: "Congress would not make him a general, so he went back to being an engineer. He dug in at Knoxville, and strung telegraph wire between the tree stumps in front of Fort Sanders. Then he was General Sherman's, and oversaw the burning of Atlanta. Afterwards he built lighthouses on the Great Lakes, and the great lock at Sault Ste. Marie that has his name.",
  },
  lawton: {
    note: 'A lawyer with a West Point education. After Antietam, where he was badly wounded, he had to find shoes for the whole Confederate army. There were not enough, and it was not for want of trying. Later he was president of the American Bar Association.',
  },
  lobranch: {
    note: "He was brought up by an uncle who was Secretary of the Navy. As a congressman he challenged another one to a duel, and the police arrested everybody before it began. Sixteen days after Chantilly he was killed at Antietam, by one shot fired at a group of generals.",
  },
  jrhawley: {
    note: 'He was born in North Carolina, and edited an antislavery newspaper in Hartford. Later he was governor of Connecticut, and a senator for 24 years. His wife Harriet, a cousin of Harriet Beecher Stowe, came south with him and wrote for their newspaper from Florida.',
  },
  fribley: {
    note: 'He had risen from the ranks of the 84th Pennsylvania. The commander of the training camp once complained that he obeyed orders when it suited him, and disobeyed when it did not. He was killed at Olustee, in his first battle as a colonel.',
  },
  wbarton: {
    note: 'He was shot at Fort Wagner, and again through the lungs near Richmond. After the war he built street railways in Pittsburgh, managed a theater in California, and then ran the Bijou Theatre in New York and put on plays.',
  },
  jmontgomery: {
    note: 'He had been in the border war in Kansas before there was a bigger one, and once planned to rescue John Brown from jail. Harriet Tubman guided his raid up the Combahee River, which freed about 800 people. He also burned the town of Darien, Georgia, which had done nothing. Robert Gould Shaw had to watch, and was ashamed of it.',
  },
  hallowell: {
    note: 'The son of Philadelphia Quakers who hid runaway slaves in their summer house. He was wounded three times at Fort Wagner, where Shaw was killed, and came back to command the 54th for the rest of the war.',
  },
  swails: {
    note: 'He was a boatman and a waiter in New York before he enlisted. After Olustee his colonel had him made a lieutenant, and the War Department refused to have it. He wore the uniform, was told to take it off, went to Washington to argue, and won, in January 1865. After the war he was a lawyer and a state senator in South Carolina.',
  },
  finegan: {
    note: 'He came to Florida from Ireland, built a railroad and a house with forty rooms, and once bought five miles of lakeshore at an auction for $25. In 1863 he asked the governor to destroy all the smuggled rum in the state, because it cost 17 cents a gallon in Cuba and $25 in Florida.',
  },
  colquitt: {
    note: 'A lawyer, a preacher and a congressman. At Chancellorsville he stopped to look for Yankees who were not there, and held up part of General Stonewall Jackson\'s march. General Lee let somebody else have him. Olustee mended his name, and Georgia made him governor, and then a senator.',
  },
  gpharrison: {
    note: 'He was 22 and commanded a brigade. At Olustee his horse was shot under him. Later he ran a prison camp, and prisoners thanked him for treating them decently, which did not happen often on either side.',
  },
  sanborn: {
    note: 'A lawyer from St. Paul who had to raise the first Minnesota regiments, and then got one of his own. After the war he was sent to make peace with the nations of the plains, and signed the treaties of Medicine Lodge and Fort Laramie. The government kept neither of them for long.',
  },
  sears: {
    note: 'He was a lieutenant, and in command, because there was nobody else. His battery fired at Iuka until 46 of its 54 gunners had been hit. The Medal of Honor came on the last day of 1892.',
  },
  whitfield: {
    note: 'He was the first delegate that Kansas sent to Congress. The House threw him out, because most of the people who had voted for him lived in Missouri. Kansas elected him again. He was wounded at Iuka while his Texans were taking the Ohio guns.',
  },
  curtis: {
    quote: 'The scene is silent and sad. The vulture and the wolf now have the dominion.',
    note: 'An engineer, a mayor and a congressman from Iowa. The quotation is from a letter that he wrote a few days after Pea Ridge. On the day he heard that he had been made a major general, he also heard that his daughter Sadie had died.',
  },
  osterhaus: {
    note: 'A Prussian officer who chose the losing side in 1848, and kept a job in America afterward. He was one of the best of the German-born generals. He went home when he was old, and died at ninety-three, while the two countries were a few months from war with each other.',
  },
  asboth: {
    note: 'A Hungarian engineer who worked on the Chain Bridge in Budapest, fled with Kossuth, and helped to survey Central Park. He was badly wounded in Florida in 1864, and died of it four years later as the American minister in Buenos Aires.',
  },
  eacarr: {
    note: 'He was hit in the ankle, the neck and the arm at Elkhorn Tavern, and would not leave. Thirty-two years later he was given the Medal of Honor for it. He spent the rest of his life in the cavalry on the plains, where he was called the Black-Bearded Cossack.',
  },
  hlittle: {
    note: 'He was a colonel at Pea Ridge, and by the end of it was running most of the army. General Price relied on him for everything. Six months later, at Iuka, he was sitting on his horse beside Price when he was shot in the head and killed.',
  },
  mcintosh: {
    note: 'He was last in his class at West Point, and the bravest man in any charge. His younger brother John fought for the Union, and became a general too. James was killed at Pea Ridge minutes after he took command.',
  },
  apike: {
    note: 'He was a poet, lawyer, newspaperman and trapper, with hair to his shoulders, and he wrote a set of words for "Dixie" that nobody sings. He had won the Creek and Choctaw nations money from the government in court, and signed their treaties with the Confederacy. The Freemasons put up a statue of him in Washington.',
  },
  watie: {
    note: 'His Cherokee name, Degataga, means "standing firm". He was one of the few who signed away the old Cherokee country in Georgia, and the only one of the leaders to survive what came of it. He was the last Confederate general to give up, on June 23, 1865, ten weeks after General Lee.',
  },
  lowe: {
    note: 'A showman and scientist from New Hampshire who meant to fly a balloon to Europe. He showed President Lincoln how to telegraph from the sky, and was made Chief Aeronaut. The army never decided how to pay him, and he left in 1863. Later he made ice, made gas, and built a railway up a mountain in California, which bears his name.',
  },
  casey: {
    note: "His division was the smallest and newest in the army, stood in front of everybody else, and was blamed for being overrun. At the next review his men turned their backs on General McClellan. That summer the army published his book on infantry tactics, which both sides used.",
  },
  naglee: {
    note: 'He is remembered in California as the father of its brandy. He was hit four times at Seven Pines, and wrote so many letters about his part in it that he had few friends left. A lady he had not married published his love letters as a book. A part of San Jose is named for him.',
  },
  jaharman: {
    note: "He had been a newspaper editor, a Texas Ranger and a butcher before he became General Stonewall Jackson's quartermaster, and he bought him his horse, Little Sorrel. He was famous for two things: his wagons arrived, and his swearing. Jackson disapproved of the second and could not do without the first.",
  },
  pettigrew: {
    note: 'He was so clever that President Polk made him a professor, and he wrote a book about Spain. At Seven Pines he was shot twice, bayoneted, left for dead and captured. A year later he led a division in Pickett\'s Charge, was hit again, and was mortally wounded on the way home.',
  },
  hatton: {
    note: 'A lawyer and congressman from Tennessee, who was against secession until President Lincoln called for troops. He was a general for eight days. His statue stands in the square in Lebanon, Tennessee.',
  },
  mjenkins: {
    note: "He was first in his class at the Citadel, started a school at nineteen, and was a general at twenty-six. In the Wilderness he was riding beside General Longstreet when their own men shot both of them. Longstreet lived. Jenkins's son charged at San Juan Hill with the Rough Riders.",
  },
  bhuger: {
    note: 'General Longstreet blocked his road at Seven Pines, and then reported that Huger had been late. Huger asked for an inquiry, and then for a court-martial, and never got either. E. P. Alexander later called him the scapegoat of the occasion.',
  },
  cshamilton: {
    note: "General McClellan sent him away from Virginia and told President Lincoln that nothing could hurt the army more than to have him back. In the West he tried to get the jobs of two other generals, and offered to resign when he was found out. General Grant accepted gladly. After the war he made paper.",
  },
  tadavies: {
    note: "In 1863 he had the fort at Island No. 10 destroyed for no reason that anybody could see: the orders had to be repeated before they were obeyed. Afterward he got rich in real estate, and wrote books against geology and one called How to Make Money, and How to Keep It.",
  },
  mckean: {
    note: "He went to West Point, and then fought in Mexico as an enlisted man. He turned up on the eve of Corinth and outranked John McArthur, so he got the division, and nobody said what McArthur should do. After the war he was mayor of Marion, Iowa.",
  },
  hackleman: {
    note: "A judge, a newspaper editor and a politician from Rushville. He was the only general from Indiana who was killed in battle. These were his last words, in the Tishomingo Hotel in Corinth.",
    quote: 'I am dying, but I die for my country.',
  },
  oglesby: {
    note: 'His men called him "Uncle Dick". He was shot through the lungs at Corinth, and was then governor of Illinois three times, once for ten days. He was in the room when President Lincoln died.',
  },
  jwfuller: {
    note: "Born in England, a minister's son, and a publisher before the war. He once caught Forrest between two forces, and Forrest charged both of them and got away. Later he sold boots and shoes in Toledo.",
  },
  mower: {
    note: 'He joined up as a private in the Mexican War, and ended this one as a major general. His men called him "Fighting Joe", and General Sherman called him the boldest young officer he had. At Corinth he was shot in the neck, captured and rescued, all in one day.',
  },
  oldabe: {
    note: "A real bald eagle. Chief Sky, an Ojibwe, caught him as a chick, and sold him for a bushel of corn. The 8th Wisconsin carried him into battle on a perch, where he spread his wings and screamed. The Confederates called him the Yankee Buzzard, and never caught him. He gave the alarm for a fire in the state capitol in 1881, and died of the smoke. He is still on the shoulder of the 101st Airborne Division.",
  },
  hebert: {
    note: "An engineer from Louisiana. On the second morning at Corinth he was supposed to begin the battle, and sent word that he was ill. He was captured twice, at Pea Ridge and at Vicksburg. Later he edited a newspaper and taught school.",
  },
  megreen: {
    note: "A sawmill owner and judge from Missouri. During the siege of Vicksburg somebody told him to keep his head down. This was his answer, and it was not true for long.",
    quote: 'A bullet has not yet been molded that will kill me.',
  },
  dhmaury: {
    note: "He taught at West Point, defended Mobile until the last week of the war, and founded the Southern Historical Society, which printed 52 volumes about it. President Cleveland made him minister to Colombia.",
  },
  cabell: {
    note: "One of seven brothers, six of whom rose high in the Confederate army. Later he was mayor of Dallas, three separate times, and so was his grandson. At 71 he offered to go and fight Spain.",
  },
  wprogers: {
    note: "A lawyer from Texas. Four men had already fallen with the flag of the 2nd Texas when he took it. He rode at Battery Robinett, jumped the ditch when his horse went down, and was killed on the wall. Rosecrans had him buried with full honors.",
  },
  mlovell: {
    note: "He was blamed for losing New Orleans, and was cleared by a court of inquiry that he had to ask for himself. After the war a flood took his rice crop. He went back to New York, and helped to clear the rocks out of the East River, working for a former Union general.",
  },
  jwbissell: {
    note: "A banker and builder who raised his own regiment of engineers. At New Madrid they cut a canal through a drowned forest. His officers called him a tyrant, General Grant suspected him of talking to the newspapers, and he resigned in 1863 rather than be put on trial.",
  },
  eapaine: {
    note: "A lawyer from Illinois, and a friend of President Lincoln's. He wrote a drill book for the militia in 1843. He was harsh with civilians in Tennessee and Kentucky, and had suspected spies shot in the town square of Gallatin. He was removed in 1864.",
  },
  schamilton: {
    note: "A grandson of Alexander Hamilton, and a brother-in-law of General Halleck. In Mexico a lance went right through his chest, and he lived. He wrote a history of the American flag, and joined up in 1861 as a private.",
  },
  mackall: {
    note: "He was sent to Island No. 10 after it had already gone wrong, and surrendered it about three weeks later. Then he was chief of staff to General Bragg, whom he had known at West Point, and to General Joseph Johnston. When General Hood took over from Johnston, he declined to stay.",
  },
  hollins: {
    note: "He joined the navy in 1814, was captured by the British, and fought the Barbary pirates under Decatur. In the 1850s he shelled a whole town in Nicaragua flat, and nobody was hurt. After the war he was the crier of the city court in Baltimore.",
  },
  lmwalker: {
    note: "A nephew of President Polk. In 1863 General Marmaduke doubted his courage, and he sent a challenge. They fought with revolvers at dawn. Both missed, and then Marmaduke did not. Walker forgave him before he died.",
  },
  gantt: {
    note: "He made fiery speeches for secession, and was elected to Congress just in time not to go. After his capture he changed his mind about all of it, went over to the Union in 1863, and spoke against slavery. After the war he worked for the Freedmen's Bureau.",
  },
  dwight: {
    note: "He left West Point without finishing, and made cloth in Boston. At Williamsburg he was wounded and left for dead, and the Confederates found him first. At Port Hudson he sent in the Native Guards, whom nobody had meant to use.",
  },
  cailloux: {
    note: "Born a slave, he was free at 21, made cigars in New Orleans, and was known as one of the best boxers in the city. He gave his orders in English and French. At Port Hudson he led the charge with a broken arm until a shell killed him. When he was buried in New Orleans, thousands lined the streets.",
  },
  grover: {
    note: "A Maine man whose older brother became governor of Oregon. His commission was dated the day after Fort Sumter fell, which made him senior to nearly everybody. He sent his regiments against Fort Desperate two and three at a time.",
  },
  augur: {
    note: "He was in General Grant's class at West Point. On the night that President Lincoln was shot he went out into the street to call for anybody who could write shorthand, and he sent out the cavalry that caught Booth.",
  },
  twsherman: {
    note: "Not a relative of the other General Sherman, whatever people tell you. As a boy he walked from Newport, Rhode Island, to Washington to ask for a place at West Point. He lost a leg at Port Hudson, and his hometown paper printed a long obituary. He lived for 16 more years.",
  },
  dow: {
    note: "The Napoleon of Temperance. As mayor of Portland he had the sale of alcohol banned in all of Maine, in 1851. Wounded at Port Hudson, he was captured while he was getting better. In 1880 he ran for president for the Prohibition Party. He lived to 93, sober.",
  },
  grierson: {
    note: "A music teacher who was kicked by a horse at eight and was afraid of horses ever after. They put him in the cavalry. In April 1863 he led 1,700 men on them for 800 miles through Mississippi. After the war he commanded a black regiment, the 10th Cavalry, and stood up for it.",
  },
  igwsteedman: {
    note: "Colonel of the 1st Alabama, he held the left of the line at Port Hudson, where the ground was worst and the first attacks came. He complained in writing that some of the garrison kept deserting, and that others in the same regiments were the best men he had.",
  },
  beall: {
    note: "He held the center at Port Hudson, and was taken prisoner. Then he got the war's oddest job: the North let him open an office in New York City, sell Southern cotton there, and spend the money on clothes and blankets for Confederate prisoners.",
  },
  wrmiles: {
    note: "He gathered up the rifles of the men in the hospital, so that each of his soldiers had three, loaded and ready. His cannon fired broken chain and pieces of railroad. Hardly anyone got within 70 yards of him.",
  },
  tbailey: {
    note: "He joined the navy at 12 and had sailed around the world twice. His own ship, the Colorado, was too deep to get into the river, so he led the fleet past the forts in the little Cayuga. The next day he and a lieutenant walked through an angry crowd to New Orleans city hall, to ask for its surrender.",
  },
  csboggs: {
    note: "His crew burned barrels of pork to make more steam, and the Varuna got so far ahead that she fought alone. As she sank he ran her into the bank, tied her to the trees, and kept firing until the water was over the guns. He had been a lighthouse inspector, and went back to it.",
  },
  hhbell: {
    note: "A North Carolinian who stayed with the Union navy. He led the last of the ships past the forts, and a few days later raised the flag over the New Orleans custom house. He drowned in Japan in 1868, when his boat turned over.",
  },
  warley: {
    note: "He commanded the Manassas, a tugboat rebuilt as an iron turtle with one gun. The forts fired on her along with the enemy. He rammed two ships, and ran her ashore when he was caught between two more.",
  },
  huger: {
    note: "The first Union ships steamed past the McRae because she looked like one of theirs. He opened fire and corrected them. He died of his wounds the next day. General George Meade, who later won at Gettysburg, was his brother-in-law.",
  },
  kennon: {
    quote: "The flames that lit our decks stood faithful sentinels over their halyards until they, like the ship, were entirely consumed.",
    note: "From his report, on the flags of the Governor Moore. His bow gun could not point low enough to hit the Varuna, so he fired it through his own bow, and then used the hole. After the war he served in Egypt.",
  },
  ddporter: {
    note: "In 1856 the navy sent him to the Mediterranean to fetch camels for the army. At Vicksburg he floated a sham ironclad down the river, made from a barge and some barrels, and it scared the Confederates into blowing up a real one. Farragut was his adoptive brother.",
  },
  renshaw: {
    note: "His flagship, the Westfield, ran aground at Galveston. He refused to give her up and set her to blow up instead. The charge went off too soon, and killed him and several of his men.",
  },
  weitzel: {
    quote: "Its organization was an experiment which has proven a perfect success.",
    note: "Said of his XXV Corps, which was made up of black regiments. He had not wanted to command them. They were among the first into Richmond, and put out its fires. When he asked President Lincoln how to treat the people there, the answer was: “I'd let 'em up easy.”",
  },
  jkduncan: {
    note: "A Pennsylvanian who held the forts below New Orleans through days of mortar fire. Farragut ran past him in the night, and then his own men mutinied and gave up the fort. He died of a fever before the year was out.",
  },
  gardner: {
    note: "A New Yorker who held Port Hudson for the Confederacy for 47 days against an army many times the size of his own. He gave up only when he heard that Vicksburg had fallen. His sister had married his father-in-law, which must have made for confusing dinners.",
  },
  wejones: {
    note: "Known as Grumble Jones. His young wife was swept out of his arms in a shipwreck in 1852. He quarreled with everyone, and Stuart called him the most difficult man in the army, but few were better at outpost duty. He was killed at Piedmont in 1864.",
  },
  whflee: {
    note: "General Robert E. Lee's second son, called Rooney. He stood six foot three, and rowed for Harvard. He was wounded at Brandy Station, and captured while he was getting better. His wife died while he was a prisoner.",
  },
  hbmcclellan: {
    note: "A cousin of the Union's General McClellan, with four brothers in the Union army. At Brandy Station Stuart left him on Fleetwood Hill with a few couriers, and he held off a brigade with one gun and some bad shells. He was a schoolteacher in Kentucky for 35 years afterward.",
  },
  gwsmith: {
    note: "He had been New York City's street commissioner. At Seven Pines he took over the army when General Johnston was shot, and by the next day Davis had given it to General Robert E. Lee. A day later Smith went on sick leave.",
  },
  vandorn: {
    note: "His raid on Holly Springs burned General Grant's supplies and drove him back from Vicksburg. A few months later a doctor walked into his headquarters and shot him, for carrying on with the doctor's wife. The doctor was never tried.",
  },
  albertlea: {
    note: "An army engineer who explored the Iowa country before the war; the town of Albert Lea, Minnesota, is named for him. At Galveston he went aboard the captured Harriet Lane and found his son, one of her officers, dying.",
  },
  alden: {
    note: "He led the wooden ships at Mobile Bay in the Brooklyn, and stopped her when he saw the torpedoes, with the whole fleet behind him. Before the war he spent years charting the Pacific coast.",
  },
  ayres: {
    note: 'He began the war as an artillery captain. At Gettysburg he led the regulars into the Wheatfield, where nearly half of them fell.',
  },
  barlow: {
    note: 'Badly wounded at Gettysburg, he was found by his wife Arabella, an army nurse, who crossed the lines to care for him. Later, as attorney general of New York, he went after the Tweed Ring.',
  },
  bate: {
    note: 'He was wounded three times in the war, once so badly that he refused to let the surgeons take his leg. Later he was governor of Tennessee and a senator.',
  },
  berdan: {
    note: 'An inventor and the best rifle shot in the country. Every man of his sharpshooters had to put ten shots in a ten-inch circle at two hundred yards. Russia later armed its army with his rifle.',
  },
  birney: {
    note: 'His father, James G. Birney, ran for president as an abolitionist. He fell ill in the trenches before Petersburg and died that October.',
  },
  bjohnson: {
    note: 'Born in Ohio to a Quaker family. When Fort Donelson surrendered he simply walked out through the Union lines and got away.',
  },
  blair: {
    note: 'In 1861 he helped keep Missouri in the Union, raising German volunteers in St. Louis. In 1868 he ran for vice president.',
  },
  ellet: {
    note: "An engineer who built what was then the longest bridge in the world, at Wheeling. He offered his ram ships to the navy, and to the Tsar of Russia, before anyone took them. At Memphis he was the only Union man badly hurt: shot in the knee, he would not let them take the leg, and died of it.",
  },
  awellet: {
    note: "One of a whole family of Ellets who commanded rams: his brother, his nephews and later others. After Charles died he took over the fleet, which became the Mississippi Marine Brigade and had nothing to do with the Marines.",
  },
  chdavis: {
    note: "An astronomer who studied the tides, and helped to found the National Academy of Sciences in 1863. He took over the river gunboats one day before the rebels sank two of them, and got his own back at Memphis four weeks later.",
  },
  walke: {
    note: "He ran the Carondelet past the guns of Island No. 10 at night, in a thunderstorm. He also drew and painted the river battles that he fought in, and his pictures are still used in books.",
  },
  jemontgomery: {
    note: "A riverboat captain who picked other riverboat captains to command the cottonclads. They beat the ironclads at Plum Point, and lost seven boats out of eight at Memphis. He got ashore in Arkansas. Nobody is quite sure whether his first name was James or Joseph.",
  },
  pleasants: {
    note: "A mining engineer, born in Buenos Aires, who did not live in the United States until he was 13. The army's engineers told him that a tunnel of 511 feet could not be dug because the men would run out of air. He lit a fire under a chimney to draw fresh air through it, and dug it in a month.",
  },
  reese: {
    note: "A coal miner. When the fuse went out he crawled into a tunnel with four tons of powder at the end of it to see why, with Lieutenant Jacob Douty. They lit it again and got out in time.",
  },
  ledlie: {
    note: "An engineer who built railroads before the war and after it. He won the draw to lead the attack at the Crater, and spent it in a shelter behind the line, drinking rum. He was out of the army within six months.",
  },
  ferrero: {
    note: "New York's best known dancing master, who taught at West Point and wrote a book on the art. He led men bravely at Antietam. At the Crater he sat in the shelter with Ledlie while his division went forward without him. After the war he went back to ballrooms.",
  },
  hgthomas: {
    note: "He led a brigade of the U.S. Colored Troops at the Crater, and wrote down what he saw there twenty years later: the training, the singing in camp the night they heard that they would lead, and the silence afterward.",
  },
  dorsey: {
    note: "Born a slave in Maryland, and still one in law when he enlisted in March 1864. Four months later he carried the flag of the 39th U.S. Colored Troops at the Crater, planted it on the enemy's works, brought it back, and rallied the regiment for a second charge. He was given the Medal of Honor in 1865.",
  },
  selliott: {
    note: "He held Fort Sumter when it was mostly rubble. At Petersburg his brigade was in the salient on top of the mine. He climbed up to lead a counterattack and was shot in the chest, and he never got over it.",
  },
  mahone: {
    note: "A railroad engineer who weighed about as much as his own saddle. The Crater made his name. After the war he ran railroads, went to the Senate, and led a party in Virginia that black and white voters elected together.",
  },
  weisiger: {
    note: "A Petersburg businessman who led Mahone's old brigade back through his own town to the Crater. He was wounded there, went home to be a bank cashier, and is buried at Blandford, close by.",
  },
  mjthompson: {
    note: "The Swamp Fox of Missouri. As mayor of St. Joseph he saw off the first rider of the Pony Express, in 1860. One of the cottonclads was named after him, and he watched the battle in which she blew up.",
  },
  buchanan: {
    note: "The first superintendent of the Naval Academy, and the Confederacy's only full admiral. He was wounded in the Virginia at Hampton Roads, and again in the Tennessee when he took on Farragut's whole fleet with one ship.",
  },
  cjones: {
    note: "He oversaw the guns and armor of the Virginia and was her second in command. When Buchanan was shot on the first day at Hampton Roads, it was Jones who took her out to meet the Monitor.",
  },
  gumorris: {
    // the end of his report on the battle, March 9, 1862
    quote: 'All did their duty, and we sank with the American flag flying at the peak.',
    note: "He was only minding the ship. The Cumberland's captain was away at a court of inquiry when the Virginia came out, so the first lieutenant had to fight her, and he kept firing until she sank. President Lincoln asked Congress to thank him by name. His father was first lieutenant of the Constitution when she beat the Guerriere.",
  },
  jbsmith: {
    note: "He was killed in command of the Congress at Hampton Roads. When his father, a captain in the navy, heard that the ship had surrendered, he said: \u201cThen Joe is dead.\u201d",
  },
  jrtucker: {
    note: "He brought his gunboats down the James past the Union batteries to join the Virginia at Hampton Roads. After the war he became an admiral in the navy of Peru, and mapped the upper Amazon. In between, when there were no ships left, he led his sailors on foot at Sailor's Creek, and they were among the last there to surrender.",
  },
  sdgreene: {
    note: "The Monitor's second in command at 23. He fired her guns at Hampton Roads, and took over when Worden was blinded. He was still aboard when she sank in a storm at the end of the year, and got off alive.",
  },
  vanbrunt: {
    note: "He commanded the Minnesota, stuck in the mud at Hampton Roads with the Virginia coming for her. Of the Monitor he wrote that \u201call on board felt we had a friend that would stand by us in our hour of trial.\u201d",
  },
  worden: {
    note: "He had spent seven months of 1861 as a prisoner of the Confederates. Commanding the Monitor at Hampton Roads, he was looking out of her pilothouse when a shell burst against it and blinded him for a time. He later ran the Naval Academy.",
  },
  craven: {
    note: "When the Tecumseh went down he met his pilot at the foot of the only ladder and stepped back to let him go first. The pilot lived. Craven went down with 93 others.",
  },
  crittenden: {
    note: 'His father, Senator John J. Crittenden, tried to stop the war with a compromise. His brother George became a Confederate general.',
  },
  crook: {
    note: 'In 1865 Confederate partisans slipped into Cumberland, Maryland, at night and carried him off from his hotel. After the war he fought, and later spoke up for, the Apache.',
  },
  cwilcox: {
    note: 'He wrote a book on rifles and rifle practice before the war, and was a groomsman at General Ulysses S. Grant\'s wedding.',
  },
  drayton: {
    note: "Born in South Carolina, he stayed with the Union. At Port Royal in 1861 he fired on forts commanded by his own brother, Thomas.",
  },
  ejohnson: {
    note: 'He went into battle swinging a big walking stick. At Spotsylvania his division was overrun at the Mule Shoe and he was taken prisoner.',
  },
  farragut: {
    note: "He went to sea as a midshipman at nine. At Mobile Bay he was 63, and climbed the rigging to see over the smoke, where the crew tied him so that he would not fall. Whether he really damned the torpedoes in those words is doubtful; they were not printed until years later.",
  },
  field: {
    note: 'He led General Hood\'s old division to the end of the war. Afterward he served in the army of the Khedive of Egypt.',
  },
  geary: {
    note: 'A giant of a man. Before the war he was the first mayor of San Francisco and governor of Kansas Territory; after it, governor of Pennsylvania.',
  },
  gilbert: {
    note: 'A captain only months before, he led a whole corps at Perryville. The Senate never confirmed him as a general.',
  },
  heth: {
    note: 'His division opened the Battle of Gettysburg. The story goes that his men went toward the town looking for shoes.',
  },
  jdjohnston: {
    note: "He commanded the Tennessee under Admiral Buchanan's eye. With her steering cut, her smokestack gone and her gunports jammed, it was Johnston who had to surrender her.",
  },
  jouett: {
    note: "His ship, the Metacomet, went into Mobile Bay lashed to the Hartford, then cast off and ran down the Confederate gunboat Selma. He is the Jouett of \u201cJouett, full speed!\u201d",
  },
  kershaw: {
    note: 'At Fredericksburg he let Sergeant Richard Kirkland of his brigade carry water to the wounded Union men lying in front of the wall.',
  },
  leonsmith: {
    note: "A steamboat captain who was never commissioned by either navy. Magruder gave him a week to make warships out of two river packets and some cotton bales. He died in Alaska in 1869.",
  },
  magruder: {
    note: "Called Prince John for his manners and his uniforms. In 1862 he held off General McClellan at Yorktown for a month by marching the same few men past the Union lines again and again, until they looked like an army.",
  },
  merritt: {
    note: 'Just before Gettysburg he was made a general straight from captain, on the same day as Custer. In 1898 he led the first American army to the Philippines.',
  },
  mitchell: {
    note: 'He was badly wounded at Wilson\'s Creek. After the war he was governor of New Mexico Territory.',
  },
  letterman: {
    note: 'He is called the father of battlefield medicine. His ambulance corps, first-aid stations, sorting of the wounded and field hospitals were first tried at Antietam, and Congress gave them to every Union army in 1864. The hospital camp at Gettysburg was named for him.',
  },
  hmcguire: {
    note: "General Stonewall Jackson's surgeon at 26. He took off Jackson's arm after Chancellorsville, and wrote down his last words. In 1862 he had seven captured Union surgeons set free, and soon both armies did the same. After the war he was president of the American Medical Association.",
  },
  myer: {
    note: 'An army surgeon who wrote his medical thesis on a sign language for the deaf, and turned it into wigwag, the flag code both armies used. He founded the Signal Corps, and after the war the first national weather service.',
  },
  page: {
    note: "A navy man in a general's coat. He held Fort Morgan for more than two weeks after the fleet had passed it, and broke his sword rather than hand it over.",
  },
  pleasonton: {
    note: 'He led the Union horsemen at Brandy Station, the biggest cavalry battle of the war.',
  },
  potter: {
    note: 'Coal miners in his division dug the tunnel under the Confederate lines at Petersburg, for the Battle of the Crater.',
  },
  reno: {
    note: 'He was killed at South Mountain in 1862. The city of Reno, Nevada, is named after him.',
  },
  richardson: {
    note: 'His men called him "Fighting Dick". He was mortally wounded near the Sunken Road at Antietam.',
  },
  ricketts: {
    note: 'His battery was overrun at First Bull Run and he was wounded and captured. His wife crossed the lines to nurse him in a Richmond prison.',
  },
  rotyler: {
    note: 'At Gettysburg he commanded the Artillery Reserve, the guns that saved the Union line on the second day.',
  },
  rousseau: {
    note: 'Kentucky stayed neutral in 1861, so he crossed the river and raised his Union regiments in Indiana.',
  },
  slocum: {
    note: 'At Gettysburg his corps held Culp\'s Hill. He later served in Congress for Brooklyn.',
  },
  sykes: {
    note: 'A regular soldier who commanded the army\'s regulars, steady but slow. His fellow officers called him "Tardy George".',
  },
  tgstevenson: {
    note: 'A Boston officer who rose from major to general. He was killed by a sharpshooter at Spotsylvania, aged 28.',
  },
  torbert: {
    note: 'He commanded General Sheridan\'s cavalry in the Shenandoah. He drowned when his ship sank off Florida in 1880.',
  },
  vancleve: {
    note: 'One of the oldest Union generals in the field. He was wounded on the first day at Stones River and kept command.',
  },
  wainwright: {
    note: "Killed on the deck of the Harriet Lane. His grandson, also Jonathan M. Wainwright, was the American general who surrendered Corregidor in 1942.",
  },
  whiting: {
    note: 'He finished first in his class at West Point with the highest marks of anyone until then. He was mortally wounded defending Fort Fisher.',
  },
  willcox: {
    note: 'Wounded and captured at First Bull Run, he was given the Medal of Honor for it more than thirty years later.',
  },
  ajsmith: {
    note: 'In the Mexican War he briefly led the Mormon Battalion, volunteers who marched across the Southwest to California.',
  },
  alexander: {
    note: 'He wrote two books about the war. The frank one was only meant for his family. He drafted it while working in Nicaragua, and it was published long after his death.',
  },
  anderson: {
    note: 'He once taught artillery at West Point. One of his students was Beauregard, who later fired on him at Fort Sumter. In 1865 he went back to raise the same flag he had lowered there.',
  },
  aphill: {
    note: 'He had a gift for quarrels. General Longstreet put him under arrest, and then so did General Jackson. One officer still called him "the most lovable of all General Lee\'s generals".',
  },
  apstewart: {
    note: 'He taught mathematics before the war. In his eighties he was baptized after a talk by Charles Taze Russell, the founder of the Watch Tower movement.',
  },
  armistead: {
    quote: 'Goodbye; you can never know what this has cost me.',
    note: 'Said, by some accounts, to his friend Hancock when they chose different sides. As a cadet he left West Point after breaking a plate over Jubal Early\'s head.',
  },
  asjohnston: {
    quote: 'I would fight them if they were a million.',
    note: 'Said before the attack at Shiloh. In Texas, the general whose job he was given challenged him to a duel and shot him through the hip.',
  },
  barry: {
    note: 'At Bull Run his guns were overrun after he mistook advancing Confederates for his own side\'s men. It did not end his career: he later ran the artillery of General McClellan\'s and General Sherman\'s armies.',
  },
  beauregard: {
    note: 'After the war he invented a cable-powered street railway, promoted the Louisiana Lottery, and spoke up for the right of Black men to vote.',
  },
  bee: {
    quote: 'There is Jackson standing like a stone wall.',
    note: 'He gave the war its most famous nickname, then was mortally wounded in the same battle. Nobody could ask him if he had meant it as praise.',
  },
  bowen: {
    note: 'He was an architect in St. Louis before the war. A struggling neighbor named Ulysses Grant used to deliver firewood nearby. They met again at Vicksburg.',
  },
  bragg: {
    quote: 'My God, Mr. Bragg, you have quarreled with every officer in the army, and now you are quarreling with yourself!',
    note: 'General Grant\'s story, which he admitted might not be true: as captain, General Bragg asked for supplies, and as quartermaster, he turned himself down.',
  },
  breckinridge: {
    note: 'He was the youngest vice president in American history, at 36. One historian noted that he could drink great amounts of whiskey without getting drunk.',
  },
  buckner: {
    note: 'He surrendered Fort Donelson to General Grant, an old friend. Twenty-five years later he was elected governor of Kentucky, in the middle of the Hatfield and McCoy feud.',
  },
  buell: {
    note: 'Nicknamed "the McClellan of the West" for his caution. After Perryville he explained why he could not chase the enemy, and lost his command that same month.',
  },
  buford: {
    quote: 'I sent him word I was a Captain in the United States Army and I intended to remain one!',
    note: 'His answer when the governor of Kentucky, his home state, offered him anything he wanted.',
  },
  burnside: {
    note: 'Sideburns are named after him, backwards. His first bride is said to have shouted "No siree Bob!" at the altar and run out of the church. He later had her arrested as a Confederate spy.',
  },
  butterfield: {
    note: 'He is usually credited with "Taps", the bugle call still played at military funerals. Some say he only rearranged an older one.',
  },
  cfsmith: {
    quote: 'No terms to the damn rebels.',
    note: 'His advice at Fort Donelson. General Grant put it more politely, as "unconditional and immediate surrender", and became famous for it.',
  },
  chamberlain: {
    note: 'A professor of languages. When his college did not want him to go to war, he was given leave, supposedly to study in Europe, and joined the army instead.',
  },
  cheatham: {
    quote: 'Give \'em hell, boys!',
    note: 'Bishop Polk, riding beside him, could not say such a thing. He is said to have cried: "Give it to \'em, boys; give \'em what General Cheatham says!"',
  },
  cleburne: {
    note: 'Born in Ireland, he joined the British Army after failing to get into medical school. In 1864 he proposed freeing the slaves and enlisting them. Richmond told everyone to keep quiet about it.',
  },
  couch: {
    note: 'He was also a naturalist. On leave from the army he explored northern Mexico, and a bird and a toad are named after him: Couch\'s kingbird and Couch\'s spadefoot.',
  },
  cox: {
    note: 'Lawyer, general, governor, cabinet secretary and university president. For fun he took hundreds of photographs through a microscope, and was elected to the Royal Microscopical Society.',
  },
  custer: {
    note: 'He finished last in his class at West Point with 726 demerits, one of the worst records the academy ever saw. Two years later he was a general.',
  },
  dhhill: {
    note: 'Before the war he wrote an algebra textbook full of digs at the North. One problem begins with two Indiana volunteers running away from a battle at different speeds.',
  },
  dodge: {
    note: 'President Lincoln called him to Washington in 1863. He expected to be in trouble for recruiting Black soldiers. Lincoln wanted to talk about railroads, and Dodge later built the Union Pacific.',
  },
  doubleday: {
    note: 'Famous for inventing baseball, which he did not do. A committee gave him the credit years after he died. He did get a patent on San Francisco\'s cable cars.',
  },
  early: {
    quote: 'Major, we haven\'t taken Washington, but we scared Abe Lincoln like hell.',
    note: 'Said after his raid reached the edge of the capital in July 1864.',
  },
  emory: {
    note: 'At West Point they called him "Bold Emory". He became one of the great mapmakers of the West and helped survey the border with Mexico.',
  },
  evans: {
    note: 'At Bull Run he was everywhere, followed by an aide with a small barrel of his favorite whiskey strapped to his back. "Shanks" was a nickname for his skinny legs.',
  },
  ewell: {
    quote: 'Now why do you suppose President Davis made me a major general anyway?',
    note: 'He had a habit of muttering odd remarks like this in the middle of a normal conversation. He was also famous for his swearing.',
  },
  fitzlee: {
    note: 'As "Fitz Lee" he signed papers "F. Lee", so he was nicknamed "Flea". In 1898 he put on a blue uniform again, as a U.S. general in the war with Spain.',
  },
  floyd: {
    note: 'Afraid of being tried for treason if he was caught, he handed over his command at Fort Donelson and left by steamboat before the surrender. He had been U.S. Secretary of War.',
  },
  forrest: {
    note: 'He joined the army as a private and ended as a lieutenant general. Before the war he was a slave trader, and afterward he was a leader of the first Ku Klux Klan.',
  },
  franklin: {
    note: 'An engineer, he oversaw the building of the Capitol\'s new dome before the war. Later he ran the Colt gun factory.',
  },
  garfield: {
    note: 'As a boy he drove the mules that pulled a canal boat. As a congressman he published his own proof of the Pythagorean theorem. Then he became president.',
  },
  getty: {
    note: 'His class at West Point included General Sherman and General George Thomas, who became Union generals like him, and Ewell, who became a Confederate one.',
  },
  gibbon: {
    quote: 'General Gibbon, and I\'m still looking for the bastards who dressed my horse in white leggings!',
    note: 'His answer, the story goes, when old soldiers at a reunion asked who was at the door. He had made his brigade wear white leggings, and one morning found them on his horse.',
  },
  gordon: {
    note: 'He was hit five times at Antietam. He fell with his face in his cap, and later said he would have drowned in his own blood but for a bullet hole in the cap that let it drain.',
  },
  granger: {
    note: 'On June 19, 1865 he issued the order in Texas that all slaves were free. The day is now a national holiday, Juneteenth.',
  },
  grant: {
    note: 'Broke and dying of cancer, he raced to finish his memoirs for his family. His friend Mark Twain published them and gave him 70 percent. They made a fortune.',
  },
  gregg: {
    note: 'A lawyer with a passion for astronomy, botany and birds. He had his own private observatory.',
  },
  griffin: {
    quote: 'His name is Griffin and it\'s just his manner of speaking.',
    note: 'General Meade, calming General Grant, who had just heard Griffin storm in shouting at headquarters and wanted him arrested.',
  },
  hampton: {
    note: 'He hunted black bears alone in the woods, with a pack of hounds and a knife. He was one of the richest slaveholders in the South.',
  },
  hancock: {
    quote: 'They must be hard up for ammunition when they throw such shot as that.',
    note: 'Said when a nail was pulled from his wound at Gettysburg. It had come from his own saddle.',
  },
  hardee: {
    note: 'He wrote the drill manual that most officers learned from. Soldiers on both sides were trained with "Hardee\'s Tactics".',
  },
  hayes: {
    quote: 'An officer fit for duty who at this crisis would abandon his post to electioneer for a seat in Congress ought to be scalped.',
    note: 'He stayed with his men in 1864, wrote some letters to the voters, and won anyway. Later he was president.',
  },
  hazen: {
    note: 'The writer Ambrose Bierce, who served under him, called him "the best hated man I ever knew". He ended up in charge of the army\'s weather forecasts.',
  },
  heintzelman: {
    note: 'He was the first president of a silver mining company in Arizona. The mine became known for a massacre and a legend of buried treasure. He also used balloons to spy on the enemy.',
  },
  hoke: {
    note: 'After the war he was offered the job of governor of North Carolina. He turned it down: his father had died just after losing an election for the same job.',
  },
  hood: {
    quote: 'I suppose, General, they would have driven them into the river, and tried to swim out and capture the gunboats.',
    note: 'General Johnston had ordered a gentle push. He asked General Hood what his Texans would have done with an order to charge.',
  },
  hooker: {
    quote: 'People will think I am a highwayman or a bandit.',
    note: 'On his nickname, "Fighting Joe". It came from a printer who left the dash out of the headline "Fighting - Joe Hooker Attacks Rebels".',
  },
  hovey: {
    note: 'Orphaned at 15, he became the youngest judge on Indiana\'s supreme court at 34. So many of his recruits were young that they were called "Hovey\'s Babies".',
  },
  howard: {
    note: 'Known as "the Christian general". He lost his right arm in 1862. Kearny, who had lost his left, is said to have joked that they could now buy their gloves together.',
  },
  hunter: {
    note: 'In 1862 he freed the slaves in three states on his own authority. President Lincoln took the order back. Jefferson Davis ordered that Hunter be executed if he was ever caught.',
  },
  hurlbut: {
    note: 'Born in Charleston, he was sent back there by President Lincoln in March 1861 to find out how loyal South Carolina still was. "There is positively nothing to appeal to," he reported.',
  },
  jackson: {
    quote: 'Let us cross over the river, and rest under the shade of the trees.',
    note: 'His last words. A famous story says he was always sucking lemons, but his biographer thinks he simply liked fruit.',
  },
  jcdavis: {
    note: 'No relation of the Confederate president. In 1862 he shot and killed another Union general after a quarrel in a Louisville hotel. He was never convicted: the army was too short of generals.',
  },
  johnston: {
    quote: 'Johnston is a great soldier, but he had an unfortunate knack of getting himself shot in nearly every engagement.',
    note: 'Winfield Scott, joking after the war with Mexico.',
  },
  kearny: {
    quote: 'Don\'t worry, men, they\'ll all be firing at me!',
    note: 'He had lost his left arm in Mexico and charged with the reins in his teeth.',
  },
  kirbysmith: {
    note: 'As a boy he loved botany, but his parents wanted a soldier. In the war he ran everything west of the Mississippi, nicknamed "Kirby Smithdom". Then he taught mathematics and collected plants.',
  },
  leggett: {
    note: 'A lawyer, professor and school superintendent. After the war he was in charge of patents for the whole country, and founded a company that became part of General Electric.',
  },
  lewwallace: {
    quote: 'Shiloh and its slanders! Will the world ever acquit me of them?',
    note: 'He was blamed for arriving late at Shiloh, and it haunted him all his life. He is better remembered as the author of "Ben-Hur".',
  },
  logan: {
    note: 'As head of the Union veterans, he called for flowers to be laid on soldiers\' graves every May 30. That became Memorial Day.',
  },
  longstreet: {
    quote: 'Why do men fight who were born to be brothers?',
    note: 'Said of his old friend General Grant, who met him after the surrender at Appomattox with a cigar and an invitation to play cards.',
  },
  loring: {
    quote: 'Give them blizzards, boys!',
    note: 'This battle cry earned him the name "Old Blizzards". After the war he went to Egypt and became a general there.',
  },
  lyon: {
    note: 'He is said to have dressed up as a farm woman to spy on an enemy camp in St. Louis. Then he surrounded it with his troops.',
  },
  mansfield: {
    quote: 'You are firing on our own men!',
    note: 'His mistake at Antietam: they were Confederates. He was mortally wounded moments later, two days after he had taken command of his corps.',
  },
  mcarthur: {
    note: 'Born in Scotland, he put his men in Scottish caps. They were called the "Highland Brigade".',
  },
  mcclellan: {
    quote: 'Here is a paper with which, if I cannot whip Bobby Lee, I will be willing to go home.',
    note: 'Union soldiers had found a copy of General Lee\'s plans. He still waited about 18 hours to move.',
  },
  mcclernand: {
    quote: 'By God, sir, we are both relieved!',
    note: 'His joke on being handed the order that relieved him of command. He had first cried out in shock: "I am relieved!"',
  },
  mccook: {
    note: 'One of the "Fighting McCooks". His father, seven of his brothers and five of his cousins all served in the war.',
  },
  mcculloch: {
    note: 'A Texas Ranger who hated uniforms. He went into battle in a black velvet suit. As a young man he followed his neighbor, Davy Crockett, to Texas.',
  },
  mcdowell: {
    note: 'After the war he turned a neglected corner of San Francisco\'s army post, the Presidio, into a park with views of the Golden Gate.',
  },
  mclaws: {
    note: 'General Longstreet, his friend and classmate, had him court-martialed after a failed attack. The verdict was overturned. McLaws never fully forgave him.',
  },
  mcpherson: {
    note: 'He asked for leave to marry his fiancée, Emily Hoffman. General Sherman needed him and said no. He was killed at Atlanta, fighting the army of his old classmate General Hood.',
  },
  meade: {
    quote: 'More likely to destroy one\'s reputation than to add to it.',
    note: 'What he told his wife about commanding the army. Before the war he designed lighthouses.',
  },
  meagher: {
    note: 'Britain sentenced him to death for rebellion in Ireland, then shipped him to Tasmania instead. He escaped to New York and raised the Irish Brigade.',
  },
  opdycke: {
    note: 'At Franklin he argued with his commander and refused to put his men out in front of the lines. So they were in just the right place to stop the Confederate breakthrough.',
  },
  peabody: {
    quote: 'If I go under, it shall be in a manner that the old family shall feel proud of.',
    note: 'From a letter to his parents before Shiloh. He sent out the patrol that found the Confederate army, was scolded for it, and died that morning.',
  },
  pearce: {
    note: 'He spoke out against leaving the Union. Arkansas left anyway, and made him a general.',
  },
  pegram: {
    note: 'So nearsighted that he wore gold-rimmed glasses into battle. Asked to promote him, General Lee said he was too young, but that a man of 25 "is as good as he ever will be".',
  },
  pemberton: {
    note: 'A Pennsylvanian who fought for the South. Two of his younger brothers fought for the North.',
  },
  pickett: {
    quote: 'General Lee, I have no division.',
    note: 'His answer, it is said, when General Lee told him to rally his men after the charge. He was also known for his long, perfumed curls.',
  },
  pillow: {
    note: 'In Mexico his men dug a defensive ditch and piled the earth on the wrong side. When Buckner said General Grant would have loved to catch him, Grant replied that Pillow did more good commanding Confederates.',
  },
  polk: {
    quote: 'No, Sir, I am buckling the sword over the gown.',
    note: 'He was a bishop. Someone had asked if he was putting off the gown to take up the sword.',
  },
  pope: {
    note: 'He told his new army to stop talking about "lines of retreat". A few weeks later, after Second Bull Run, it needed one.',
  },
  porter: {
    note: 'Court-martialed after Second Bull Run for not attacking. Sixteen years later a board decided he had been right, and that he had probably saved the army.',
  },
  prentiss: {
    note: 'Before the war he made rope and worked as an auctioneer. At Shiloh he held on for hours at the Hornet\'s Nest before he had to surrender.',
  },
  price: {
    note: 'His soldiers called him "Old Pap". When the Confederacy fell he took some of them to Mexico rather than surrender.',
  },
  ramseur: {
    quote: 'Bear this message to my precious wife: I die a Christian and hope to meet her in heaven.',
    note: 'The day before he was shot at Cedar Creek, he had learned that he had a new baby daughter.',
  },
  relee: {
    quote: 'It is well that war is so terrible, else we should grow too fond of it.',
    note: 'Said while watching the battle of Fredericksburg. At West Point he went four years without a single demerit.',
  },
  reynolds: {
    note: 'He was secretly engaged to a woman named Kate Hewitt. Her parents only learned of it after he was killed at Gettysburg.',
  },
  rhanderson: {
    note: 'Nicknamed "Fighting Dick". After the war he tried growing cotton, went bankrupt, worked for a railroad, and ended as a state inspector of phosphate.',
  },
  rodes: {
    note: 'He left his teaching job in Virginia when the professorship he wanted went to someone else. That was General Stonewall Jackson, who later became his commander.',
  },
  rosecrans: {
    note: 'An inventor: he patented a kerosene lamp and a better way to make soap. One of his experimental "safety" lamps blew up and burned him badly.',
  },
  ruggles: {
    note: 'At Shiloh he lined up more than 50 cannons against the Hornet\'s Nest. It may have been the most guns anyone had ever gathered in North America.',
  },
  schofield: {
    note: 'Expelled from West Point for letting his class make rude jokes, he got himself taken back. One officer who voted to keep him out was General George Thomas, later his commander.',
  },
  schurz: {
    quote: 'My country, right or wrong; if right, to be kept right; and if wrong, to be set right.',
    note: 'As a young rebel in Germany he broke his old professor out of prison. Later he was a U.S. senator.',
  },
  sdlee: {
    note: 'As a young captain he was one of the men who delivered the last demand to Fort Sumter. He was later the first president of what is now Mississippi State University.',
  },
  sedgwick: {
    quote: 'They couldn\'t hit an elephant at this distance.',
    note: 'Among his last words. He was teasing his men for ducking when a sharpshooter hit him.',
  },
  seymour: {
    note: 'He had taught drawing at West Point. After the army he moved to Florence, Italy, and painted watercolors for the rest of his life.',
  },
  sheridan: {
    note: 'He named his horse Rienzi after a skirmish in Mississippi. After the war he fought to protect Yellowstone, but also led harsh campaigns against the Plains tribes.',
  },
  sherman: {
    quote: 'I will not accept if nominated and will not serve if elected.',
    note: 'On running for president. A flat refusal like this is still called a "Shermanesque statement".',
  },
  sickles: {
    note: 'He killed his wife\'s lover near the White House and was the first in America to get off by pleading temporary insanity. He gave his leg bones, lost at Gettysburg, to a museum.',
  },
  sigel: {
    quote: 'I\'m going to fight mit Sigel.',
    note: 'The proud slogan of his German-born soldiers. Some of them knew little more English than that.',
  },
  stanley: {
    note: 'He won the Medal of Honor at Franklin for leading a counterattack. He lost his horse, was shot in the neck, and had to borrow another horse to ride off.',
  },
  starkweather: {
    note: 'A Milwaukee lawyer, born in Cooperstown, New York. He later sat on the court-martial of the army\'s own surgeon general.',
  },
  steedman: {
    note: 'A printer by trade. At Nashville, General Thomas could not think why Schofield was sending General Grant telegrams against him. Steedman asked him who would get his job.',
  },
  stevenson: {
    note: 'He fought in the Mexican War, two Seminole wars and the Utah War, all before this one started.',
  },
  stuart: {
    note: 'At West Point his friends called him "Beauty", because he was not one. One officer said he was the only man he ever saw who was improved by a beard.',
  },
  sturgis: {
    quote: 'I don\'t care for John Pope one pinch of owl dung.',
    note: 'Said when he was told that his men had to wait, because the trains were needed to supply Pope\'s army.',
  },
  sumner: {
    note: 'He was the oldest man to lead an army corps in the war, and so loud they called him "Bull". Legend says a musket ball once bounced off his head.',
  },
  thomas: {
    note: 'A Virginian who stayed with the Union. His family turned his picture to the wall, destroyed his letters and never spoke to him again.',
  },
  tilghman: {
    note: 'He got down from his horse at Champion Hill to help aim a cannon, and was killed beside it. His son was serving on his staff.',
  },
  toombs: {
    quote: 'You will wantonly strike a hornet\'s nest which extends from mountain to ocean, and legions now quiet will swarm out and sting us to death.',
    note: 'His warning to Jefferson Davis not to fire on Fort Sumter. Davis did not listen.',
  },
  totten: {
    quote: 'Forward that caisson, G-d d--n you, sir!',
    note: 'A typical order from a man famous for his swearing. Some soldiers were said to walk half a mile just to listen to him for five minutes.',
  },
  tyler: {
    note: 'He had better luck with railroads than with battles. In his seventies he founded a town in Alabama and named it after his daughter-in-law, Annie: Anniston.',
  },
  upton: {
    note: 'At West Point he fought a duel with swords over an insult about him and the Black students at his old college. By 25 he had commanded infantry, cavalry and artillery.',
  },
  wadsworth: {
    note: 'One of the richest landowners in New York, with no military training at all. He volunteered at 53 because he thought it was his duty.',
  },
  warren: {
    note: 'General Sheridan removed him in the hour of victory at Five Forks. He spent years asking for an inquiry. It cleared him, but he had died a few months before.',
  },
  webster: {
    note: 'An engineer, he was chief of staff to both General Grant and General Sherman. At Shiloh he gathered the cannons that held the last line at the river.',
  },
  weightman: {
    note: 'He was thrown out of West Point for planning a duel. Years later in Santa Fe, a famous explorer drew a pistol on him in a quarrel, and Weightman killed him with a knife.',
  },
  wfsmith: {
    note: 'Known to his friends as "Baldy". He was praised as a hero in one campaign and blamed for failure in the next, more than once.',
  },
  wheeler: {
    quote: 'Let\'s go, boys! We\'ve got the damn Yankees on the run again!',
    note: 'What he is said to have shouted in Cuba in 1898. He was a U.S. general by then, and they were Spaniards.',
  },
  whlwallace: {
    note: 'His wife came to surprise him on the morning of Shiloh. He was shot that day, and died three days later in her arms. "We meet in heaven," he told her.',
  },
  wilder: {
    note: 'When the army was slow to give his men fast-firing rifles, he arranged bank loans so that they could buy their own. With those and long hatchets, they became the "Lightning Brigade".',
  },
  wilson: {
    note: 'His cavalry captured Jefferson Davis in 1865. He served in China at 63, and went to a king\'s coronation in London for President Theodore Roosevelt.',
  },
  woodt: {
    note: 'At Chickamauga he obeyed an order he knew was odd, and moved his men out of the line just as the enemy attacked. The gap lost the battle.',
  },
  wright: {
    note: 'He politely invited President Lincoln to watch the fighting at Fort Stevens, and was horrified when he said yes. Lincoln came under fire. Wright later helped finish the Washington Monument.',
  },
  lincoln: {
    note: 'The only president with a patent, for lifting boats over shallow water. He grew his beard because an 11-year-old girl, Grace Bedell, wrote to say it would suit him.',
  },
  seward: {
    note: 'He bought Alaska from Russia in 1867 for 7.2 million dollars. People who thought it was worthless called it "Seward\'s Folly".',
  },
  stanton: {
    note: 'As a lawyer he once snubbed a lanky colleague from Illinois and shut him out of a big case. Years later that man, Abraham Lincoln, made him Secretary of War.',
  },
  chase: {
    note: 'He was in charge of the new paper money, and put his own face on the one dollar bill. He wanted to be president.',
  },
  welles: {
    note: 'A newspaperman with a huge beard and little experience of ships. President Lincoln called him "Neptune". He built one of the largest navies in the world, and kept a sharp-tongued diary.',
  },
  ajohnson: {
    note: 'He never went to school. He was bound to a tailor as a boy, and learned by listening to people who came to the shop to read to the workers.',
  },
  stevens: {
    quote: 'I believe I told you he would not steal a red-hot stove. I will now take that back.',
    note: 'President Lincoln had asked if Simon Cameron was a thief. "I don\'t think he would steal a red-hot stove," he had said. Cameron wanted an apology.',
  },
  douglass: {
    quote: 'I would unite with anybody to do right and with nobody to do wrong.',
    note: 'He was the most photographed American of his century, and never smiled for the camera, so that no one could make a caricature of him.',
  },
  jeffdavis: {
    note: 'As a cadet he was arrested over the West Point eggnog riot of 1826. In 1865 he was caught with a black shawl over his head, and cartoonists drew him in a dress.',
  },
  stephens: {
    note: 'He was so thin that he often weighed under 100 pounds. In 1861 he said plainly that the Confederacy was built on slavery. After the war he denied that it had been the cause.',
  },
  benjamin: {
    note: 'He escaped to England with almost nothing, started again as a lawyer in his fifties, and rose to the top of that profession too.',
  },
  seddon: {
    note: 'He was Secretary of War longer than any other Confederate, and there were several. After the war he spent months in prison, and then went back to his farm.',
  },
  mallory: {
    note: 'He knew the South could never build as many ships as the North, so he bet on iron ones. The first was made from a burned Union ship, the Merrimack.',
  },
  memminger: {
    note: 'An orphan from Germany, he was raised by a future governor of South Carolina. He hated paper money, but had to print so much that it became almost worthless.',
  },
  reagan: {
    note: 'His post office made a profit, which is rare for any post office, even in peacetime. He started it by hiring men away from the U.S. Post Office.',
  },
  vance: {
    note: 'He was making a speech for staying in the Union, with his hand in the air, when the news came that war had begun. He used to say that when the hand came down, he was for the South.',
  },
  u_private: {
    note: 'Soldiers lived on a hard cracker called hardtack. It was so tough, and so often full of bugs, that they called it "tooth dullers" and "worm castles".',
  },
  u_sergeant: {
    quote: 'Boys, I only did my duty; the old flag never touched the ground!',
    note: 'Sergeant William Carney of the 54th Massachusetts, who carried its flag back from Fort Wagner with several wounds. He received the Medal of Honor.',
  },
  drummer: {
    note: 'Johnny Clem ran away to join the army at about nine. He became a sergeant at twelve, stayed in uniform, and retired as a general in 1915.',
  },
  gunner: {
    note: 'The men of a gun crew were known by numbers, each with one job. If one was hit, the next man took over his job as well as his own.',
  },
  c_private: {
    note: 'A favorite Southern song was about eating peanuts, "Goober Peas". In it a general hears what he thinks is enemy rifle fire. It is the Georgia militia, cracking peanuts.',
  },
  veteran: {
    note: 'Between battles, enemies traded. Confederates had tobacco and Union men had coffee, so they sent both across the rivers in little toy boats.',
  },
  boy: {
    note: 'An old story says boys wrote the number 18 on a slip of paper and put it in their shoe. Then they could swear to the recruiter that they were "over 18".',
  },
  c_sergeant: {
    note: 'At Fredericksburg, a Confederate sergeant named Richard Kirkland is said to have climbed over the stone wall to bring water to wounded Union soldiers. The shooting stopped for him.',
  },
  nurse: {
    note: 'At Antietam a bullet went through Clara Barton\'s sleeve and killed the man she was caring for. She said she never mended the hole. Later she founded the American Red Cross.',
  },
  surgeon: {
    note: 'The idea that soldiers bit on a bullet during surgery is mostly a myth. Nearly all big operations were done with chloroform or ether.',
  },
  chaplain: {
    note: 'At Gettysburg, Father William Corby climbed on a rock and blessed the whole Irish Brigade before it went into the fight. His statue stands there now.',
  },
  telegrapher: {
    note: 'One teenage telegraph operator during the war lost more than one job because he did experiments at work. His name was Thomas Edison.',
  },
  reporter: {
    quote: 'If I killed them all, there would be news from Hell before breakfast.',
    note: 'General Sherman on reporters, or so the story goes. He once had one court-martialed.',
  },
  farmer: {
    note: 'Wilmer McLean\'s farm was in the first battle of Bull Run, so he moved somewhere quieter: Appomattox Court House. General Lee surrendered to General Grant in his parlor.',
  },
  freedwoman: {
    note: 'Susie King Taylor learned to read in secret schools while enslaved. At 14 she was teaching others in a Union camp, and she later wrote a book about her war.',
  },
  freedman: {
    note: 'In 1862 Robert Smalls, an enslaved pilot, put on the captain\'s hat and sailed a Confederate ship out of Charleston, past all the forts, to freedom. Later he was elected to Congress.',
  },
};
