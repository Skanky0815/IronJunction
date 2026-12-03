import { test, expect } from '@playwright/test';

test('places and turns both buffer stop variants through the shared catalogue', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/asset-lab.html?setup=buffer-stops');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '6');
  for (const [index, kind] of [
    'marker:bufferStop',
    'marker:bufferStopBare',
  ].entries()) {
    await page.getByLabel('Objekt suchen', { exact: true }).fill(kind);
    await page
      .getByRole('button', { name: 'Objekt platzieren', exact: true })
      .click();
    await expect(page.locator('html')).toHaveAttribute(
      'data-asset-count',
      String(7 + index),
    );
    await page
      .getByRole('button', { name: '180° drehen', exact: true })
      .click();
    await expect(page.locator('#angle')).toHaveValue('180');
  }
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '8');
  expect(errors).toEqual([]);
});
