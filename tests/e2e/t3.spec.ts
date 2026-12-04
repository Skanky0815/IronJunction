import { expect, test } from '@playwright/test';
import { loadScenario, selectVehicle } from './helpers';

test('T3 verwendet Baukasten und Seitenansicht im Spiel', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await loadScenario(page, 't3OnTrack');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-spatial-t3-count',
    '1',
  );
  await selectVehicle(page, 'K.P.E.V. T 3 · 6101');
  await expect(
    page.getByRole('img', {
      name: 'Seitenansicht: Preußische T 3',
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.locator('.inspector .vehicle-preview canvas'),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
