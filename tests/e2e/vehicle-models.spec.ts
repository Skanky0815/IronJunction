import { expect, test } from '@playwright/test';
import {
  mapXY,
  openTestLevel,
  point,
  ready,
  selectVehicle,
  syncView,
  T3,
} from './helpers';
import { level } from '../../src/test-levels/levels/e2e-testgleis-zug';
import { vehiclePoses } from '../../src/simulation/track';
import { heightOffset } from '../../src/rendering/modular/assembly';
import { RAIL_LEVEL } from '../../src/rendering/track-style';
import { interlockingFocusPoint } from '../../src/rendering/interlocking-building-placement';

test('vehicle models are drawn and clickable', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const s = level.build();
  await openTestLevel(page, level.id);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute(
    'data-vehicle-model-count',
    String(Object.keys(s.vehicles).length),
  );
  const t3 = vehiclePoses(s).find((p) => p.id === 'lok-01')!;
  await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
  for (let i = 0; i < 4; i++) {
    const scale = Number(await map.getAttribute('data-camera-scale'));
    await page.mouse.move(...(await mapXY(page, t3.x, t3.y)));
    await page.mouse.wheel(0, -800);
    await expect
      .poll(async () => Number(await map.getAttribute('data-camera-scale')))
      .toBeGreaterThan(scale);
  }
  await syncView(page);
  const lift = heightOffset(RAIL_LEVEL + 2);
  await point(page, t3.x + lift.x, t3.y + lift.y);
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3', exact: true }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test('interlocking models load and the interlocking building opens its box', async ({
  page,
}) => {
  await openTestLevel(page, level.id);
  const network = level.build().network;
  const target = interlockingFocusPoint(network, network.interlockings[0]);
  await point(page, target.x, target.y);
  await expect(page.locator('.interlocking-panel')).toContainText(
    'Testgleis West',
  );
});

test('material fallback keeps the model scene usable', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/*-materials/*.webp*', (route) => route.abort());
  await page.goto('/spiel.html?fahrplan=aus&kulisse=aus');
  const map = page.getByTestId('world-map');
  await ready(page);
  await expect(map).toHaveAttribute('data-vehicle-model-count', '10');
  await expect(map).toHaveAttribute('data-spatial-g10-count', '4');
  await expect(page.getByTestId('world-map').locator('canvas')).toBeVisible();
  await selectVehicle(page, T3, { follow: false });
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen', exact: true }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
