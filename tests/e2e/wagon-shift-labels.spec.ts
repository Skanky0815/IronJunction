import { expect, test } from '@playwright/test';
import { openTestLevel } from './helpers';

test('Shift shows individual wagon assignments, follows completion and disappears on release', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-wagenauftraege');
  const map = page.getByTestId('world-map');
  const initial = {
    'wagen-04': 'G 41204\n→ Sägewerk',
    'wagen-05': 'G 41205\nBereit zur Übergabe',
    'wagen-06': 'G 41206',
  };
  await expect(map).toHaveAttribute('data-vehicle-labels', '{}');
  await page.keyboard.down('Shift');
  await expect(map).toHaveAttribute(
    'data-vehicle-labels',
    JSON.stringify(initial),
  );
  await expect(map).toHaveAttribute(
    'data-vehicle-numbers',
    'G 41204,G 41205,G 41206',
  );
  await expect(page.locator('.track-nameplates')).toBeVisible();
  await expect(page.locator('.equipment-nameplates')).toBeVisible();
  const before = await map.locator('canvas').screenshot();
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  await expect(map).toHaveAttribute(
    'data-vehicle-labels',
    JSON.stringify(initial),
  );
  expect((await map.locator('canvas').screenshot()).equals(before)).toBe(false);
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await page
    .getByRole('button', { name: 'Simulation fortsetzen', exact: true })
    .click();
  await expect(map).toHaveAttribute(
    'data-vehicle-labels',
    JSON.stringify({
      ...initial,
      'wagen-04': 'G 41204\nBereit zur Übergabe',
    }),
  );
  await page.keyboard.up('Shift');
  await expect(map).toHaveAttribute('data-vehicle-labels', '{}');
  await expect(map).toHaveAttribute('data-vehicle-numbers', '');
  await expect(page.locator('.equipment-nameplates')).toBeHidden();
});
