import { test, expect } from '@playwright/test';
import { loadScenario, point, selectVehicle } from './helpers';
import { vehiclePoses } from '../../src/simulation/track';
import { compartmentCoachGameSetup } from '../../src/review/compartment-coach-game-setup';

for (const curve of [false, true]) {
  test(`Pw3 map selection and portrait ${curve ? 'in curve' : 'on straight track'}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await loadScenario(page, curve ? 'pw3InCurve' : 'pw3OnTrack');
    await selectVehicle(page, 'T 11');
    const pose = vehiclePoses(compartmentCoachGameSetup(curve)).find(
      (p) => p.id === 'gepaeckwagen-1',
    )!;
    await point(page, pose.x, pose.y - 0.8);
    const portrait = page.getByRole('img', {
      name: 'Seitenansicht: Pw3 · dreiachsiger Gepäckwagen',
      exact: true,
    });
    await expect(portrait).toBeVisible();
    await expect(portrait.locator('canvas')).toBeVisible();
    await expect(page.locator('.inspector .vehicle-preview')).toHaveCSS(
      'height',
      '154px',
    );
    expect(errors).toEqual([]);
  });
}
