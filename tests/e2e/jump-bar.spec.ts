import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ready } from './helpers';

const map = (page: Page) => page.getByTestId('world-map');

async function cameraX(page: Page) {
  return Number(await map(page).getAttribute('data-camera-x'));
}

test('the jump bar and its F keys centre the camera on stations and works', async ({
  page,
}) => {
  await page.goto('/spiel.html?kulisse=aus');
  await ready(page);
  await page.evaluate(() =>
    window.localStorage.removeItem('ironjunction.keybindings'),
  );
  const bar = page.getByRole('navigation', { name: 'Sprungziele' });
  await expect(
    bar.getByRole('button', { name: /^2\s*Stellwerk Fw$/ }),
  ).toBeVisible();
  const before = await cameraX(page);
  await page.keyboard.press('2');
  await expect.poll(() => cameraX(page)).not.toBe(before);
  await expect(map(page)).toHaveAttribute('data-camera-scale', /^6(\.0+)?$/);
  const atFw = await cameraX(page);
  await bar.getByRole('button', { name: /Sägewerk$/ }).click();
  await expect.poll(() => cameraX(page)).not.toBe(atFw);
  await expect(map(page)).toHaveAttribute('data-follow', '');
});
