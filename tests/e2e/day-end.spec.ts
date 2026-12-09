import { expect, test } from '@playwright/test';
import { openTestLevel } from './helpers';

test('offers the end of service at 21:00, keeps playing on request and ends the day by button', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, 'e2e-dienstende');
  const header = page.getByRole('banner');
  const headerButton = header.getByRole('button', { name: 'Dienst beenden' });
  await expect(headerButton).toHaveCount(0);
  await page.getByRole('button', { name: 'Simulation fortsetzen' }).click();
  const dialog = page.getByRole('dialog', { name: 'Dienstende' });
  await expect(dialog).toBeVisible({ timeout: 15000 });
  await dialog.getByRole('button', { name: 'Weiterspielen' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(headerButton).toBeVisible();
  await headerButton.click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Dienst beenden' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(header.locator('.clock')).toContainText('TAG 02');
  await expect(header.locator('.clock b')).toHaveText(/^08:0/);
  await expect(headerButton).toHaveCount(0);
  expect(errors).toEqual([]);
});
