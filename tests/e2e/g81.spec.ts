import { expect, test } from '@playwright/test';
import { loadScenario, point, selectVehicle } from './helpers';
import { g81GameSetup } from '../../src/review/g81-game-setup';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';

for (const curve of [false, true]) {
  test(`G8.1 engine and tender remain selectable with camera rotation, curve ${curve}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await loadScenario(page, curve ? 'g81InCurve' : 'g81OnTrack');
    await selectVehicle(page, g81GameSetup(curve).vehicles['g8-01'].number, {
      follow: false,
    });
    await page
      .getByRole('button', { name: 'Verkleinern', exact: true })
      .click();
    const portrait = page.getByRole('img', {
      name: 'Seitenansicht: Preußische G 8.1 mit Tender',
      exact: true,
    });
    for (const pose of vehiclePartPoses(g81GameSetup(curve), 'g8-01')) {
      await point(page, pose.x, pose.y - 0.7);
      await expect(portrait.locator('canvas')).toBeVisible();
    }
    await page
      .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
      .click();
    const tender = vehiclePartPoses(g81GameSetup(curve), 'g8-01').find(
      (p) => p.partId === 'tender',
    )!;
    await point(page, tender.x, tender.y - 0.7);
    await expect(portrait).toBeVisible();
    expect(errors).toEqual([]);
  });
}
