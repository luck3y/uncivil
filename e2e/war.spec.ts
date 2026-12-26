// The whole war, made of one side's campaigns, and the question before a battle in progress is given up.
import { expect, test, type Game } from './game';
import { comingSoon } from '../src/scenario/openPlans';

/** Put campaigns in the player's save, each with all of its battles won, and open the game again. */
async function finished(game: Game, campaigns: Record<string, string[]>) {
  const all = Object.fromEntries(Object.entries(campaigns).map(([id, battles]) => [id, { side: 'union', annihilation: false, advanced: [], order: battles, results: Object.fromEntries(battles.map((b) => [b, { winner: 'union', turn: 7, left: { union: 0.5, confederate: 0.3 }, reason: 'rout', detail: '' }])) }]));
  await game.page.evaluate((save) => {
    const { last } = JSON.parse(localStorage.getItem('uncivil.profiles')!) as { last: string };
    localStorage.setItem(`uncivil.campaign@${last}`, save);
  }, JSON.stringify({ current: Object.keys(campaigns)[0], done: Object.keys(campaigns), all }));
  await game.open();
}

const POTOMAC = ['fort-sumter-1861', 'bull-run-1861', 'seven-pines-1862', 'gaines-mill-1862', 'malvern-hill-1862', 'second-bull-run-1862', 'chantilly-1862'];

const theWar = async (game: Game) => {
  test.skip(comingSoon('war'), 'the whole war is not offered for now');
  await finished(game, { 'potomac-1': POTOMAC });
  await game.press('Play game');
  await game.press('Campaigns');
  await game.at('campaigns');
  await game.press(/^The Whole War/);
  // a campaign fought by itself counts
  await game.sees(/^1 of 10 campaigns finished/);
  await game.press('Continue the war');
  // the scene that leads to the Far West, its own three, and the front page
  await game.sees(/^The Army of the Potomac can rest/);
  await game.press('Next');
  await game.sees(/^Missouri, 1861/);
  await game.press('Skip');
  await game.press(/^To the war/);
  await game.at('campaign');
  await game.sees(/The Whole War: campaign 2 of 10/);
  // and it goes on from the main menu
  await game.open();
  await game.press('Continue campaign');
  await game.at('campaign');
  await game.sees(/The Whole War: campaign 2 of 10/);
};

test('the whole war goes on from one campaign to the next', async ({ game }) => theWar(game));

const soon = async (game: Game, phone: boolean) => {
  await game.press('Play game');
  await game.press('Campaigns');
  await game.at('campaigns');
  for (const [side, name] of [['Union', /^Sherman and Thomas/], ['Union', /^The Whole War/], ['Confederate', /^Army of Northern Virginia I\b/]] as const) {
    await game.press(side);
    await game.press(name);
    await game.sees(/Coming soon: this campaign can't be played yet/);
    for (const label of ['Lead the Union', 'Lead the Confederacy', 'Watch the computer']) expect(await game.shows(label)).toBe(false);
    if (phone) await game.press('Campaigns');
  }
  await game.press('Union');
  await game.press(/^Army of the Potomac I\b/);
  await game.sees('Lead the Union');
};

test('a campaign that is coming soon can be looked at, but not begun', async ({ game }) => soon(game, false));

test('a campaign begun before it was closed is not offered on the main menu', async ({ game }) => {
  await finished(game, { 'far-west': ['wilsons-creek-1861'] });
  await game.sees('Play game');
  expect(await game.shows('Continue campaign')).toBe(false);
});

test('the Battles tab lists every battle of a campaign, also of one that is coming soon', async ({ game }) => {
  await finished(game, { 'potomac-1': POTOMAC });
  await game.press('Play game');
  await game.press('Campaigns');
  await game.press(/^Army of the Potomac I\b/);
  await game.press('Battles');
  await game.sees('Seven Pines');
  await game.sees('★ Won');
  await game.press(/^Sherman and Thomas/);
  await game.sees('Kennesaw Mountain');
  await game.press(/^The Whole War/);
  await game.sees('Appomattox Court House');
});

test('pointing at a mark on the timeline names the battle', async ({ game }) => {
  await finished(game, { 'potomac-1': POTOMAC });
  await game.press('Play game');
  await game.press('Campaigns');
  await game.press('Timeline');
  await game.sees('A battle fought');
  const at = await game.page.evaluate(() => {
    const walk = (list: { name: string; x: number; y: number; list?: never[] }[]): { x: number; y: number } | null => {
      for (const o of list) {
        const hit = o.name === 'mark bull-run-1861' ? { x: o.x, y: o.y - 3 } : o.list && walk(o.list);
        if (hit) return hit;
      }
      return null;
    };
    return walk(window.__game!.scene.getScene('campaigns').children.list as never);
  });
  await game.pointAt(at!.x, at!.y);
  await game.sees(/Bull Run, July 21, 1861: won/);
  await game.pointAt(at!.x, 20); // and away from it
  await expect.poll(() => game.shows(/Bull Run, July 21, 1861: won/)).toBe(false);
});

test('a battle in progress is not given up without asking', async ({ game }) => {
  const asks = 'Give up your battle in progress?';
  await game.option('Skip dialog');
  await game.start(/Shiloh/, 'Command the Union');
  await game.press('To battle');
  await game.ready();
  await game.open();
  await game.sees('Resume battle');
  await game.press('Play game');
  await game.press('Tutorial');
  await game.sees(asks);
  await game.press('Cancel');
  await expect.poll(() => game.shows(asks)).toBe(false);
  await game.at('title');
  await game.press('Select battle');
  await game.at('select');
  await game.press(/Fort Henry/);
  await game.press('Command the Union');
  await game.sees(asks);
  // the key for back only puts the question away
  await game.page.keyboard.press('Escape');
  await expect.poll(() => game.shows(asks)).toBe(false);
  await game.at('select');
  await game.press('Command the Union');
  await game.press('Resume it');
  await game.at('battle');
  await game.ready();
  expect(await game.battle((b) => (b.state as unknown as { scenario: { title: string } }).scenario.title)).toBe('Shiloh');
  await game.open();
  await game.press(/^(Play game|Custom battle)$/);
  await game.press('Select battle');
  await game.press(/Fort Henry/);
  await game.press('Command the Union');
  await game.press('Give it up');
  await game.at('battle');
  await expect.poll(() => game.battle((b) => (b.state as unknown as { scenario: { title: string } }).scenario.title)).toBe('Fort Henry');
});

test.describe('on a phone', () => {
  test.use({ phone: true, viewport: { width: 844, height: 390 } });
  test('the whole war goes on from one campaign to the next', async ({ game }) => theWar(game));
  test('a campaign that is coming soon can be looked at, but not begun', async ({ game }) => soon(game, true));
});
