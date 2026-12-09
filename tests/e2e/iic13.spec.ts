import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { wagonLevel } from '../../src/test-levels/levels/wagen';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { IIC13_GEOMETRY as G } from '../../src/shared/iic13-geometry';
const level = wagonLevel('e2e-wagen-iic13');

test('selects the II c 13 in both orientations and keeps it through camera rotation', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  const state = level.build(),
    poses = renderVehiclePoses(state);
  for (const id of ['bogen-1-iic13', 'bogen-2-iic13']) {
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
test('shows the finished II c 13 portrait on the landing page', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Güterwagen', exact: true }).click();
  const card = page.locator('.landing-fleet-card').filter({
    has: page.getByRole('heading', { name: 'G · II c 13', exact: true }),
  });
  await expect(card).toHaveCount(1);
  await card.scrollIntoViewIfNeeded();
  await expect(
    card
      .getByRole('img', { name: 'Seitenansicht: ' + G.model, exact: true })
      .locator('canvas'),
  ).toBeVisible();
});
