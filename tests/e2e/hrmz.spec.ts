import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { wagonLevel } from '../../src/test-levels/levels/wagen';
const level = wagonLevel('e2e-wagen-hrmz');

test('selects both HH variants and retains their shared portraits after rotating the camera', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  const state = level.build(),
    poses = renderVehiclePoses(state);
  for (const [id, suffix] of [
    ['bogen-2-hhcab', ' mit Bremserhaus'],
    ['bogen-1-hh', ''],
  ]) {
    const p = poses.find((p) => p.id === id)!;
    await point(page, p.x, p.y);
    const portrait = page.getByRole('img', {
      name: `Seitenansicht: HH · Drehschemelpaar${suffix}`,
      exact: true,
    });
    await expect(portrait).toBeVisible();
    await expect(portrait.locator('canvas')).toBeVisible();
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
test('exposes wheel and bolster controls for both variants in the shared lab', async ({
  page,
}) => {
  for (const setup of ['hrmz', 'hrmz-cab']) {
    await page.goto(`/asset-lab.html?setup=${setup}`);
    await expect(page.locator('html')).toHaveAttribute(
      'data-lab-ready',
      'true',
    );
    await page.locator('#preview-state').selectOption('full');
    await page.locator('#play').click();
    await expect
      .poll(async () => Number(await page.locator('#time').inputValue()))
      .toBeGreaterThan(0.1);
    await page.locator('#stop').click();
    await page.locator('#preview-state').selectOption('reverseRolling');
    await expect(page.locator('#phase')).toHaveText('Räder rückwärts');
  }
});
