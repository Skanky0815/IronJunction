import { expect, test } from '@playwright/test';

test('the shared lab connects loading controls to the overhead plant and respects wagon placement', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto('/asset-lab.html?setup=quarry-loading');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  const selection = page.getByLabel('Platziertes Objekt auswählen', {
    exact: true,
  });
  await selection.selectOption('VL01');
  await expect(html).toHaveAttribute('data-preview-kind', 'unloading');
  await expect(page.locator('#time')).toHaveAttribute('max', '12');
  await page.locator('#time').fill('4');
  await expect(page.locator('#phase')).toContainText('Schotter verladen');
  await expect(html).toHaveAttribute(
    'data-quarry-loading-phase',
    'Schotter verladen',
  );
  await selection.selectOption('O01');
  await page.getByRole('button', { name: '180° drehen', exact: true }).click();
  await selection.selectOption('VL01');
  await expect(page.locator('#phase')).toContainText('Schotter verladen');
  await selection.selectOption('O01');
  await page.locator('#x').fill('3');
  await page.locator('#x').dispatchEvent('change');
  await selection.selectOption('VL01');
  await expect(page.locator('#phase')).toContainText('Kein passender O-Wagen');
  await expect(html).toHaveAttribute(
    'data-quarry-loading-phase',
    /Kein passender O-Wagen/,
  );
  expect(errors).toEqual([]);
});
