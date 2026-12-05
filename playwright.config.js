// End-to-end checks for the built site (npm run build), run in Chromium against a static
// server that serves it under /portfolio/, like GitHub Pages does.
// Run: npm test   (needs `npx playwright install chromium` once)
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.js',   // tests/unit/*.test.ts belong to Vitest (npm run test:unit)
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173/portfolio/',
    trace: 'off',
    // Use a preinstalled Chromium (PW_CHROMIUM=path) or an installed browser (PW_CHANNEL=msedge or chrome), else Playwright's own.
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {},
  },
  webServer: {
    command: 'node scripts/serve.ts 4173',
    url: 'http://127.0.0.1:4173/portfolio/index.html',
    reuseExistingServer: !process.env.CI,
  },
});
