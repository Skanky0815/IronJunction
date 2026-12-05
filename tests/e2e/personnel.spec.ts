import { expect, test } from '@playwright/test';
import { loadScenario } from './helpers';

test('map personnel follow movement conditions and survive camera rotation', async ({
  page,
}) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?fahrplan=aus&kulisse=aus');
  const map = page.getByTestId('world-map');
  await loadScenario(page, 'personnelPushed');
  await expect(map).toHaveAttribute('data-shunters', 'c1:wagen-04:1');
  await expect(map).toHaveAttribute(
    'data-crewed-locomotives',
    /(^|,)lok-01(,|$)/,
  );
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-shunters', 'c1:wagen-04:1');
  for (const name of [
    'personnelPulled',
    'personnelStopped',
    'personnelTrain',
  ] as const) {
    await loadScenario(page, name);
    await expect(map).toHaveAttribute('data-shunters', '');
  }
  expect(errors).toEqual([]);
});

test('passenger and baggage vehicles receive the leading shunter in a curve', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus&kulisse=aus');
  for (const name of ['personnelCoach', 'personnelPw3'] as const) {
    await loadScenario(page, name);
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
