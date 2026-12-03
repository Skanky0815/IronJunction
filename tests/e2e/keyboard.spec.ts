import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { closeOptions, openOptions, setInterlockingMode } from './helpers';

async function ready(page: Page) {
  await page.goto('/?fahrplan=aus');
  await page.evaluate(() =>
    window.localStorage.removeItem('ironjunction.keybindings'),
  );
  await page.reload();
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /.+/,
  );
  await page.locator('body').click({ position: { x: 5, y: 5 } });
}
const modeButton = (page: Page, name: string) =>
  page.locator('.vehicle-details').getByRole('button', { name, exact: true });

test('keyboard moves the camera, pauses and changes the speed', async ({
  page,
}) => {
  await ready(page);
  const map = page.getByTestId('world-map');
  const x = Number(await map.getAttribute('data-camera-x'));
  await page.keyboard.press('d');
  await expect
    .poll(async () => Number(await map.getAttribute('data-camera-x')))
    .toBeLessThan(x);
  const scale = Number(await map.getAttribute('data-camera-scale'));
  await page.keyboard.press('+');
  await expect
    .poll(async () => Number(await map.getAttribute('data-camera-scale')))
    .toBeGreaterThan(scale);
  await page.keyboard.press(' ');
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen', exact: true }),
  ).toBeVisible();
  await page.keyboard.press(' ');
  await page.keyboard.press('3');
  await expect(
    page.getByRole('button', { name: '4×', exact: true }),
  ).toHaveClass(/active/);
  await expect(
    page.getByRole('button', { name: '4×', exact: true }),
  ).toHaveAttribute('title', 'Tempo 4× (3)');
});

test('vehicle shortcuts use the same locks and ignore form fields and key repeat', async ({
  page,
}) => {
  await ready(page);
  await expect(modeButton(page, 'Rangierfahrt')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.keyboard.press('t');
  await expect(modeButton(page, 'Zugfahrt')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await openOptions(page, 'Stellwerk');
  await page.getByLabel('Stellwerksbedienung', { exact: true }).focus();
  await page.keyboard.press('t');
  await closeOptions(page);
  await expect(modeButton(page, 'Zugfahrt')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.evaluate(() =>
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 't', repeat: true }),
    ),
  );
  await expect(modeButton(page, 'Zugfahrt')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.keyboard.press('t');
  await expect(modeButton(page, 'Rangierfahrt')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(modeButton(page, 'Rangierfahrt')).toHaveAttribute(
    'aria-keyshortcuts',
    'T',
  );
});

async function clickTrack(page: Page, x: number, y: number) {
  const map = page.getByTestId('world-map');
  const box = (await map.boundingBox())!;
  const scale = Number(await map.getAttribute('data-camera-scale')),
    tx = Number(await map.getAttribute('data-camera-x')),
    ty = Number(await map.getAttribute('data-camera-y'));
  await page.mouse.click(box.x + tx + x * scale, box.y + ty + y * scale);
}

test('blocked actions stay blocked via keyboard', async ({ page }) => {
  await ready(page);
  await setInterlockingMode(page, 'automatic');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  const details = page.locator('.vehicle-details');
  await page.keyboard.press('z');
  await expect(
    details.getByRole('button', { name: 'Ziel auf der Karte wählen' }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(
    details.getByRole('button', { name: 'Fahrziel setzen', exact: true }),
  ).toBeVisible();
  await page.keyboard.press('z');
  await clickTrack(page, 600, 350);
  await expect(page.locator('[data-shortcut="reverse"]')).toBeDisabled();
  const events = await page.locator('.log-entry, .event').count();
  await page.keyboard.press('r');
  await expect(page.locator('[data-shortcut="reverse"]')).toBeDisabled();
  await expect(details).not.toContainText('Richtung gewechselt');
  expect(await page.locator('.log-entry, .event').count()).toBe(events);
  await page.keyboard.press('h');
  await expect(
    details
      .getByRole('button', { name: 'Fahrauftrag abbrechen', exact: true })
      .or(details.getByRole('button', { name: 'Anhalten', exact: true })),
  ).toBeVisible();
});

test('interlocking context switches boxes and rebinding changes the key', async ({
  page,
}) => {
  await ready(page);
  await page.keyboard.press('b');
  await expect(
    page.getByRole('heading', { name: 'Falkenried West', exact: true }),
  ).toBeVisible();
  await page.keyboard.press('e');
  await expect(
    page.getByRole('heading', { name: 'Falkenried West', exact: true }),
  ).toBeHidden();
  await page.keyboard.press('Escape');
  await openOptions(page, 'Tastatur');
  const chapter = page.getByTestId('keyboard-settings');
  await chapter.getByText('Lok ausgewählt', { exact: true }).click();
  await chapter
    .getByRole('button', {
      name: 'Taste für Rangier- / Zugfahrt umschalten ändern',
    })
    .click();
  await page.keyboard.press('y');
  await expect(chapter.locator('[data-action="mode"] kbd')).toHaveText('Y');
  await closeOptions(page);
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await page
    .getByRole('button', { name: 'Tenderlok T 3 K.P.E.V. T 3 · 6101' })
    .click();
  await page.keyboard.press('t');
  await expect(modeButton(page, 'Rangierfahrt')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.keyboard.press('y');
  await expect(modeButton(page, 'Zugfahrt')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});
