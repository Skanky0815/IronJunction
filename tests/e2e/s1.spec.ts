import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { levels } from '../../src/test-levels/levels/e2e-s1';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';

test('S 1 zeigt Fahrwerk und Klappen im Testgleis', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/asset-lab.html?setup=s1#viewport');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('.toolbar')).toContainText('S 1');
  for (const state of [
    'rolling',
    'reverseRolling',
    'half',
    'straight',
    'doorOpen',
    'doorClosed',
    'on',
    'off',
    'opening',
    'closing',
    'proceed',
    'full',
    'empty',
    'halt',
  ]) {
    await page.locator('#preview-state').selectOption(state);
    await page.locator('#time').fill(state === 'proceed' ? '5' : '0.4');
    await expect(html).toHaveAttribute('data-lab-nature-built', '0');
  }
  expect(errors).toEqual([]);
});

for (const id of [
  'e2e-s1',
  'e2e-s1-rueckwaerts',
  'e2e-s1-kurve',
  'e2e-s1-kurve-rueckwaerts',
]) {
  const level = levels().find((l) => l.id === id)!;
  test('Auswahl der S 1 über ' + level.id, async ({ page }) => {
    await openTestLevel(page, level.id, false);
    const poses = vehiclePartPoses(level.build(), 's1-501');
    const pose = poses[level.id.endsWith('rueckwaerts') ? 1 : 0];
    await point(page, pose.x, pose.y);
    await expect(
      page
        .getByRole('img', { name: 'Seitenansicht: Preußische S 1 mit Tender' })
        .locator('canvas'),
    ).toBeVisible();
  });
}
