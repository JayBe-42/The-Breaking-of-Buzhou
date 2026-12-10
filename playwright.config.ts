import { defineConfig, devices } from '@playwright/test';
import { HEADLESS_WEBGL_ARGS, SHOT_VIEWPORT } from './scripts/browserArgs';

const PORT = 5173;
const isCI = Boolean(process.env['CI']);

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    viewport: SHOT_VIEWPORT,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: SHOT_VIEWPORT, launchOptions: { args: HEADLESS_WEBGL_ARGS } },
    },
  ],
  webServer: {
    command: 'npm run dev -- --strictPort',
    port: PORT,
    reuseExistingServer: !isCI,
  },
});
