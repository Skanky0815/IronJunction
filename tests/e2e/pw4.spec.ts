import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { level } from '../../src/test-levels/levels/e2e-pw4-kurve';
test('both Pw4 variants select their shared model portraits in the curved train', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  const poses = renderVehiclePoses(level.build());
  for (const [id, label] of [
    ['pw4-coach-5', 'Pw4ü mit'],
    ['pw4-coach-6', 'Pw4 ohne'],
  ]) {
    const p = poses.find((p) => p.id === id)!;
    await point(page, p.x, p.y);
    const portrait = page.getByRole('img', {
      name: `Seitenansicht: ${label} Faltenbalg`,
      exact: true,
    });
    await expect(portrait).toBeVisible();
    await expect(portrait.locator('canvas')).toBeVisible();
  }
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  await expect(page.getByTestId('world-map').locator('canvas')).toBeVisible();
  expect(errors).toEqual([]);
});
test('both models expose sided doors, packages and wheel motion in the shared lab', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=pw4');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  for (const id of ['A01', 'B01']) {
    await page.locator('#placed-assets').selectOption(id);
    await page.locator('#preview-state').selectOption('on');
    await page.locator('#time').fill('3');
    await expect(page.locator('#phase')).toHaveText(
      'Nur Seite rechts öffnen · Gepäck',
    );
    await page.locator('#preview-state').selectOption('rolling');
    await page.locator('#play').click();
    await expect
      .poll(async () => Number(await page.locator('#time').inputValue()))
      .toBeGreaterThan(0.1);
    await page.locator('#stop').click();
  }
  expect(errors).toEqual([]);
});
