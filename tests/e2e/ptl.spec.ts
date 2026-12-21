import { openTestLevel, point } from './helpers';
import { level, levels } from '../../src/test-levels/levels/e2e-ptl';
import { vehiclePoses } from '../../src/simulation/track';
import { expect, test } from '@playwright/test';

test('PtL 2/2 service and running previews retain the locomotive', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=ptl#viewport');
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

test('selects the PtL 2/2 with two C3 coaches', async ({ page }) => {
  await openTestLevel(page, level.id, false);
  const [pose] = vehiclePoses(level.build());
  await point(page, pose.x, pose.y - 1);
  await expect(
    page
      .getByRole('img', { name: 'Seitenansicht: Bayerische PtL 2/2' })
      .locator('canvas'),
  ).toBeVisible();
});

for (const [id, end] of [
  ['e2e-ptl-vorn', 1],
  ['e2e-ptl-hinten', -1],
] as const) {
  test('shows the shunter on the platform in ' + id, async ({ page }) => {
    await openTestLevel(page, id, false);
    await expect(page.getByTestId('world-map')).toHaveAttribute(
      'data-shunters',
      'ptl:ptl-4529:' + end,
    );
  });
}
test('selects the Glaskasten during smokebox cleaning', async ({ page }) => {
  const id = 'e2e-ptl-rauchkammer';
  await openTestLevel(page, id, false);
  const [pose] = vehiclePoses(
    levels()
      .find((l) => l.id === id)!
      .build(),
  );
  await point(page, pose.x, pose.y);
  await expect(
    page.getByRole('meter', { name: 'Rauchkammer' }),
  ).toHaveAttribute('aria-valuetext', /Reinigung läuft/);
});
