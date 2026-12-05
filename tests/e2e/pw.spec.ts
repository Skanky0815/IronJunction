import { expect, test } from '@playwright/test';

test('Pw-Schiebetüren verwenden das gezeichnete Modell beim Öffnen, Schließen und Leeren weiter', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/asset-lab.html?setup=pw');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await page.locator('#placed-assets').selectOption('P7');
  await page.locator('#preview-state').selectOption('doorOpen');
  await page.locator('#time').fill('4');
  await expect(page.locator('#phase')).toContainText('Gepäckkisten');
  await expect(html).toHaveAttribute('data-lab-nature-built', '0');
  await expect(html).toHaveAttribute('data-lab-nature-reused', '10');
  await page.locator('#preview-state').selectOption('doorClosed');
  await page.locator('#time').fill('4');
  await expect(page.locator('#phase')).toContainText('Schließen');
  await page.locator('#preview-state').selectOption('empty');
  await page.locator('#time').fill('4');
  await expect(page.locator('#phase')).toContainText('leer');
  await expect(html).toHaveAttribute('data-lab-nature-built', '0');
  await expect(page.locator('#viewport canvas')).toBeVisible();
  expect(errors).toEqual([]);
});
