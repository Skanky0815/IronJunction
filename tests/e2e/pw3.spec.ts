import { test, expect } from '@playwright/test';
import { openTestLevel, point, selectVehicle } from './helpers';
import { vehiclePoses } from '../../src/simulation/track';
import { level as straight } from '../../src/test-levels/levels/e2e-personenzug-gerade';
import { level as curved } from '../../src/test-levels/levels/e2e-personenzug-bogen';

for (const curve of [false, true]) {
  const level = curve ? curved : straight;
  test(`Pw3 map selection and portrait ${curve ? 'in curve' : 'on straight track'}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await openTestLevel(page, level.id);
    await selectVehicle(page, 'T 11');
    const pose = vehiclePoses(level.build()).find(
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
      '137px',
    );
    expect(errors).toEqual([]);
  });
}
