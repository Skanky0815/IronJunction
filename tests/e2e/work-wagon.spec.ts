import { expect, test } from '@playwright/test';
import { workLevel } from '../../src/test-levels/levels/e2e-x';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { ready, point } from './helpers';

test('shows three X variants and their portraits on the comparison track', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=x');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('#viewport canvas').first()).toBeVisible();
  for (const name of [
    'Bremserhaus · Preußen',
    'Ohne Bremsstand · Bayern',
    'Handbremsbühne · Sachsen',
  ]) {
    await expect(
      page
        .locator('#placed-assets option')
        .filter({ hasText: name + ' · Seitenporträt' }),
    ).toHaveCount(1);
  }
});

test('selects both X brake stands on a curve', async ({ page }) => {
  await page.goto('/spiel.html?testebene=e2e-x&kulisse=aus');
  await ready(page);
  const s = workLevel();
  for (const id of ['x-2', 'x-3']) {
    const p = renderVehiclePoses(s).find((p) => p.id === id)!;
    await point(page, p.x, p.y);
    await expect(
      page
        .getByRole('img', { name: 'Seitenansicht: ' + s.vehicles[id].model })
        .locator('canvas'),
    ).toBeVisible();
    await expect(
      page.getByText(s.vehicles[id].number, { exact: true }).first(),
    ).toBeVisible();
  }
});
