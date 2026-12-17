import { defineConfig, devices } from '@playwright/test';
import { config } from './src/config/env';

const deviceByBrowser = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
  webkit: devices['Desktop Safari'],
} as const;

export default defineConfig({
  testDir: './src/tests',
  outputDir: `${config.reportsDir}/test-results`,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: config.retries,
  workers: config.workers,
  reporter: [
    ['list'],
    ['html', { outputFolder: `${config.reportsDir}/html`, open: 'never' }],
    ['junit', { outputFile: `${config.reportsDir}/junit.xml` }],
    ['json', { outputFile: `${config.reportsDir}/results.json` }],
  ],
  use: {
    baseURL: config.baseUrl,
    headless: config.headless,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [{ name: config.browser, use: { ...deviceByBrowser[config.browser] } }],
});
