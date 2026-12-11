import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { wagonLevel } from '../../src/test-levels/levels/wagen';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { PFW_GEOMETRY as G } from '../../src/shared/pfw-geometry';
const level = wagonLevel('e2e-wagen-pfw');

test('selects the horse wagon in both orientations and keeps it through camera rotation', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  const state = level.build(),
    poses = renderVehiclePoses(state);
  for (const id of ['bogen-1-pfw', 'bogen-2-pfw']) {
    const p = poses.find((p) => p.id === id)!;
    await point(page, p.x, p.y);
    await expect(
      page
        .getByRole('img', { name: 'Seitenansicht: ' + G.model, exact: true })
        .locator('canvas'),
    ).toBeVisible();
  }
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-vehicle-model-count',
    String(Object.keys(state.vehicles).length),
  );
  expect(errors).toEqual([]);
});
