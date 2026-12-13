import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { level } from '../../src/test-levels/levels/e2e-t161-kurve';
import { vehiclePoses } from '../../src/simulation/track';

test('T 16.1 retains the model in the lab and exposes its portrait in the bend', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=t161#viewport');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  for (const state of [
    'rolling',
    'reverseRolling',
    'opening',
    'closing',
    'on',
    'off',
    'doorOpen',
    'doorClosed',
    'full',
    'empty',
    'proceed',
    'halt',
  ]) {
    await page.locator('#preview-state').selectOption(state);
    await page.locator('#time').fill('0.4');
    await expect(html).toHaveAttribute('data-lab-nature-built', '0');
  }
  await openTestLevel(page, level.id);
  const pose = vehiclePoses(level.build())[0];
  await point(page, pose.x, pose.y - 1);
  await expect(
    page
      .getByRole('img', { name: 'Seitenansicht: Preußische T 16.1' })
      .locator('canvas'),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
