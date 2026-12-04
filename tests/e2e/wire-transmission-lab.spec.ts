import { test, expect } from '@playwright/test';

test('offener Weichenantrieb folgt im Testgleis der Zeitleiste', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto('/asset-lab.html?setup=wire-transmission');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  const selected = page.locator('#placed-assets');
  await selected.selectOption('OFFEN');
  await page.locator('#anchors').uncheck();
  await page.locator('#time').press('ArrowUp');
  await page.locator('#time').press('Home');
  await expect(page.locator('#time')).toHaveValue('0');
  const start = await page.locator('canvas').screenshot();
  await page.locator('#time').press('End');
  expect((await page.locator('canvas').screenshot()).equals(start)).toBe(false);
  expect(errors).toEqual([]);
});

test('Spannwerke bleiben einzeln platziert und Schutzkanäle haben keine Animationssteuerung', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=wire-transmission');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  const selected = page.locator('#placed-assets');
  await selected.selectOption('SPANNWERK-1');
  await page.locator('#x').fill('5');
  await page.locator('#x').press('Tab');
  await selected.selectOption('SPANNWERK-2');
  await expect(page.locator('#x')).toHaveValue('3');
  await selected.selectOption('QUERUNG');
  await expect(page.locator('#time')).toBeHidden();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await selected.selectOption('SPANNWERK-1');
  await expect(page.locator('#x')).toHaveValue('5');
});
