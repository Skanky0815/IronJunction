import { expect, test } from '@playwright/test';
import { openTestLevel } from './helpers';
import { level as station } from '../../src/test-levels/levels/e2e-bahnhof';
import { vehicleEntry } from '../../src/rendering/vehicle-catalog';

function seatedInCoaches() {
  const s = station.build();
  return Object.values(s.vehicles).reduce(
    (sum, v) => sum + (vehicleEntry(v)?.seating?.count(v) ?? 0),
    0,
  );
}

test('map personnel follow movement conditions and survive camera rotation', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const map = page.getByTestId('world-map');
  await openTestLevel(page, 'e2e-personal-geschoben');
  await expect(map).toHaveAttribute('data-shunters', 'c1:wagen-04:1');
  await expect(map).toHaveAttribute(
    'data-crewed-locomotives',
    /(^|,)lok-01(,|$)/,
  );
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-shunters', 'c1:wagen-04:1');
  for (const level of [
    'e2e-personal-gezogen',
    'e2e-personal-halt',
    'e2e-personal-zug',
  ]) {
    await openTestLevel(page, level);
    await expect(map).toHaveAttribute('data-shunters', '');
  }
  expect(errors).toEqual([]);
});

test('passenger and baggage vehicles receive the leading shunter in a curve', async ({
  page,
}) => {
  for (const level of ['e2e-personal-bogen-c3', 'e2e-personal-bogen-pw3']) {
    await openTestLevel(page, level);
    await expect(page.getByTestId('world-map')).toHaveAttribute(
      'data-shunters',
      /c1:kauf-2:-?1/,
    );
    await expect(page.getByTestId('world-map').locator('canvas')).toBeVisible();
  }
});

test('passengers occupy station benches and coaches in the game world', async ({
  page,
}) => {
  await openTestLevel(page, station.id);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-waiting-passengers', '12');
  await expect(map).toHaveAttribute('data-seated-bench-passengers', '4');
  await expect(map).toHaveAttribute('data-station-masters', '1');
  const seated = seatedInCoaches();
  expect(seated).toBeGreaterThan(0);
  await expect(map).toHaveAttribute('data-coach-passengers', String(seated));
  await expect(map.locator('canvas')).toBeVisible();
});

test('train hand-brake crews are wired to production models and survive camera rotation', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openTestLevel(page, 'e2e-zug-bremser');
  const map = page.getByTestId('world-map');
  const expected =
    'uebergabe-pw,bremser-g-haus,bremser-omk-haus,bremser-ommk-haus,bremser-otmmk-haus,bremser-smlru-haus,bremser-hhcab-haus,bremser-omk';
  await expect(map).toHaveAttribute('data-brakemen', expected);
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-brakemen', expected);
  await expect(map.locator('canvas')).toBeVisible();
  expect(errors).toEqual([]);
});
