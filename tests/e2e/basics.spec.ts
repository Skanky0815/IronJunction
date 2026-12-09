import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  clickAtPointer,
  loadSaved,
  saveCurrent,
  openOptions,
  openSwitchW01,
  openTestLevel,
  point,
  ready,
  selectVehicle,
  T3,
} from './helpers';
import { vehiclePoses } from '../../src/simulation/track';
import { createWorld } from '../../src/simulation/world';
import { testgleisState } from '../../src/test-levels/levels/e2e-testgleis';

const WAGON = vehiclePoses(testgleisState()).find((p) => p.id === 'wagen-02')!;
const BOARDS = String(
  createWorld().network.stopMarkers.filter((m) => m.board).length,
);
const SPI_CLEAR = /SpI:ground-signal:low:[^:,]+:clear:settled/;
const SPI_HALT = /SpI:ground-signal:low:[^:,]+:halt:settled/;

test('smoke: canvas, camera, inspector, rolling stock, turnout geometry and speed controls', async ({
  page,
}) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await ready(page);
  await expect(page.locator('.inspector')).toHaveCount(0);
  await selectVehicle(page, T3, { follow: false });
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.vehicle-title .type-pill')).toHaveCount(0);
  await expect(page.locator('.specs')).toContainText('Kohlevorrat');
  for (const label of ['Kohlevorrat', 'Wasservorrat']) {
    const gauge = page.getByRole('meter', { name: label, exact: true });
    await expect(gauge).toBeVisible();
    const maximum = Number(await gauge.getAttribute('max'));
    await expect(gauge).toHaveAttribute('value', String(maximum / 2));
    await expect(gauge).toHaveAttribute('aria-valuetext', /50 %/);
  }

  await expect(page.getByTestId('world-map').locator('canvas')).toBeVisible();
  const map = page.getByTestId('world-map'),
    scale = await map.getAttribute('data-camera-scale');
  const box = (await map.boundingBox())!;
  const beforePan = await map.getAttribute('data-camera-x');
  await page.mouse.move(box.x + 200, box.y + 400);
  await page.mouse.down();
  await page.mouse.move(box.x + 260, box.y + 430, { steps: 6 });
  await page.mouse.up();
  expect(await map.getAttribute('data-camera-x')).not.toBe(beforePan);
  await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
  await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  expect(await map.getAttribute('data-camera-scale')).not.toBe(scale);
  await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
  const pauseHint = page.getByRole('status', { name: 'Spiel pausiert' });
  await expect(pauseHint).toBeVisible();
  await page.getByRole('button', { name: 'Simulation fortsetzen' }).click();
  await expect(pauseHint).toBeHidden();
  await expect(page.getByText('Fahrten aktiv', { exact: false })).toHaveCount(
    0,
  );
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  await expect(pauseHint).toBeVisible();
  await page.getByRole('button', { name: '4×', exact: true }).click();
  await expect(
    page.getByRole('button', { name: '4×', exact: true }),
  ).toHaveClass('active');
  await openSwitchW01(page);
  await expect(page.getByRole('heading', { name: 'Weiche W01' })).toBeVisible();
  await expect(
    page.getByText('WEICHENGEOMETRIE', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Herzstück ab Spitze', { exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Weiche umstellen', exact: true })
    .click();
  await expect(page.locator('.switch-diagram')).toContainText(
    'Westliche Gleisharfe',
  );
  await page
    .locator('.switch-list')
    .getByRole('button')
    .filter({ hasText: 'W02' })
    .click();
  await expect(page.getByRole('heading', { name: 'Weiche W02' })).toBeVisible();
  await point(page, 560, 350);
  await expect(page.locator('.inspector')).toHaveCount(0);
  await openSwitchW01(page);
  await page
    .getByRole('button', { name: 'Weiche im Detail', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-camera-scale', '6');
  await expect(
    page.getByRole('button', { name: 'Kreuzungen anzeigen' }),
  ).toHaveCount(0);
  expect(errors).toEqual([]);
});

async function clearSpI(page: Page) {
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await page
    .getByRole('button', { name: 'Ai Anschlüsse Industrie', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Hebel W05 umlegen', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Hebel W05 umlegen', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page
    .getByRole('button', { name: 'Fahrstraße ab SpI sperren', exact: true })
    .click();
  await expect(page.getByTestId('prepared-route')).toContainText('SpI – Säge');
  await page
    .getByRole('button', { name: 'Signalhebel SpI umlegen', exact: true })
    .click();
}

test('saving, reloading and loading restores speed, pause, the set route and its confirmed signal image', async ({
  page,
}) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await ready(page);
  const map = page.getByTestId('world-map');
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: '4×', exact: true }).click();
  await clearSpI(page);
  await expect(map).toHaveAttribute('data-ground-signals', SPI_CLEAR);
  await saveCurrent(page);
  await page.reload();
  await ready(page);
  await expect(map).toHaveAttribute('data-ground-signals', SPI_HALT);
  await expect(
    page.getByRole('button', { name: '1×', exact: true }),
  ).toHaveClass('active');
  await loadSaved(page);
  await expect(map).toHaveAttribute('data-ground-signals', SPI_CLEAR);
  await expect(map).toHaveAttribute(
    'data-main-signals',
    /A:semaphore:2:[^:,]+:halt:settled/,
  );
  await expect(map).toHaveAttribute('data-vehicle-model-count', '7');
  await expect(map).toHaveAttribute('data-stop-board-count', BOARDS);
  await expect(
    page.getByRole('button', { name: '4×', exact: true }),
  ).toHaveClass('active');
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await page
    .getByRole('button', { name: 'Ai Anschlüsse Industrie', exact: true })
    .click();
  await expect(page.getByTestId('prepared-route')).toContainText('SpI – Säge');
  expect(errors).toEqual([]);
});

