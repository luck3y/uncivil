import { defineConfig } from '@playwright/test';

// The tests of the screens: the built game in dist/, in a browser that nobody sees. Run `npm run build` first.
const PORT = 4179;

export default defineConfig({
  testDir: 'e2e',
  timeout: 45_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: 2, // each keeps several processors busy, drawing without a graphics card
  retries: process.env.CI ? 1 : 0, // one that then passes is listed as flaky
  reporter: process.env.CI ? [['list'], ['github'], ['json', { outputFile: 'screen-results.json' }]] : 'list',
  outputDir: 'e2e-results',
  use: {
    baseURL: `http://localhost:${PORT}/`,
    viewport: { width: 1280, height: 720 },
    serviceWorkers: 'block', // it would keep an old build
    screenshot: 'only-on-failure',
  },
  webServer: { command: `npx vite preview --port ${PORT} --strictPort`, url: `http://localhost:${PORT}/`, reuseExistingServer: false },
});
