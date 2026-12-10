import { test, expect } from '@playwright/test';
import { openTestLevel, point, selectVehicle, T3 } from './helpers';
import { vehiclePoses } from '../../src/simulation/track';
import {
  level,
  testgleisState,
} from '../../src/test-levels/levels/e2e-testgleis';

const WAGON = vehiclePoses(testgleisState()).find((p) => p.id === 'wagen-02')!;

test('clicking a wagon and a track on the map adds coupling and drive steps', async ({
  page,
}) => {
  await openTestLevel(page, level.id);
  await selectVehicle(page, T3, { follow: false });
  const panel = page.getByTestId('shunting-panel');
  await panel.getByText('Rangierauftrag', { exact: true }).click();
  await expect(page.locator('.map-instruction')).toContainText(
    'Rangierschritt wählen',
  );
  await point(page, WAGON.x, WAGON.y);
  await point(page, 250, 0);
  const steps = panel.getByRole('list', { name: 'Geplante Schritte' });
  await expect(steps.locator('li')).toHaveCount(2);
  await expect(steps.locator('li').first()).toContainText(
    'Ankuppeln Om 41201 – Om 41203',
  );
  await expect(steps.locator('li').nth(1)).toContainText(
    'Fahren zu Testgleis · Gleis 1',
  );
  await page.keyboard.press('Escape');
  await expect(page.locator('.map-instruction')).toContainText(
    'Karte erkunden',
  );
  await expect(
    panel.getByRole('button', { name: 'Auf der Karte wählen' }),
  ).toBeVisible();
  await panel.getByRole('button', { name: 'Auf der Karte wählen' }).click();
  await expect(page.locator('.map-instruction')).toContainText(
    'Rangierschritt wählen',
  );
  const box = (await page.getByTestId('world-map').boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2, {
    button: 'right',
  });
  await expect(page.locator('.map-instruction')).toContainText(
    'Karte erkunden',
  );
  await expect(steps.locator('li')).toHaveCount(2);
});
