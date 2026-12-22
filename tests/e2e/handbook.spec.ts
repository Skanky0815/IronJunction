import { openTestLevel } from './helpers';
import { expect, test } from '@playwright/test';

test('handbook keeps equipment inside a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 780, height: 900 });
  await openTestLevel(page, 'e2e-testgleis');
  await page.getByRole('button', { name: 'Handbuch', exact: true }).click();
  const book = page.getByRole('dialog', { name: 'Handbuch', exact: true });
  const box = (await book.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(780);
  await book.getByRole('tab', { name: 'Stellwerk', exact: true }).click();
  await book.getByText('Signalbilder', { exact: true }).click();
  await expect(book.locator('details[open]')).toHaveCount(1);
  await expect(book.locator('details[open] summary')).toHaveText(
    'Signalbilder',
  );
  const images = await book.locator('.hb-figure-large svg').all();
  for (const image of images) {
    const bounds = (await image.boundingBox())!;
    expect(bounds.height).toBeGreaterThan(150);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(box.x + box.width);
  }
  for (const title of ['Gleismarker', 'Weichen und Hebel']) {
    await book.getByText(title, { exact: true }).click();
    await expect(book.locator('details[open]')).toHaveCount(1);
    await expect(book.locator('details[open] summary')).toHaveText(title);
  }
});

test('chapter changes return to the top of the handbook', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 720 });
  await page.goto('/spiel.html?station=kleinwalde&kulisse=aus');
  await page.getByRole('button', { name: 'Handbuch', exact: true }).click();
  const book = page.getByRole('dialog', { name: 'Handbuch', exact: true });
  await book.getByRole('tab', { name: 'Stellwerk' }).click();
  await book.getByText('Streckenblock · Vorblocken und Rückblocken').click();
  const body = book.locator('.app-dialog-body');
  await book.getByText('Typische Meldungen').scrollIntoViewIfNeeded();
  await expect
    .poll(() => body.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0);
  await book.getByRole('tab', { name: 'Betrieb' }).click();
  await expect(body).toHaveJSProperty('scrollTop', 0);
});
