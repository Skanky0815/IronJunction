import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { levels } from '../../src/test-levels/levels/e2e-nm';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';

test('unterscheidet Esslinger und Nm bei Auswahl auf der Karte', async ({
  page,
}) => {
  const id = 'e2e-esslingen';
  await openTestLevel(page, id);
  const s = levels()
    .find((l) => l.id === id)!
    .build();
  for (const p of renderVehiclePoses(s)) {
    await point(page, p.x, p.y);
    await expect(
      page
        .getByRole('img', { name: 'Seitenansicht: ' + s.vehicles[p.id].model })
        .locator('canvas'),
    ).toBeVisible();
  }
});

for (const [level, vehicle] of [
  ['e2e-esslingen-rangierer', 'esslingen-600048'],
  ['e2e-bierwagen-rangierer', 'bierwagen-601787'],
  ['e2e-nm-rangierer', 'nm-1'],
] as const) {
  test(
    'zeigt den Rangierer am Bremserhaus von ' + vehicle,
    async ({ page }) => {
      await openTestLevel(page, level);
      await expect(page.getByTestId('world-map')).toHaveAttribute(
        'data-shunters',
        'treppe:' + vehicle + ':1',
      );
    },
  );
}
