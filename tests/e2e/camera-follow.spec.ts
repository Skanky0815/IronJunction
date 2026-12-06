import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  T3,
  dispatch,
  openTestLevel,
  selectVehicle,
  steadyCamera,
} from './helpers';
import { level as testgleis } from '../../src/test-levels/levels/testgleis';
import { level as kuppeln } from '../../src/test-levels/levels/testgleis-kuppeln';

function cameraX(page: Page) {
  return page
    .getByTestId('world-map')
    .getAttribute('data-camera-x')
    .then(Number);
}

test('only the follow button follows a locomotive, dragging the map ends it', async ({
  page,
}) => {
  await openTestLevel(page, testgleis.id);
  const map = page.getByTestId('world-map');
  const toggle = page.getByTestId('follow-toggle');
  await expect(map).not.toHaveAttribute('data-follow', /.+/);
  await expect(page.locator('.vehicle-details')).toBeHidden();
  await selectVehicle(page, T3, { follow: false });
  await expect(map).not.toHaveAttribute('data-follow', /.+/);
  await expect(toggle).toHaveText('Lok verfolgen');
  await toggle.click();
  await expect(map).toHaveAttribute('data-follow', 'lok-01');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(toggle).toContainText('Folgt T 3');
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await dispatch(page, 400, 0);
  for (let i = 0; i < 2; i++)
    await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  await steadyCamera(page);
  const before = await cameraX(page);
  await page
    .getByRole('button', { name: 'Simulation fortsetzen', exact: true })
    .click();
  await expect(page.locator('.order-status')).toContainText('Beschleunigt');
  await expect(map).toHaveAttribute('data-follow', 'lok-01');
  await expect.poll(() => cameraX(page)).not.toBe(before);
  const box = (await map.boundingBox())!;
  await page.mouse.move(box.x + 300, box.y + 300);
  await page.mouse.down();
  await page.mouse.move(box.x + 360, box.y + 330, { steps: 6 });
  await page.mouse.up();
  await expect(map).toHaveAttribute('data-follow', '');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(toggle).toHaveText('Lok verfolgen');
  await selectVehicle(page, T3, { follow: false });
  await expect(map).toHaveAttribute('data-follow', '');
  await toggle.click();
  await expect(map).toHaveAttribute('data-follow', 'lok-01');
  await toggle.click();
  await expect(map).toHaveAttribute('data-follow', '');
});

test('coupling, reversing and splitting keep following the locomotive', async ({
  page,
}) => {
  await openTestLevel(page, kuppeln.id);
  await selectVehicle(page, T3);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-follow', 'lok-01');
  await page.getByRole('button', { name: 'Ankuppeln', exact: true }).click();
  await expect(page.locator('.consist-heading')).toContainText('4 Fzg.');
  await page
    .getByRole('button', { name: 'Richtung wechseln', exact: true })
    .click();
  await page.getByRole('button', { name: 'Nach Fahrzeug 1 trennen' }).click();
  await expect(page.locator('.consist-heading')).toContainText('1 Fzg.');
  await expect(map).toHaveAttribute('data-follow', 'lok-01');
  await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
  await expect(map).toHaveAttribute('data-follow', '');
});

test('deselecting or choosing an interlocking ends following, N does not restart it', async ({
  page,
}) => {
  await openTestLevel(page, testgleis.id);
  const map = page.getByTestId('world-map');
  await selectVehicle(page, T3);
  await expect(map).toHaveAttribute('data-follow', 'lok-01');
  const box = (await map.boundingBox())!;
  await page.mouse.click(box.x + 150, box.y + 380);
  await expect(page.locator('.vehicle-details')).toBeHidden();
  await expect(map).toHaveAttribute('data-follow', '');
  await page.keyboard.press('n');
  await expect(page.locator('.vehicle-details')).toBeVisible();
  await expect(map).toHaveAttribute('data-follow', '');
  await page.getByTestId('follow-toggle').click();
  await expect(map).toHaveAttribute('data-follow', /^lok-/);
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await page
    .getByRole('button', { name: 'Tw Testgleis West', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-follow', '');
});
