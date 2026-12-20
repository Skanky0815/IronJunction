import { expect, test } from '@playwright/test';
import { FISCHWAGEN as G } from '../../src/shared/fischwagen-geometry';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { fischwagenLevel } from '../../src/test-levels/levels/e2e-fischwagen';
import { ready, point } from './helpers';

test('shows both sides of the Saxon fish wagon in the common asset lab', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=fischwagen');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('#viewport canvas').first()).toBeVisible();
  await expect(page.locator('.toolbar')).toContainText('Sachsen');
  await expect(page.locator('footer')).toContainText('FI4–FI5');
  await page.locator('#anchors').check();
  for (const id of ['FI1', 'FI5']) {
    await page.locator('#placed-assets').selectOption(id);
    for (const action of [
      'hatchOpen',
      'hatchClosed',
      'doorOpen',
      'doorClosed',
      'rolling',
      'reverseRolling',
    ]) {
      await page.locator('#preview-state').selectOption(action);
      await page.locator('#time').fill('1');
      await expect(page.locator('#time')).toHaveValue('1');
    }
    await page.locator('#play').click();
    await expect(page.locator('#time')).toHaveValue('2');
    await page.locator('#stop').click();
  }
  expect(errors).toEqual([]);
});

test('selects and turns the Saxon fish wagon in the ordinary map renderer', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/spiel.html?testebene=e2e-fischwagen&kulisse=aus');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-test-level',
    'e2e-fischwagen',
  );
  await ready(page);
  const state = fischwagenLevel();
  for (const id of ['fischwagen-2', 'fischwagen-3']) {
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
