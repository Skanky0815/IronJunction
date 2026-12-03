import { test, expect } from '@playwright/test';
test('ground matrix shares searchable, rotatable and removable pieces with the common lab', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/asset-lab.html?setup=ground');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '3');
  await expect(
    page.getByLabel('Platziertes Objekt auswählen', { exact: true }),
  ).toContainText('Werkshof');
  await page
    .getByLabel('Objekt suchen', { exact: true })
    .fill('Boden · Werkshof · Sand/Kies · D1 Innenecke NW');
  await page
    .getByRole('button', { name: 'Objekt platzieren', exact: true })
    .click();
  await expect(page.locator('html')).toHaveAttribute('data-selected', 'P01');
  await page.getByRole('button', { name: '180° drehen', exact: true }).click();
  await expect(page.locator('#angle')).toHaveValue('180');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '4');
  await page
    .getByLabel('Platziertes Objekt auswählen', { exact: true })
    .selectOption('P01');
  await expect(page.locator('#angle')).toHaveValue('180');
  await page.getByRole('button', { name: 'Entfernen', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '3');
  expect(errors).toEqual([]);
});
test('ground bases keep the lab usable when terrain images cannot load', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  let blocked = 0;
  await page.route(
    /\/(building|coal|water)-(atlas|center)[^/]*\.webp/,
    (route) => {
      blocked++;
      return route.abort();
    },
  );
  await page.goto('/asset-lab.html?setup=ground');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('canvas')).toBeVisible();
  expect(blocked).toBe(6);
  await page.getByRole('button', { name: '180° drehen', exact: true }).click();
  await expect(page.locator('#angle')).toHaveValue('180');
  expect(errors).toEqual([]);
});
