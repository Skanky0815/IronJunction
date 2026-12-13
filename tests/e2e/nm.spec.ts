import { expect, test } from '@playwright/test';
import { openTestLevel, point, resumeGame } from './helpers';
import { nmLevel } from '../../src/test-levels/levels/e2e-nm';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';

test('shows Nm in the lab and selects both orientations on the curve', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=nm#viewport');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('footer')).toContainText('Eiskasten');
  await openTestLevel(page, 'e2e-nm');
  const poses = renderVehiclePoses(nmLevel());
  for (const id of ['nm-2', 'nm-3']) {
    const p = poses.find((v) => v.id === id)!;
    await point(page, p.x, p.y);
    await expect(
      page
        .getByRole('img', { name: 'Seitenansicht: Nm · Kühlwagen' })
        .locator('canvas'),
    ).toBeVisible();
  }
});

test('draws the working doors for the Seefisch order', async ({ page }) => {
  await openTestLevel(page, 'e2e-nm-entladung');
  await resumeGame(page);
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-open-cargo-doors',
    'nm-1:1',
  );
});
