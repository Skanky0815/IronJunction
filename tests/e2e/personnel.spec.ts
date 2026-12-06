import { expect, test } from '@playwright/test';
import { loadScenario, openTestLevel } from './helpers';

test('map personnel follow movement conditions and survive camera rotation', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const map = page.getByTestId('world-map');
  await openTestLevel(page, 'personal-geschoben');
  await expect(map).toHaveAttribute('data-shunters', 'c1:wagen-04:1');
  await expect(map).toHaveAttribute(
    'data-crewed-locomotives',
    /(^|,)lok-01(,|$)/,
  );
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-shunters', 'c1:wagen-04:1');
  for (const level of ['personal-gezogen', 'personal-halt', 'personal-zug']) {
    await openTestLevel(page, level);
    await expect(map).toHaveAttribute('data-shunters', '');
  }
  expect(errors).toEqual([]);
});

test('passenger and baggage vehicles receive the leading shunter in a curve', async ({
  page,
}) => {
  for (const level of ['personal-bogen-c3', 'personal-bogen-pw3']) {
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
  await loadScenario(page, 'passengerPeople');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-waiting-passengers', '12');
  await expect(map).toHaveAttribute('data-seated-bench-passengers', '4');
  await expect(map).toHaveAttribute('data-station-masters', '1');
  await expect(map).toHaveAttribute('data-coach-passengers', '26');
  await expect(map.locator('canvas')).toBeVisible();
});
