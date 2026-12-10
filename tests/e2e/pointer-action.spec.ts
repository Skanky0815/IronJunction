import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  mapXY,
  openTestLevel,
  reveal,
  selectVehicle,
  steadyCamera,
  T3,
} from './helpers';
import { vehiclePoses } from '../../src/simulation/track';
import {
  level,
  testgleisState,
} from '../../src/test-levels/levels/e2e-testgleis';
import { level as coaling } from '../../src/test-levels/levels/e2e-bw-bekohlung';
import { coalCraneSites } from '../../src/simulation/coal-sites';
import { waterCraneSites } from '../../src/simulation/water-cranes';

const WAGON = vehiclePoses(testgleisState()).find((p) => p.id === 'wagen-02')!;

async function startPicking(page: Page) {
  await selectVehicle(page, T3, { follow: false });
  const panel = page.getByTestId('shunting-panel');
  await panel.getByText('Rangierauftrag', { exact: true }).click();
  await expect(
    panel.getByRole('button', { name: 'Kartenwahl beenden' }),
  ).toBeVisible();
}

async function hover(page: Page, x: number, y: number) {
  await reveal(page, x, y);
  await steadyCamera(page);
  await page.mouse.move(...(await mapXY(page, x, y)));
}

const map = (page: Page) => page.getByTestId('world-map');
const badge = (page: Page) => page.getByTestId('pointer-action');

test('the pointer shows coupling and driving before the click and nothing off target', async ({
  page,
}) => {
  await openTestLevel(page, level.id);
  await startPicking(page);
  await hover(page, WAGON.x, WAGON.y);
  await expect(map(page)).toHaveAttribute('data-pointer-action', 'couple');
  await expect(badge(page)).toContainText('Ankuppeln');
  await hover(page, 250, 0);
  await expect(map(page)).toHaveAttribute('data-pointer-action', 'drive');
  await expect(badge(page)).toContainText('Hierhin fahren');
  await hover(page, 250, 60);
  await expect(map(page)).toHaveAttribute('data-pointer-action', '');
  await expect(badge(page)).toHaveCount(0);
  await hover(page, 250, 0);
  await expect(badge(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(badge(page)).toHaveCount(0);
});

test('the coaling and the water crane announce their service steps', async ({
  page,
}) => {
  await openTestLevel(page, coaling.id);
  const network = (
    await import('../../src/test-levels/levels/e2e-bw-bekohlung')
  ).level.build().network;
  await startPicking(page);
  const coal = coalCraneSites(network)[0].ground;
  await hover(page, coal.x, coal.y);
  await expect(map(page)).toHaveAttribute('data-pointer-action', 'coal');
  await expect(badge(page)).toContainText('Bekohlen');
  const crane = waterCraneSites(network)[0].ground;
  await hover(page, crane.x, crane.y);
  await expect(map(page)).toHaveAttribute('data-pointer-action', 'water');
  await expect(badge(page)).toContainText('Wasser nehmen');
});
