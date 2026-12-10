import { expect, test } from '@playwright/test';

const FRAMES_TO_WAIT = 30;
const BOOT_TIMEOUT_MS = 30_000;

test('boots to a running canvas with no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/');
  await expect(page.locator('#app canvas')).toBeVisible();

  await page.waitForFunction((n) => (window.__BUZHOU__?.frame ?? 0) >= n, FRAMES_TO_WAIT, {
    timeout: BOOT_TIMEOUT_MS,
  });
  const tick = await page.evaluate(() => window.__BUZHOU__?.tick ?? 0);
  expect(tick).toBeGreaterThan(0);

  expect(errors).toEqual([]);
});
