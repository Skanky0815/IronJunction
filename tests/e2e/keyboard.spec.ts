import { pauseGame, openTestLevel } from './helpers';
import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

async function ready(page: Page) {
  await openTestLevel(page, 'e2e-testgleis');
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
  await page.keyboard.press('i');
  await expect
    .poll(async () => Number(await map.getAttribute('data-camera-scale')))
    .toBeGreaterThan(scale);
  const resume = page.getByRole('button', {
      name: 'Simulation fortsetzen',
      exact: true,
    }),
    pause = page.getByRole('button', {
      name: 'Simulation pausieren',
      exact: true,
    });
  await pauseGame(page);
  await page.keyboard.press(' ');
  await expect(pause).toBeVisible();
  await page.keyboard.press(' ');
  await expect(resume).toBeVisible();
  await page.keyboard.press('+');
  await expect(
    page.getByRole('button', { name: '2×', exact: true }),
  ).toHaveClass(/active/);
  await page.keyboard.press('+');
  await expect(
    page.getByRole('button', { name: '4×', exact: true }),
  ).toHaveClass(/active/);
  await page.keyboard.press('-');
  await expect(
    page.getByRole('button', { name: '2×', exact: true }),
  ).toHaveClass(/active/);
});
