// A campaign as it is played: from its map to a battle, and back to the map with the result.
import { expect, test, type Game } from './game';

const firstBattle = async (game: Game) => {
  await game.option('Skip dialog');
  await game.press('Play game');
  await game.press('Campaigns');
  await game.at('campaigns');
  await game.press(/^Army of the Potomac I\b/);
  await game.press('Lead the Union');
  // a name in the opening scene opens that person's page from the People screen
  await game.press('link to lincoln');
  await game.sees('Find out more on Wikipedia');
  await game.press('Close');
  await game.press('Skip'); // the scenes that open it
  await game.press(/^To the war/);
  await game.at('campaign');
  // and so does one in the description of a battle
  await game.press('link to anderson');
  await game.sees('Find out more on Wikipedia');
  await game.press('Close');
  // a place's, too
  await game.press('link to fort-sumter');
  await game.sees('In one battle');
  await game.press('Close');
  await game.press('March to battle');
  await game.at('battle');
  await game.press('To battle');
  await game.ready();
  // the last turn: whoever holds the fort at the end of it has won
  await game.battle((b) => {
    const s = b.state as unknown as { turn: number; scenario: { turnLimit: number } };
    s.turn = s.scenario.turnLimit;
  });
  await game.page.keyboard.press('e');
  await game.press(/^End turn/); // units can still act
  await expect.poll(() => game.battle((b) => b.mode), { message: 'the battle is over', timeout: 60_000 }).toBe('over');
  await game.press('Continue'); // the newspaper
  await game.sees('VICTORY');
  await game.press('Continue campaign');
  await game.at('campaign');
  await game.sees(/Conditions and Weather: From morning to late afternoon\. Usual for July/);
  expect(await game.shows(/Fort Sumter was a victory/)).toBe(false); // that is on its own page
};

test('a battle of a campaign is fought from its map, and the campaign goes on to the next', { tag: '@smoke' }, async ({ game }) => {
  await firstBattle(game);
  const kept = () => game.page.evaluate(() => {
    const { last } = JSON.parse(localStorage.getItem('uncivil.profiles')!) as { last: string };
    const c = (JSON.parse(localStorage.getItem(`uncivil.campaign@${last}`)!) as { all: Record<string, { results: Record<string, { winner: string }> }> }).all['potomac-1'];
    return Object.entries(c.results).map(([id, r]) => `${id} ${r.winner}`);
  });
  expect(await kept()).toEqual(['fort-sumter-1861 union']);
  // a click on the finished battle tells of that one, and the way on leads back
  const marker = await game.page.evaluate(() => {
    const zone = window.__game!.scene.getScene('campaign').children.getByName('marker fort-sumter-1861') as Phaser.GameObjects.Zone;
    return { x: zone.x, y: zone.y };
  });
  expect(await game.page.evaluate(() => window.__game!.scene.getScene('campaign').children.list.filter((o) => /^stars [123] fort-sumter-1861$/.test(o.name)).length)).toBe(1); // over it
  await game.clickAt(marker.x, marker.y);
  await game.sees(/Fort Sumter was a victory\. It went differently in the real war, where the Confederates won\./);
  await game.sees(/Conditions and Weather: Starts before dawn .* there may be heavy rain later in the battle/);
  await game.sees(/[★☆]{3} Won, [123] of 3 stars/); // on the label under the mouse
  for (const way of ['What the papers said', 'Fight it again']) await game.sees(way);
  expect(await game.shows('March to battle')).toBe(false);
  await game.press('What the papers said');
  await game.press('Back to the campaign');
  await game.press('Next: First Bull Run');
  await game.sees('March to battle');
  // it goes on from the main menu, with the next battle
  await game.open();
  expect(await game.shows('Resume battle')).toBe(false);
  await game.press('Continue campaign');
  await game.at('campaign');
  await game.press('March to battle');
  await game.at('battle');
  expect(await game.battle((b) => (b.state as unknown as { scenario: { id: string } }).scenario.id)).toBe('bull-run-1861');
});