test('route switches stay compact and stack in two rows', async ({ page }) => {
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await ready(page);
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  const buttons = page
    .getByRole('region', { name: 'Fahrstraße sperren', exact: true })
    .getByRole('button');
  const first = await buttons.nth(0).boundingBox(),
    second = await buttons.nth(1).boundingBox();
  expect(first!.width).toBeLessThan(95);
  expect(Math.abs(first!.x - second!.x)).toBeLessThan(2);
  expect(second!.y).toBeGreaterThan(first!.y + 40);
});

test('selection frame option hides vehicle and interlocking frames while keeping selection and camera', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-testgleis');
  const map = page.getByTestId('world-map');
  await selectVehicle(page, T3, { follow: false });
  await expect(map).toHaveAttribute('data-selection-frame-count', '1');
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen', exact: true }),
  ).toBeVisible();
  const camera = await map.getAttribute('data-camera-scale');
  const toggle = async () => {
    await openOptions(page);
    await page
      .getByRole('switch', { name: 'Auswahlrahmen anzeigen', exact: true })
      .click();
    await page
      .getByRole('button', { name: 'Optionen schließen', exact: true })
      .click();
  };
  await toggle();
  await expect(map).toHaveAttribute('data-selection-frame-count', '0');
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await expect(map).toHaveAttribute('data-selection-frame-count', '0');
  await expect(
    page.getByRole('heading', { name: /Testgleis West$/ }),
  ).toBeVisible();
  await toggle();
  await expect(map).toHaveAttribute('data-selection-frame-count', '1');
  await toggle();
  await page
    .getByRole('button', { name: 'Stellwerkleiste schließen', exact: true })
    .click();
  await clickAtPointer(page, WAGON.x, WAGON.y);
  await expect(
    page.getByRole('heading', { name: /^Om/, exact: false }),
  ).toBeVisible();
  await expect(map).toHaveAttribute('data-selection-frame-count', '0');
  await toggle();
  await expect(map).toHaveAttribute('data-selection-frame-count', '1');
  await expect(map).toHaveAttribute('data-camera-scale', camera!);
});
