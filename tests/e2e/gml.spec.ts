import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { level } from '../../src/test-levels/levels/gml-vergleich';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { GML_GEOMETRY as G } from '../../src/shared/gml-geometry';
test('selects both Gml variants next to G wagons through camera rotation', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  const poses = renderVehiclePoses(level.build());
  for (const cab of [false, true]) {
    const p = poses.find((p) => p.id === 'gml-' + (cab ? 'cab' : 'plain'))!;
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
    '5',
  );
  expect(errors).toEqual([]);
});
test('shows both finished Gml portraits on the landing page', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Güterwagen', exact: true }).click();
  for (const [index, model] of [G.model, G.cabModel].entries()) {
    const card = page
      .locator('.landing-fleet-card')
      .filter({ has: page.getByRole('heading', { name: 'Gml', exact: true }) })
      .nth(index);
    await card.scrollIntoViewIfNeeded();
    const portrait = page.getByRole('img', {
      name: 'Seitenansicht: ' + model,
      exact: true,
    });

    await expect(portrait.locator('canvas')).toBeVisible();
  }
});
