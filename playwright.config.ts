import { existsSync } from 'node:fs';
import process from 'node:process';
import { defineConfig } from '@playwright/test';

const SYSTEM_CHROME_WIN = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const useSystemChrome =
  !process.env.CI &&
  !process.env.PLAYWRIGHT_USE_BUNDLED &&
  process.platform === 'win32' &&
  existsSync(SYSTEM_CHROME_WIN);

const previewPort = Number(process.env.PLAYWRIGHT_PREVIEW_PORT ?? 4173);
const baseURL = `http://127.0.0.1:${previewPort}`;

export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    channel: useSystemChrome ? 'chrome' : undefined,
  },
  projects: [
    {
      name: 'chromium-desktop-1280',
      use: {
        browserName: 'chromium',
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: 'chromium-mobile-360',
      use: {
        browserName: 'chromium',
        viewport: { width: 360, height: 800 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --host 127.0.0.1 --port ${previewPort} --strictPort`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
