import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { wagonLevel } from '../../src/test-levels/levels/wagen';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { GML_GEOMETRY as G } from '../../src/shared/gml-geometry';
const level = wagonLevel('e2e-wagen-gml');

test('selects both Gml variants next to G wagons through camera rotation', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  const state = level.build(),
    poses = renderVehiclePoses(state);
  for (const cab of [false, true]) {
    const p = poses.find(
      (p) => p.id === (cab ? 'bogen-2-gmlcab' : 'bogen-1-gml'),
    )!;
    await point(page, p.x, p.y);
    await expect(
      page
        .getByRole('img', {
          name: 'Seitenansicht: ' + (cab ? G.cabModel : G.model),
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
test('shows both finished Gml portraits on the landing page', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Güterwagen', exact: true }).click();
  const card = page
    .locator('.landing-fleet-card')
    .filter({ has: page.getByRole('heading', { name: 'Gml', exact: true }) });
  await expect(card).toHaveCount(1);
  await card.scrollIntoViewIfNeeded();
  for (const [index, model] of [G.model, G.cabModel].entries()) {
    await card
      .getByRole('radio', {
        name: index ? 'mit Bremserhaus' : 'ohne Bremserhaus',
        exact: true,
      })
      .click();
    const portrait = card.getByRole('img', {
      name: 'Seitenansicht: ' + model,
      exact: true,
    });

    await expect(portrait.locator('canvas')).toBeVisible();
  }
});
