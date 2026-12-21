import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:5173',
    channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL || undefined,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://127.0.0.1:5173/api/health',
    reuseExistingServer: false,
    timeout: 60000,
    env: {
      MONGODB_URI: process.env.E2E_MONGODB_URI || 'mongodb://127.0.0.1:27017/sprintdesk_e2e',
    },
  },
});

