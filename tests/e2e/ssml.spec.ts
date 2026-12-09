import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { wagonLevel } from '../../src/test-levels/levels/wagen';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { SSML_GEOMETRY } from '../../src/shared/ssml-geometry';
const level = wagonLevel('e2e-wagen-ssml');

test('selects the SSml in both orientations and retains it through camera rotation', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  const state = level.build(),
    poses = renderVehiclePoses(state);
  for (const id of ['bogen-1-ssml', 'bogen-2-ssml']) {
    const p = poses.find((p) => p.id === id)!;
    await point(page, p.x, p.y);
    await expect(
      page
        .getByRole('img', {
          name: 'Seitenansicht: ' + SSML_GEOMETRY.model,
          exact: true,
        })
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

test('shows the SSml with its shared portrait on the landing page', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Güterwagen', exact: true }).click();
  const card = page.locator('.landing-fleet-card').filter({
    has: page.getByRole('heading', { name: 'SSml', exact: true }),
  });
  await card.scrollIntoViewIfNeeded();
  await expect(
    card
      .getByRole('img', {
        name: 'Seitenansicht: ' + SSML_GEOMETRY.model,
        exact: true,
      })
      .locator('canvas'),
  ).toBeVisible();
});
