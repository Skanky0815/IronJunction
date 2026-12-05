import { test, expect } from '@playwright/test';

test('EKW and DKW studies switch their routes in the shared lab', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=junctions');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await page.getByLabel('Platziertes Objekt auswählen').selectOption('DKW01');
  const routes = page.locator('select', {
    has: page.locator('option', { hasText: 'Gerade A' }),
  });
  await expect(routes.locator('option')).toHaveText([
    'Gerade A',
    'Gerade B',
    'Bogen links',
    'Bogen rechts',
  ]);
  const before = await page.locator('canvas').screenshot();
  await routes.selectOption({ label: 'Bogen rechts' });
  await expect
    .poll(async () =>
      (await page.locator('canvas').screenshot()).equals(before),
    )
    .toBe(false);
  await page.getByLabel('Platziertes Objekt auswählen').selectOption('EKW01');
  await expect(routes.locator('option')).toHaveCount(3);
  expect(errors).toEqual([]);
});
