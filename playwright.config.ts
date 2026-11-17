import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import process from 'node:process';
import { defineConfig } from '@playwright/test';

const SYSTEM_CHROME_WIN = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const useSystemChrome =
  !process.env.CI &&
  !process.env.PLAYWRIGHT_USE_BUNDLED &&
  process.platform === 'win32' &&
  existsSync(SYSTEM_CHROME_WIN);

const serverPort = Number(process.env.PLAYWRIGHT_PREVIEW_PORT ?? 4173);
const baseURL = `http://127.0.0.1:${serverPort}`;
const e2eSqlitePath = join(tmpdir(), `smc-e2e-${Date.now()}.sqlite`);
export const E2E_ADMIN_TOKEN = 'e2e-admin-secret-token-2026-verified';

export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  workers: 1,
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
      testMatch: /t14-acceptance\.spec\.ts/,
      use: {
        browserName: 'chromium',
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: 'chromium-mobile-360',
      testMatch: /t14-acceptance\.spec\.ts/,
      use: {
        browserName: 'chromium',
        viewport: { width: 360, height: 800 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'fullstack-end-to-end',
      testMatch: /fullstack-flow\.spec\.ts/,
      use: {
        browserName: 'chromium',
        viewport: { width: 1280, height: 800 },
      },
    },
  ],
  webServer: {
    command: 'npm run build && node --experimental-strip-types server/nodeServer.ts',
    url: `${baseURL}/api/v1/health`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      PORT: String(serverPort),
      HOST: '127.0.0.1',
      SMC_SQLITE_PATH: e2eSqlitePath,
      SMC_ADMIN_TOKEN: E2E_ADMIN_TOKEN,
    },
  },
});
