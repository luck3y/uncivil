// The two boxes that write to the author's Google Form. Nothing is sent from here: the request is caught on the way.
import { expect, test, type Game } from './game';

/** What the game would have sent to the form, by question. */
const caught = async (game: Game) => {
  const sent: URLSearchParams[] = [];
  await game.page.route('https://docs.google.com/**', async (route) => {
    sent.push(new URLSearchParams(route.request().postData() ?? ''));
    await route.fulfill({ status: 200, body: '' });
  });
  return sent;
};

test('feedback goes to the form marked as feedback, with the email only if it is given', async ({ game }) => {
  const sent = await caught(game);
  const { page } = game;
  await game.press('Feedback');
  await page.getByRole('button', { name: 'Send feedback' }).click(); // nothing written yet
  await page.getByLabel('Your feedback').fill('More wagons, please');
  await page.getByRole('button', { name: 'Send feedback' }).click();
  await expect(page.getByText('Your feedback has been sent.')).toBeVisible();
  expect(sent).toHaveLength(1);
  expect([sent[0].get('entry.1626048581'), sent[0].get('entry.1021316246'), sent[0].get('entry.1725234315')]).toEqual(['[FEEDBACK] More wagons, please', '[FEEDBACK]', '']);
  await page.getByRole('button', { name: 'Close' }).click();
  // and the menu can be used again
  await game.press('Feedback');
  await page.getByLabel(/^Your email/).fill('somebody@example.com');
  await page.getByLabel('Your feedback').fill('Me again');
  await page.getByRole('button', { name: 'Send feedback' }).click();
  await expect(page.getByText('Your feedback has been sent.')).toBeVisible();
  expect(sent[1].get('entry.1725234315')).toBe('somebody@example.com');
});

test('a bug report says what happened and what the game knows, and is not marked as feedback', async ({ game }) => {
  const sent = await caught(game);
  const { page } = game;
  await game.press('Report a bug');
  await page.getByLabel('What happened?').fill('A mule is stuck');
  await page.getByRole('button', { name: 'Send report' }).click();
  await expect(page.getByText('Your report has been sent.')).toBeVisible();
  expect([sent[0].get('entry.1626048581'), sent[0].get('entry.1021316246')]).toEqual(['A mule is stuck', 'none yet']);
  expect(sent[0].get('entry.1102394869')).toContain('Difficulty:');
});

test.describe('on a phone', () => {
  test.use({ phone: true, viewport: { width: 844, height: 390 } });
  test('the whole feedback box fits on the screen', async ({ game }) => {
    await game.press('Feedback');
    await expect(game.page.getByRole('button', { name: 'Send feedback' })).toBeInViewport({ ratio: 1 });
  });
  test('a tap beside the box closes it only while nothing is written', async ({ game }) => {
    const { page } = game;
    const what = page.getByLabel('What happened?');
    await game.press('Report a bug');
    await expect(page.getByRole('button', { name: 'Send report' })).toBeInViewport({ ratio: 1 });
    await what.fill('A mule is stuck');
    await page.mouse.click(4, 200);
    await expect(what).toHaveValue('A mule is stuck');
    await what.fill('');
    await page.mouse.click(4, 200);
    await expect(what).toHaveCount(0);
  });
});
