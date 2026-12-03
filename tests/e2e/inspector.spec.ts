import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  T3,
  closeOptions,
  loadScenario,
  openOptions,
  point,
  ready,
  selectVehicle,
} from './helpers';

async function start(page: Page) {
  await page.goto('/?fahrplan=aus');
  await ready(page);
}

async function widths(page: Page) {
  return page.evaluate(() =>
    ['.workspace', '.map-area', '.world-view canvas'].map((selector) =>
      Math.round(
        document.querySelector(selector)!.getBoundingClientRect().width,
      ),
    ),
  );
}

async function selectWagon(page: Page) {
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await page.locator('button:has(.fleet-icon.wagon)').first().click();
  await expect(page.locator('.type-pill')).toContainText('GÜTERWAGEN');
}

test('the side bar disappears without a selection and the map takes its place (#29)', async ({
  page,
}) => {
  await start(page);
  const inspector = page.locator('.inspector');
  await expect(inspector).toBeVisible();
  const [, narrow] = await widths(page);
  await point(page, 560, 350);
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
  await point(page, 560, 350);
  await expect(inspector).toHaveCount(0);
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await expect(inspector).toBeVisible();
});

test('holding Shift shows train, track and vehicle numbers until release or focus loss (#29)', async ({
  page,
}) => {
  await loadScenario(page, 'g81WaitingAtSignalN');
  const map = page.getByTestId('world-map'),
    plates = page.locator('.track-nameplates');
  const boxes = page.locator('.building-nameplates');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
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
  await page.keyboard.up('Shift');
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

test('vehicle inspector omits acceleration, braking distance, total mass and wagon driving controls (#29)', async ({
  page,
}) => {
  await start(page);
  const details = page.locator('.vehicle-details');
  for (const text of ['Beschleunigung', 'Bremsweg', 'Gesamtmasse'])
    await expect(details).not.toContainText(text);
  await expect(details).toContainText('Geschwindigkeit');
  await expect(details).toContainText('FAHRAUFTRAG');
  await expect(
    details.getByRole('button', { name: 'Fahrziel setzen', exact: true }),
  ).toBeVisible();
  await selectWagon(page);
  for (const text of ['Beschleunigung', 'Bremsweg', 'Gesamtmasse'])
    await expect(details).not.toContainText(text);
  await expect(details).toContainText('Ladung');
  await expect(details).not.toContainText('FAHRAUFTRAG');
  await expect(details.locator('.order-status')).toHaveCount(0);
  await expect(
    details.getByRole('button', { name: 'Fahrziel setzen', exact: true }),
  ).toHaveCount(0);
  for (const name of ['Richtung wechseln', 'Fahrauftrag abbrechen'])
    await expect(
      details.getByRole('button', { name, exact: true }),
    ).toHaveCount(0);
  await expect(details.getByTestId('reservation-status')).toHaveCount(0);
  for (const name of ['Ankuppeln', 'Abkuppeln'])
    await expect(
      details.getByRole('button', { name, exact: true }),
    ).toBeVisible();
  const number = await page.locator('.vehicle-title p').innerText();
  const entry = details.locator('.consist-list button.selected');
  await expect(entry.locator('.consist-entry-name')).toHaveText(/^\S+ \d+$/);
  expect(number).toContain(
    await entry.locator('.consist-entry-name').innerText(),
  );
  await expect(entry).not.toContainText('Wagen 0');
  await selectVehicle(page, T3);
  await expect(details).toContainText('FAHRAUFTRAG');
  for (const name of ['Richtung wechseln', 'Ankuppeln', 'Abkuppeln'])
    await expect(
      details.getByRole('button', { name, exact: true }),
    ).toBeVisible();
  await expect(details.getByTestId('reservation-status')).toBeVisible();
});
