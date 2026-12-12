import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  T3,
  dispatch,
  mapXY,
  openTestLevel,
  pauseGame,
  selectVehicle,
  steadyCamera,
  runShunter,
  shunterDone,
} from './helpers';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { testgleisState } from '../../src/test-levels/levels/e2e-testgleis';
import { level as testgleis } from '../../src/test-levels/levels/e2e-testgleis';
import { level as kuppeln } from '../../src/test-levels/levels/e2e-testgleis-kuppeln';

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
  await expect(toggle).toHaveAttribute('aria-label', 'Lok verfolgen');
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await dispatch(page, 250, 0);
  await expect(page.locator('.order-status')).toContainText('Beschleunigt');
  await toggle.click();
  await expect(map).toHaveAttribute('data-follow', 'lok-01');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(toggle).toHaveAttribute(
    'aria-label',
    'Kameraverfolgung beenden',
  );
  const before = await cameraX(page);
  await expect.poll(() => cameraX(page)).not.toBe(before);
  await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  await expect(map).toHaveAttribute('data-follow', 'lok-01');
  const box = (await map.boundingBox())!;
  await page.mouse.move(box.x + 300, box.y + 300);
  await page.mouse.down();
  await page.mouse.move(box.x + 360, box.y + 330, { steps: 6 });
  await page.mouse.up();
  await expect(map).toHaveAttribute('data-follow', '');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(toggle).toHaveAttribute('aria-label', 'Lok verfolgen');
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
  await runShunter(page);
  await page.keyboard.press('k');
  await expect(page.locator('.consist-heading')).toContainText('4 Fzg.', {
    timeout: 60000,
  });
  await shunterDone(page);
  await page.keyboard.press('r');
  await page.getByRole('button', { name: 'Nach Fahrzeug 1 trennen' }).click();
  await expect(page.locator('.consist-heading')).toHaveCount(0, {
    timeout: 60000,
  });
  await expect(map).toHaveAttribute('data-follow', 'lok-01');
  await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
  await expect(map).toHaveAttribute('data-follow', '');
});

test('deselecting keeps following, choosing an interlocking ends it', async ({
  page,
}) => {
  await openTestLevel(page, testgleis.id);
  const map = page.getByTestId('world-map');
  await selectVehicle(page, T3);
  await expect(map).toHaveAttribute('data-follow', 'lok-01');
  const box = (await map.boundingBox())!;
  await page.mouse.click(box.x + 150, box.y + 380);
  await expect(page.locator('.vehicle-details')).toBeHidden();
  await expect(map).toHaveAttribute('data-follow', 'lok-01');
  await page.keyboard.press('n');
  await expect(page.locator('.vehicle-details')).toBeVisible();
  await expect(map).toHaveAttribute('data-follow', /^lok-/);
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await page
    .getByRole('button', { name: 'Tw Testgleis West', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-follow', '');
});

test('the followed locomotive stays centred low in the map while turning and zooming', async ({
  page,
}) => {
  await openTestLevel(page, testgleis.id);
  const map = page.getByTestId('world-map');
  await selectVehicle(page, T3);
  await expect(map).toHaveAttribute('data-follow', 'lok-01');
  const pose = renderVehiclePoses(testgleisState()).find(
    (p) => p.id === 'lok-01',
  )!;
  const where = async () => {
    await steadyCamera(page);
    const box = (await map.boundingBox())!;
    const [x, y] = await mapXY(page, pose.x, pose.y);
    return { x: (x - box.x) / box.width, y: (y - box.y) / box.height };
  };
  for (const act of [
    async () => {},
    () => page.keyboard.press('e'),
    () => page.getByRole('button', { name: 'Vergrößern', exact: true }).click(),
    () => page.setViewportSize({ width: 1100, height: 760 }),
  ]) {
    await act();
    await expect
      .poll(async () => {
        const p = await where();
        return Math.abs(p.x - 0.5) < 0.03 && Math.abs(p.y - 2 / 3) < 0.03;
      })
      .toBe(true);
  }
});

test('the Westhafen transfer releases the camera at the portal', async ({
  page,
}) => {
  test.slow();
  await openTestLevel(page, 'e2e-kartenrand');
  await pauseGame(page);
  const map = page.getByTestId('world-map');
  await page.keyboard.press(',');
  await expect(map).toHaveAttribute('data-camera-rotation', '0');
  await selectVehicle(page, T3);
  await expect(map).toHaveAttribute('data-follow', 'lok-01');
  await steadyCamera(page);
  await runShunter(page);
  await expect(map).toHaveAttribute('data-follow', '', { timeout: 60000 });
  await expect(map).toHaveAttribute('data-follow-moving', 'false');
  await steadyCamera(page);
  const west = await cameraX(page);
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => cameraX(page)).toBeLessThan(west);
});
