import { defineConfig } from 'vitest/config';

// The tests run without a browser: the rules, the campaigns and the saves don't draw anything.
export default defineConfig({
  define: { __VERSION__: '"test"', __BUILD__: '"test"' },
  test: { include: ['tests/**/*.test.ts'], setupFiles: ['tests/setup.ts'], testTimeout: 60_000 },
});
