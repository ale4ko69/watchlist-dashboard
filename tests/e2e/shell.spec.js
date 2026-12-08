import { expect, test } from '@playwright/test';

async function navigate(page, name) {
  await page.getByRole('button', { name: 'Open Watchlist menu' }).click();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name }).click();
}

async function choose(page, label, option) {
  await page.getByRole('button', { name: new RegExp(label) }).click();
  await page.getByRole('option', { name: option, exact: true }).click();
}

test('navigation drawer works with keyboard and pages render after reload', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  const toggle = page.getByRole('button', { name: 'Open Watchlist menu' });
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Watchlist navigation' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await navigate(page, 'Members');
  await expect(page.getByRole('heading', { name: 'Members' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Members' })).toBeVisible();
  expect((await page.request.get('/api/health')).status()).toBe(200);
});

test('downloaded demo CSV can be uploaded for Max and changes the overview', async ({ page }) => {
  await page.goto('/');
  await choose(page, 'Member', 'Max');
  await choose(page, 'Overlap', 'Shared');
  await navigate(page, 'Members');
  await page.getByRole('button', { name: 'Open Watchlist menu' }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download demo CSV' }).click();
  const download = await downloadPromise;
  await page.keyboard.press('Escape');
  await choose(page, 'Select member', 'Max');
  await page.getByLabel('CSV file').setInputFiles(await download.path());
  await page.getByRole('button', { name: 'Import', exact: true }).click();
  await expect(page.getByText('Watchlist imported.')).toBeVisible();
  await expect(page.getByText(/Latest import: accepted/)).toBeVisible();
  await navigate(page, 'Dashboard');
  await expect(page.getByRole('button', { name: /Member/ })).toContainText('Max');
  await expect(page.getByRole('button', { name: /Overlap/ })).toContainText('Shared');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('row', { name: /LUMA/ })).toContainText('Anna, Max');
});

test('loading skeleton and fifteen-row pages render on desktop and mobile', async ({ page }) => {
  await page.route('**/api/overview*', async (route) => { await new Promise((resolve) => setTimeout(resolve, 500)); await route.continue(); });
  await page.goto('/');
  await expect(page.getByRole('status')).toContainText('Loading instruments');
  await expect(page.locator('.loading-skeleton').first()).toBeVisible();
  await expect(page.getByRole('grid', { name: 'Instruments' }).locator('tbody tr')).toHaveCount(15);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('grid', { name: 'Instruments' }).locator('tbody tr')).toHaveCount(15);
  await expect(page.getByText('Showing 16–30 of 55 instruments')).toBeVisible();
});

test('About guides visitors to Members and Dashboard', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();
  await page.locator('article').getByRole('link', { name: 'Members' }).click();
  await expect(page.getByRole('heading', { name: 'Members' })).toBeVisible();
  await navigate(page, 'About');
  await page.locator('article').getByRole('link', { name: 'Dashboard' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});

test('instrument details follow the selected row on dashboard and members', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const first = page.getByRole('button', { name: 'View details for DEMO01' });
  await first.focus();
  await page.keyboard.press('Enter');
  const dialog = page.locator('[data-slot="modal-dialog"]');
  await expect(dialog).toContainText('Aster Analytics');
  await expect(dialog).toContainText('Description');
  await page.keyboard.press('Escape');
  await expect(first).toBeFocused();
  await page.getByRole('button', { name: 'View details for DEMO02' }).click();
  await expect(dialog).toContainText('Beacon Analytics');
  await expect(dialog).not.toContainText('Aster Analytics');
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await navigate(page, 'Members');
  await choose(page, 'Select member', 'Anna');
  await page.getByRole('button', { name: 'View details for DEMO01' }).click();
  await expect(dialog).toContainText('Aster Analytics');
  await expect(dialog).toContainText('Anna');
});
