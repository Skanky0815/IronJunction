import { expect, test } from '@playwright/test';
import { otClass as G } from '../../src/rendering/ot-model';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { otLevel } from '../../src/test-levels/levels/e2e-ot';
import { ready, point } from './helpers';

test('shows both sides of the Ot hopper in the common asset lab', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=ot');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('#viewport canvas').first()).toBeVisible();
  await expect(page.locator('footer')).toContainText('OT4 offene Bodenklappen');
});

test('selects and turns the Ot hopper in the ordinary map renderer', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/spiel.html?testebene=e2e-ot&kulisse=aus');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-test-level',
    'e2e-ot',
  );
  await ready(page);
  const state = otLevel();
  for (const id of ['ot-2', 'ot-3']) {
    const p = renderVehiclePoses(state).find((pose) => pose.id === id)!;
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
