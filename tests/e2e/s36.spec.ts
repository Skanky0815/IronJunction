import { openTestLevel, point } from './helpers';
import { level } from '../../src/test-levels/levels/e2e-s36-schnellzug';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';
import { expect, test } from '@playwright/test';
test('selects the S 3/6 through its tender in the express consist', async ({
  page,
}) => {
  await openTestLevel(page, level.id);
  const [, tender] = vehiclePartPoses(level.build(), 's36-3673');
  await point(page, tender.x, tender.y - 1);
  await expect(
    page
      .getByRole('img', { name: 'Seitenansicht: Bayerische S 3/6 mit Tender' })
      .locator('canvas'),
  ).toBeVisible();
});
test('S 3/6 lab exposes motion and service with anchor overlay', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=s36&detail#viewport');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await page.locator('#anchors').check();
  for (const state of [
    'rolling',
    'reverseRolling',
    'routeA',
    'routeB',
    'full',
    'doorOpen',
    'hatchClosed',
    'proceed',
  ]) {
    await page.locator('#preview-state').selectOption(state);
    await page.locator('#time').fill(state === 'proceed' ? '5' : '1.5');
    await expect(page.locator('#preview-state')).toHaveValue(state);
  }
  expect(errors).toEqual([]);
});
