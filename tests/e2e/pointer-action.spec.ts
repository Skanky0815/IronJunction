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

test('the uncovered part of the slag pit offers deslagging and accepts a click', async ({
  page,
}) => {
  const { level: pitLevel } =
    await import('../../src/test-levels/levels/e2e-bw-entschlacken');
  const { slagPitSite } = await import('../../src/rendering/slag-pit-site');
  const { sample } = await import('../../src/simulation/geometry');
  await openTestLevel(page, pitLevel.id);
  const { network } = pitLevel.build();
  const pit = slagPitSite(network)!;
  const pos = sample(network.edges[pit.edgeId].geometry, pit.low + 1);
  const stand = sample(network.edges[pit.edgeId].geometry, pit.high + 14);
  await selectVehicle(page, T3, { follow: false });
  await hover(page, stand.x, stand.y);
  await expect(map(page)).toHaveAttribute('data-pointer-action', 'smokebox');
  await expect(badge(page)).toContainText('Rauchkammer reinigen');
  await hover(page, pos.x, pos.y);
  await expect(map(page)).toHaveAttribute('data-pointer-action', 'deslag');
  await expect(badge(page)).toContainText('Entschlacken');
  await page.mouse.down();
  await page.mouse.up();
  await expect(page.locator('.order-status')).toContainText('Entschlacken');
});

test('ein Fahrziel neben der Ladezone zeigt das Entladesymbol für den Kohlewagen', async ({
  page,
}) => {
  const { level: coalLevel } =
    await import('../../src/test-levels/levels/e2e-kleinwalde-entladeziel');
  const { sample } = await import('../../src/simulation/geometry');
  const { coalTarget } = await import('../../src/ui/tutorial/loading-targets');
  await openTestLevel(page, coalLevel.id);
  const state = coalLevel.build();
  const goal = coalTarget(state);
  const geometry = state.network.edges[goal.edgeId].geometry;
  await selectVehicle(page, state.vehicles['t11-01'].number, { follow: false });
  await page.getByRole('button', { name: 'Fahrziel setzen' }).click();
  const point = sample(geometry, goal.distance);
  await hover(page, point.x, point.y);
  await expect(map(page)).toHaveAttribute('data-pointer-action', 'unload');
  await expect(badge(page)).toContainText('Zum Entladen zustellen');
  const outside = sample(geometry, goal.distance + 7);
  await hover(page, outside.x, outside.y);
  await expect(map(page)).toHaveAttribute('data-pointer-action', 'drive');
});
