import { test, expect } from '@playwright/test';
import { loadScenario, selectVehicle, T3 } from './helpers';

test('gemeinsames Testgleis zeigt und dreht Zugschlusstafeln am Wagen', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=tail-signals');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await page.locator('#placed-assets').selectOption('G10-H');
  await page.locator('#anchors').uncheck();
  const before = await page.locator('canvas').screenshot();
  await page.getByRole('button', { name: '180° drehen', exact: true }).click();
  await expect(page.locator('#angle')).toHaveValue('214');
  expect((await page.locator('canvas').screenshot()).equals(before)).toBe(
    false,
  );
  expect(errors).toEqual([]);
});

test('Betriebsart zeigt Tafeln nur am hintersten Wagen und entfernt sie bei einer Lok am Zugende', async ({
  page,
}) => {
  await loadScenario(page, 'g10OnTrack');
  await selectVehicle(page, T3, { follow: false });
  const map = page.getByTestId('world-map');
  await expect(
    page.getByRole('button', { name: '04 G 41206 9.6 m', exact: true }),
  ).toBeVisible();
  const trainMode = page.getByRole('button', { name: 'Zugfahrt', exact: true });
  await expect(map).toHaveAttribute('data-train-tail-signals', '');
  await trainMode.click();
  await expect(trainMode).toHaveAttribute('aria-pressed', 'true');
  await expect(map).toHaveAttribute(
    'data-train-tail-signals',
    /:wagen-06:body:1/,
  );
  await page.getByRole('button', { name: 'Rangierfahrt', exact: true }).click();
  await expect(map).toHaveAttribute('data-train-tail-signals', '');
  await trainMode.click();
  await expect(trainMode).toHaveAttribute('aria-pressed', 'true');
  await expect(map).toHaveAttribute(
    'data-train-tail-signals',
    /:wagen-06:body:1/,
  );
  await page
    .getByRole('button', { name: 'Richtung wechseln', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-train-tail-signals', '');
});
