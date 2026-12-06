import { expect, test } from '@playwright/test';

test('worker houses rotate in the common lab and preserve their saved placement', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/asset-lab.html?setup=worker-estate');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await page
    .getByLabel('Platziertes Objekt auswählen', { exact: true })
    .selectOption('BH01');
  await page.getByRole('button', { name: '180° drehen', exact: true }).click();
  await expect(page.locator('#angle')).toHaveValue('195');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await page
    .getByLabel('Platziertes Objekt auswählen', { exact: true })
    .selectOption('BH01');
  await expect(page.locator('#angle')).toHaveValue('195');
  expect(errors).toEqual([]);
});
