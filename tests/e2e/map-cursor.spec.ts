import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  closeOptions,
  mapXY,
  openOptions,
  openTestLevel,
  ready,
} from './helpers';
import {
  interlockingBuildingBounds,
  interlockingFocusPoint,
} from '../../src/rendering/interlocking-building-placement';
import {
  level,
  testgleisState,
} from '../../src/test-levels/levels/e2e-testgleis';

async function hoverPoint(page: Page, x: number, y: number) {
  await page.mouse.move(...(await mapXY(page, x, y)));
}

test('interlocking cursor and click share the compact asset bounds', async ({
  page,
}) => {
  await openTestLevel(page, level.id);
  const network = testgleisState().network;
  const box = network.interlockings[0];
  const hit = interlockingFocusPoint(network, box),
    bounds = interlockingBuildingBounds(network, box)!;
  const canvas = page.getByTestId('world-map').locator('canvas');
  await hoverPoint(page, hit.x, hit.y);
  await expect(canvas).toHaveCSS('cursor', 'pointer');
  await page.mouse.down();
  await page.mouse.up();
  await expect(
    page.getByRole('heading', { name: /Testgleis West$/ }),
  ).toBeVisible();
  await hoverPoint(page, bounds.x + bounds.width + 4, bounds.y - 4);
  await expect(canvas).not.toHaveCSS('cursor', 'pointer');
  await page.mouse.down();
  await page.mouse.up();
  await expect(
    page.getByRole('heading', { name: /Testgleis West$/ }),
  ).not.toBeVisible();
});

test('Shift exposes Bw and industry track labels with the common track name style', async ({
  page,
}) => {
  await page.goto('/spiel.html?kulisse=aus&fahrplan=aus');
  await ready(page);
  const map = page.getByTestId('world-map');
  const options = await openOptions(page, 'Karte & Hilfen');
  await options.getByRole('switch', { name: 'Ladezonen anzeigen' }).click();
  await closeOptions(page);
  await expect(map).toHaveAttribute('data-loading-zones-visible', 'false');
  await page.keyboard.down('Shift');
  await expect(page.locator('.track-nameplates')).toBeVisible();
  await expect(map).toHaveAttribute('data-loading-zones-visible', 'true');
  for (const [id, text] of [
    ['bwLead', 'Bw · Zufahrt'],
    ['shed', 'Bw · Lokschuppen / Versorgung'],
    ['coal', 'Bw · Kohle-Nachfüllgleis'],
  ])
    await expect(
      page.locator(`.track-nameplates [data-track-id="${id}"]`),
    ).toHaveText(text);
  for (const [id, text] of [
    ['saw', 'Entladung · Stückgut'],
    ['saw:boards', 'Holzkran · Schnittholz'],
    ['sawLogs', 'Ladestelle · Rundholz'],
    ['mine', 'Ladestelle · Schotterwerk'],
    ['goodsShed', 'Ladestelle · Güterschuppen'],
  ])
    await expect(
      page.locator(
        `.equipment-nameplates [data-kind="loading"][data-id="${id}"]`,
      ),
    ).toHaveText(text);
  await page.keyboard.up('Shift');
  await expect(page.locator('.track-nameplates')).toBeHidden();
  await expect(map).toHaveAttribute('data-loading-zones-visible', 'false');
});
