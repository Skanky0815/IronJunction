import { test, expect } from '@playwright/test';
import { loadScenario, selectVehicle, T3 } from './helpers';

test('review shows six labeled views and a controllable assembly', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/water-crane-review.html');
  await expect(page.locator('html')).toHaveAttribute(
    'data-review-ready',
    'true',
  );
  await expect(page.locator('canvas')).toHaveCount(6);
  await expect(page.locator('.code')).toHaveText([
    'A01',
    'A02',
    'A03',
    'A04',
    'B01',
    'B02',
  ]);
  await page.locator('#time').fill('20');
  await expect(page.locator('output')).toHaveText('20,0 s');
  await page.getByRole('button', { name: 'Abspielen', exact: true }).click();
  await expect(page.locator('output')).not.toHaveText('20,0 s');
  await page.getByRole('button', { name: 'Pausieren', exact: true }).click();
  const elapsed = await page.locator('output').textContent();
  await page.waitForTimeout(150);
  await expect(page.locator('output')).toHaveText(elapsed!);
  expect(errors).toEqual([]);
});

test('only the platform crane follows an authorized water service and freezes with pause', async ({
  page,
}) => {
  await loadScenario(page, 't3AtPlatformWaterCrane');
  await selectVehicle(page, T3);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute(
    'data-water-cranes',
    'platform:rest,depot:rest',
  );
  await page
    .getByText('Lokdienst · Reparatur und Versorgung', { exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Wasser fassen · 45 s', exact: true })
    .click();
  await expect(map).toHaveAttribute(
    'data-water-cranes',
    'platform:swing,depot:rest',
  );
  await page
    .getByRole('button', { name: 'Simulation pausieren', exact: true })
    .click();
  await expect(map).toHaveAttribute(
    'data-water-cranes',
    'platform:swing,depot:rest',
  );
  await page
    .getByRole('button', { name: 'Simulation fortsetzen', exact: true })
    .click();
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await expect(map).toHaveAttribute(
    'data-water-cranes',
    'platform:fill,depot:rest',
  );
  await expect(map).toHaveAttribute(
    'data-water-cranes',
    'platform:rest,depot:rest',
  );
});
