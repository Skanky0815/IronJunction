import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { wagonLevel } from '../../src/test-levels/levels/wagen';
test('retains the shared lab models while zooming, selecting and animating side doors', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=flat-wagons');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await page.locator('#placed-assets').selectOption('B02');
  await page.locator('#zoom').fill('24');
  await expect(page.locator('#selection')).toContainText('B02');
  await page.locator('#preview-state').selectOption('doorOpen');
  await page.locator('#time').fill('2');
  await expect(page.locator('#phase')).toHaveText('Seitentüren öffnen');
  await page.locator('#placed-assets').selectOption('A03');
  await page.locator('#preview-state').selectOption('reverseRolling');
  await page.locator('#play').click();
  await expect
    .poll(async () => Number(await page.locator('#time').inputValue()))
    .toBeGreaterThan(0.1);
  await page.locator('#stop').click();
  await expect
    .poll(async () =>
      Number(await page.locator('html').getAttribute('data-lab-nature-reused')),
    )
    .toBeGreaterThan(10);
  expect(errors).toEqual([]);
});
const level = wagonLevel('e2e-wagen-flachwagen');

test('selects all three real wagon models in a curve and retains them after turning the camera', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  const state = level.build(),
    poses = renderVehiclePoses(state);
  for (const id of ['bogen-1-smlpr', 'bogen-2-smlprcab', 'bogen-3-sml']) {
    const p = poses.find((p) => p.id === id)!;
    await point(page, p.x, p.y);
    await expect(
      page
        .getByRole('img', {
          name: 'Seitenansicht: ' + state.vehicles[id].model,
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
