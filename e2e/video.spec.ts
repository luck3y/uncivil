// A replay saved as a video: a real file, that plays.
import { readFile } from 'node:fs/promises';
import { expect, test } from './game';

// the Chromium that comes with Playwright cannot write this kind of video; Chrome can, and GitHub's computers have it
test.use({ channel: 'chrome' });

test('a turn of a replay is saved as a video that plays', async ({ game }) => {
  await game.press('Intel');
  await game.press('Replays');
  await game.at('replays');
  const choosing = game.page.waitForEvent('filechooser');
  await game.press('Load from a file');
  await (await choosing).setFiles('tests/old/replay-2026-12-23.json');
  await game.press('Save as video');
  const box = game.page.getByRole('dialog', { name: 'Save as video' });
  await box.getByLabel('Speed').selectOption('10 times');
  await box.getByLabel('To the end of').selectOption('Turn 1');
  await box.getByLabel('Show the dialog').uncheck();
  await box.getByLabel('The battle summary at the end').uncheck();
  const saving = game.page.waitForEvent('download', { timeout: 100_000 });
  await box.getByRole('button', { name: 'Make the video' }).click();
  const file = await saving;
  expect(file.suggestedFilename()).toMatch(/seven-pines.*\.mp4$/);
  await game.at('replays');
  await game.sees(/^Saved .*\.mp4/);
  // the browser itself says how long it is, and how large the picture
  const bytes = (await readFile(await file.path())).toString('base64');
  const video = await game.page.evaluate(async (b64) => {
    const v = document.createElement('video');
    v.src = URL.createObjectURL(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'video/mp4' }));
    await new Promise((done, failed) => {
      v.onloadeddata = done;
      v.onerror = () => failed(new Error(v.error?.message));
    });
    return { seconds: v.duration, w: v.videoWidth, h: v.videoHeight };
  }, bytes);
  expect(video).toMatchObject({ w: 1280, h: 720 });
  expect(video.seconds).toBeGreaterThan(2);
});
