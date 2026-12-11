import { expect, test } from '@playwright/test';
import {
  mapXY,
  openTestLevel,
  point,
  selectVehicle,
  T3,
  pauseGame,
} from './helpers';
import { level as quarry } from '../../src/test-levels/levels/e2e-schotterwerk';
import { quarryPlacement } from '../../src/rendering/quarry-placement';

const SITE = quarryPlacement(quarry.build().network);

test('clicking the quarry with the locomotive selected starts the shared worker loading process', async ({
  page,
}) => {
  await openTestLevel(page, quarry.id);
  await pauseGame(page);
  await selectVehicle(page, T3);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-quarry-building', 'overheadPlant');
  await expect(map).toHaveAttribute('data-follow', 'lok-01');
  await expect
    .poll(async () => {
      const box = (await map.boundingBox())!;
      const [x, y] = await mapXY(page, SITE.x, SITE.y);
      return (
        x > box.x &&
        x < box.x + box.width &&
        y > box.y &&
        y < box.y + box.height
      );
    })
    .toBe(true);
  await page.mouse.move(...(await mapXY(page, SITE.x, SITE.y)));
  await expect(map.locator('canvas')).toHaveCSS('cursor', 'pointer');
  await point(page, SITE.x, SITE.y);
  await expect(page.getByTestId('quarry-progress')).toContainText('Wagen 1/3');
  await expect(map).toHaveAttribute('data-quarry-phase', 'position');
  await expect(
    page.getByRole('button', { name: 'Fahrauftrag abbrechen', exact: true }),
  ).toBeEnabled();
});
