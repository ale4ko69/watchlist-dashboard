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

test('downloaded demo CSV can be uploaded for Max', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Member', { exact: true }).selectOption('max');
  await page.getByLabel('Overlap').selectOption('shared');
  await page.getByRole('link', { name: 'Members' }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download demo CSV' }).click();
  const download = await downloadPromise;
  await page.getByLabel('Select member').selectOption('max');
  await page.getByLabel('CSV file').setInputFiles(await download.path());
  await page.getByRole('button', { name: 'Import', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Watchlist imported.');
  await expect(page.getByText(/Latest import: accepted/)).toBeVisible();
  await page.getByRole('link', { name: 'Overview' }).click();
  await expect(page.getByLabel('Member', { exact: true })).toHaveValue('max');
  await expect(page.getByLabel('Overlap')).toHaveValue('shared');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('row', { name: /LUMA/ })).toContainText('Anna, Max');
});

test('About guides visitors to Members and Overview', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('heading', { name: 'About this dashboard' })).toBeVisible();
  await page.locator('article').getByRole('link', { name: 'Members' }).click();
  await expect(page.getByRole('heading', { name: 'Members' })).toBeVisible();
  await page.getByRole('link', { name: 'About' }).click();
  await page.locator('article').getByRole('link', { name: 'Overview' }).click();
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
});
