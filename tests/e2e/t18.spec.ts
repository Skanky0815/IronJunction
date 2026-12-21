import { openTestLevel, point } from './helpers';
import { level } from '../../src/test-levels/levels/e2e-t18-kurve';
import { vehiclePoses } from '../../src/simulation/track';
import { expect, test } from '@playwright/test';

test('T 18 service and running previews retain the locomotive', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=t18&klappen#viewport');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await page.locator('#anchors').check();
  for (const state of [
    'rolling',
    'reverseRolling',
    'full',
    'empty',
    'hatchOpen',
    'hatchClosed',
    'proceed',
    'halt',
  ]) {
    await page.locator('#preview-state').selectOption(state);
    await page.locator('#time').fill(state === 'proceed' ? '5' : '1.5');
    await expect(html).toHaveAttribute('data-lab-nature-built', '0');
  }
  expect(errors).toEqual([]);
});

test('selects the T 18 in the curve', async ({ page }) => {
  await openTestLevel(page, level.id);
  const [pose] = vehiclePoses(level.build());
  await point(page, pose.x, pose.y - 1);
  await expect(
    page
      .getByRole('img', { name: 'Seitenansicht: Preußische T 18' })
      .locator('canvas'),
  ).toBeVisible();
});
