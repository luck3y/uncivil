// The tutorial, lesson by lesson, with the clicks that each asks for.
import { expect, test } from './game';

type Point = { x: number; y: number };
type Task = { endTurn?: true; look?: string; unit?: string; to?: Point; target?: string; capture?: boolean; march?: Point; work?: string; at?: Point };
type Lessons = { step: number; mode: string; state: { result: unknown; scenario: { tutorial: { steps: { title: string; task: Task }[] } } } };
const WORK: Record<string, string> = { bridge: 'Lay bridge', burn: 'Burn bridge', dig: 'Dig in', tend: 'Tend wounded', dismount: 'Dismount' };

test('every lesson of the tutorial can be done', async ({ game }) => {
  test.setTimeout(400_000); // 29 lessons: more than a minute here, and several times that on a slow computer
  // hurried along, the talk and the guns of the whole lesson would sound within a minute, more than the browser can take
  for (const sound of ['Music', 'Sounds']) await game.option(sound);
  await game.press('Play game');
  await game.press('Tutorial');
  await game.at('battle');
  await game.battle((b) => void (b.state.rngState = 12345)); // the same luck every time
  await game.press('Begin');
  await game.listen();
  const now = () => game.battle((b) => {
    const s = b as unknown as Lessons;
    return { step: s.step, lesson: s.state.result ? undefined : s.state.scenario.tutorial.steps[s.step] };
  });
  const clickUnit = async (id: string) => {
    const u = (await game.unit(id))!;
    await game.clickTile(u.x, u.y);
  };
  const done: string[] = [];
  for (let at = await now(); at.lesson; at = await now()) {
    const { title, task } = at.lesson;
    if (task.endTurn) {
      await game.page.keyboard.press('e');
      await game.frames(2);
      if (await game.shows(/^End turn anyway/)) await game.press(/^End turn anyway/);
    } else if (task.look) await clickUnit(task.look);
    else {
      await clickUnit(task.unit!);
      const goal = task.march ?? task.to!;
      await game.clickTile(goal.x, goal.y);
      await game.press(task.target ? 'Attack' : task.capture ? 'Capture' : task.work ? WORK[task.work] : task.march ? 'March' : 'Wait');
      if (task.target) await clickUnit(task.target);
      // with more places than one to do it, the game asks where
      else if (task.at && (await game.battle((b) => b.mode)) === 'targeting') await game.clickTile(task.at.x, task.at.y);
    }
    await expect.poll(async () => (await now()).step, { message: `"${title}" is done`, timeout: 30_000, intervals: [50] }).toBeGreaterThan(at.step);
    done.push(title);
    await game.listen();
    if (task.capture) {
      expect(await game.shows(/win it back/i), 'nobody has to win it back in a lesson').toBe(false); // it was written over the list of lessons
      if (process.env.LOOK) await game.page.screenshot({ path: `${process.env.LOOK}/tut.png` });
    }
  }
  expect(done.length).toBeGreaterThanOrEqual(26);
  // what is said at the end, until the result is up
  await expect.poll(async () => {
    const over = await game.shows('LESSON COMPLETE');
    if (!over) await game.page.keyboard.press('Space');
    return over;
  }, { message: 'the last lesson is over', timeout: 60_000, intervals: [50] }).toBe(true);
  await game.press('Main menu');
  await game.at('title');
});
