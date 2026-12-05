import { test, expect } from '@playwright/test';
import { point, ready, selectVehicle, T3 } from './helpers';
import { vehiclePoses } from '../../src/simulation/track';
import { createWorld } from '../../src/simulation/world';

const WAGON = vehiclePoses(createWorld()).find((p) => p.id === 'wagen-02')!;

test('clicking a wagon and a track on the map adds coupling and drive steps', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await ready(page);
  await selectVehicle(page, T3);
  const panel = page.getByTestId('shunting-panel');
  await panel.getByText('Rangierauftrag', { exact: true }).click();
  await panel.getByRole('button', { name: 'Auf der Karte wählen' }).click();
  await expect(page.locator('.map-instruction')).toContainText(
    'Rangierschritt wählen',
  );
  await point(page, WAGON.x, WAGON.y);
  await point(page, 560, 350);
  const steps = panel.getByRole('list', { name: 'Geplante Schritte' });
  await expect(steps.locator('li')).toHaveCount(2);
  await expect(steps.locator('li').first()).toContainText(
    'Ankuppeln Om 41201 – Om 41203',
  );
  await expect(steps.locator('li').nth(1)).toContainText('Fahren zu Gleis 2');
  await page.keyboard.press('Escape');
  await expect(page.locator('.map-instruction')).toContainText(
    'Karte erkunden',
  );
  await expect(
    panel.getByRole('button', { name: 'Auf der Karte wählen' }),
  ).toBeVisible();
});
