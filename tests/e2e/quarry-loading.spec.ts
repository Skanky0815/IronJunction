import { expect, test } from '@playwright/test';
import { loadScenario, point, selectVehicle, T3 } from './helpers';

test('clicking the quarry with the locomotive selected starts the shared worker loading process', async ({
  page,
}) => {
  await loadScenario(page, 't3AtQuarrySilo');
  await selectVehicle(page, T3);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-quarry-building', 'overheadPlant');
  await point(page, 1693, 528);
  await expect(map.locator('canvas')).toHaveCSS('cursor', 'pointer');
  await expect(page.getByTestId('quarry-progress')).toContainText('Wagen 1/3');
  await expect(map).toHaveAttribute('data-quarry-phase', 'position');
  await expect(
    page.getByRole('button', { name: 'Fahrauftrag abbrechen', exact: true }),
  ).toBeEnabled();
});
