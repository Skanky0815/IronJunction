import { expect, test } from '@playwright/test';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { a8Level } from '../../src/test-levels/levels/e2e-v';
import { ready, point } from './helpers';

test('shows both sides of the A8 livestock wagon in the common asset lab', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=v');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('#viewport canvas').first()).toBeVisible();
  await expect(page.locator('footer')).toContainText('B1–B4 Sachsen');
  await expect(page.locator('.toolbar')).toContainText('8,25 m');
  await expect(page.locator('.toolbar')).toContainText('8,55 m');
  for (const id of ['A1', 'B2']) {
    await page.locator('#placed-assets').selectOption(id);
    const action = page.locator('#preview-state'),
      time = page.locator('#time');
    for (const value of [
      'doorOpen',
      'doorClosed',
      'hatchOpen',
      'hatchClosed',
    ]) {
      await action.selectOption(value);
      await time.fill('1');
      await expect(time).toHaveValue('1');
      await time.fill('1.9');
      await page.locator('#play').click();
      await expect(time).toHaveValue('2');
      await page.locator('#stop').click();
      await expect(time).toHaveValue('0');
    }
  }
  expect(errors).toEqual([]);
});

test('selects and turns the A8 livestock wagon in the ordinary map renderer', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/spiel.html?testebene=e2e-v&kulisse=aus');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-test-level',
    'e2e-v',
  );
  await ready(page);
  const state = a8Level();
  for (const id of ['v-2', 'v-3']) {
    const p = renderVehiclePoses(state).find((pose) => pose.id === id)!;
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
