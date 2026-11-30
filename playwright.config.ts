import { defineConfig } from '@playwright/test';

// Astro 7 runs `astro dev` / `astro preview` as detached background daemons, so
// they cannot back Playwright's webServer. The smoke tests run against the built
// site served in the foreground instead (run `pnpm build` first).
export default defineConfig({
  testDir: './tests',
  // tests/i18n.test.ts is a Vitest suite; Playwright only runs the *.spec.ts smoke tests.
  testMatch: '**/*.spec.ts',
  use: { baseURL: 'http://localhost:4321' },
  webServer: {
    command: 'node scripts/serve-dist.mjs',
    port: 4321,
    reuseExistingServer: !process.env.CI,
  },
});
