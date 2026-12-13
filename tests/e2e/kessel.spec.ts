import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { wagonLevel } from '../../src/test-levels/levels/wagen';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { KESSEL_MODEL } from '../../src/rendering/kessel-model';

test('selects both private tanks on the curve and keeps the portrait through rotation', async ({
  page,
}) => {
  const level = wagonLevel('e2e-wagen-kessel');
  await openTestLevel(page, level.id);
  const state = level.build();
  const poses = renderVehiclePoses(state).filter(
    (p) =>
      p.id.startsWith('bogen-') && state.vehicles[p.id].model === KESSEL_MODEL,
  );
  expect(poses).toHaveLength(2);
  for (const p of poses) {
    await point(page, p.x, p.y);
    await expect(
      page
        .getByRole('img', {
          name: 'Seitenansicht: ' + KESSEL_MODEL,
          exact: true,
        })
        .locator('canvas'),
    ).toBeVisible();
    await expect(
      page.getByText(state.vehicles[p.id].number, { exact: true }).first(),
    ).toBeVisible();
  }
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-vehicle-model-count',
    String(Object.keys(state.vehicles).length),
  );
});

test('offers both tank wagon profiles alongside the reference building', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=kessel#viewport');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('#viewport canvas').first()).toBeVisible();
  await expect(page.locator('#placed-assets option')).toHaveCount(7);
  await expect(page.locator('#placed-assets')).toContainText('Seitenporträt');
  await expect(page.locator('#placed-assets')).toContainText('Stellwerk');
});
