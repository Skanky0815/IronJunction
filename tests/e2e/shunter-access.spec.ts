import { test, expect } from '@playwright/test';
import { openTestLevel } from './helpers';

for (const [level, vehicle] of [
  ['e2e-rangierer-abteilwagen', 'cc'],
  ['e2e-rangierer-c3', 'c3'],
  ['e2e-rangierer-durchgangswagen', 'bc4u'],
  ['e2e-rangierer-gepaeckwagen', 'pw4u'],
] as const) {
  test('zeigt Fritz am vorderen Einstieg des ' + vehicle, async ({ page }) => {
    await openTestLevel(page, level);
    await expect(page.getByTestId('world-map')).toHaveAttribute(
      'data-shunters',
      'c1:' + vehicle + ':1',
    );
  });
}

test('zeigt Fritz auf den Führerhausleitern aller Rangierloks', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-rangierer-schlepptender');
  const map = page.getByTestId('world-map');
  for (let i = 1; i <= 6; i++)
    await expect(map).toHaveAttribute(
      'data-shunters',
      new RegExp('c' + i + ':rangierlok-' + i + ':1(,|$)'),
    );
});
