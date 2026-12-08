import { expect, test } from '@playwright/test';

test('opens the production shell and API from the same origin', async ({ page }) => {
  page.on('pageerror', (error) => console.error('Browser error:', error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
  await page.getByRole('link', { name: 'Members' }).click();
  await expect(page.getByRole('heading', { name: 'Members' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Members' })).toBeVisible();
  const health = await page.request.get('/api/health');
  expect(health.status()).toBe(200);
  expect(await health.json()).toEqual({ status: 'ok' });
});
