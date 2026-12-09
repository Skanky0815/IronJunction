import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  T3,
  closeOptions,
  openTestLevel,
  openOptions,
  point,
  selectVehicle,
} from './helpers';

async function start(page: Page) {
  await openTestLevel(page, 'e2e-testgleis');
}

const EMPTY = { x: 220, y: 40 };

async function widths(page: Page) {
  return page.evaluate(() =>
    ['.workspace', '.map-area', '.world-view canvas'].map((selector) =>
      Math.round(
        document.querySelector(selector)!.getBoundingClientRect().width,
      ),
    ),
  );
}

test('the side bar disappears without a selection and the map takes its place (#29)', async ({
  page,
}) => {
  await start(page);
  const inspector = page.locator('.inspector');
  await expect(inspector).toHaveCount(0);
  await selectVehicle(page, T3, { follow: false });
  await expect(inspector).toBeVisible();
  const [, narrow] = await widths(page);
  await point(page, EMPTY.x, EMPTY.y);
  await expect(inspector).toHaveCount(0);
  await expect
    .poll(async () => {
      const [workspace, area, canvas] = await widths(page);
      return workspace === area && area === canvas && area > narrow;
    })
    .toBe(true);
  await selectVehicle(page, T3);
  await expect(inspector).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3' }),
  ).toBeVisible();
  await expect
    .poll(async () => {
      const [, area, canvas] = await widths(page);
      return area === canvas && area === narrow;
    })
    .toBe(true);
  await point(page, EMPTY.x, EMPTY.y);
  await expect(inspector).toHaveCount(0);
  await page.keyboard.press('n');
  await expect(inspector).toBeVisible();
});

test('holding Shift shows train, track and vehicle numbers until release or focus loss (#29)', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-testgleis-zug');
  const map = page.getByTestId('world-map'),
    plates = page.locator('.track-nameplates');
  const boxes = page.locator('.building-nameplates');
  const equipment = page.locator('.equipment-nameplates');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await expect(equipment).toBeHidden();
  await expect(map).toHaveAttribute('data-numbers-visible', 'false');
  await expect(map).toHaveAttribute('data-vehicle-numbers', '');
  await expect(map).toHaveAttribute('data-train-numbers', '');
  await expect(plates).toBeHidden();
  await expect(boxes).toBeHidden();
  await page.keyboard.down('Shift');
  await expect(map).toHaveAttribute('data-numbers-visible', 'true');
  await expect(map).toHaveAttribute('data-track-names-visible', 'true');
  await expect(plates).toBeVisible();
  await expect(boxes).toBeVisible();
  await expect(map).toHaveAttribute('data-train-numbers', 'Üb 44002');
  await expect(map).toHaveAttribute('data-vehicle-numbers', /T 3 · 6101/);
  await expect(map).toHaveAttribute('data-vehicle-numbers', /G 8\.1 · 5159/);
  await expect(equipment).toBeVisible();
  for (const kind of ['signal', 'switch'])
    await expect(
      equipment.locator(`span[data-kind="${kind}"]`).first(),
    ).toBeVisible();
  await page.keyboard.up('Shift');
  await expect(equipment).toBeHidden();
  await expect(map).toHaveAttribute('data-numbers-visible', 'false');
  await expect(map).toHaveAttribute('data-vehicle-numbers', '');
  await expect(map).toHaveAttribute('data-train-numbers', '');
  await expect(plates).toBeHidden();
  await expect(boxes).toBeHidden();
  await page.keyboard.down('Shift');
  await expect(map).toHaveAttribute('data-numbers-visible', 'true');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(map).toHaveAttribute('data-numbers-visible', 'false');
  await page.keyboard.up('Shift');
  await page.keyboard.down('Shift');
  await expect(map).toHaveAttribute('data-numbers-visible', 'true');
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => 'hidden',
    });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(map).toHaveAttribute('data-numbers-visible', 'false');
  await page.keyboard.up('Shift');
});

test('Shift labels leave keyboard shortcuts and form fields alone (#29)', async ({
  page,
}) => {
  await start(page);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  const map = page.getByTestId('world-map');
  const x = Number(await map.getAttribute('data-camera-x'));
  await page.keyboard.down('Shift');
  await expect(map).toHaveAttribute('data-numbers-visible', 'true');
  await page.keyboard.press('d');
  await expect
    .poll(async () => Number(await map.getAttribute('data-camera-x')))
    .toBeLessThan(x);
  await page.keyboard.up('Shift');
  await expect(map).toHaveAttribute('data-numbers-visible', 'false');
  await openOptions(page, 'Stellwerk');
  await page.getByLabel('Stellwerksbedienung', { exact: true }).focus();
  await page.keyboard.down('Shift');
  await expect(map).toHaveAttribute('data-numbers-visible', 'false');
  await page.keyboard.up('Shift');
  await closeOptions(page);
});
