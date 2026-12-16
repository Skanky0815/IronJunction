import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { levels } from '../../src/test-levels/levels/e2e-g10l';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';

test('G 10 zeigt Fahrwerk und Klappen im Testgleis', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/asset-lab.html?setup=g10l#viewport');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('.toolbar')).toContainText('G 10');
  for (const state of [
    'rolling',
    'reverseRolling',
    'half',
    'doorOpen',
    'halt',
  ]) {
    await page.locator('#preview-state').selectOption(state);
    await page.locator('#time').fill('0.4');
    await expect(html).toHaveAttribute('data-lab-nature-built', '0');
  }
  expect(errors).toEqual([]);
});

for (const id of [
  'e2e-g10l',
  'e2e-g10l-rueckwaerts',
  'e2e-g10l-kurve',
  'e2e-g10l-kurve-rueckwaerts',
]) {
  const level = levels().find((l) => l.id === id)!;
  test('Auswahl der G 10 über ' + level.id, async ({ page }) => {
    await openTestLevel(page, level.id);
    const poses = vehiclePartPoses(level.build(), 'g10l-5401');
    const pose = poses[level.id.endsWith('rueckwaerts') ? 1 : 0];
    await point(page, pose.x, pose.y);
    await expect(
      page
        .getByRole('img', { name: 'Seitenansicht: Preußische G 10 mit Tender' })
        .locator('canvas'),
    ).toBeVisible();
  });
}
