import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ready } from './helpers';

const map = (page: Page) => page.getByTestId('world-map');

async function camera(page: Page) {
  const names = ['x', 'y', 'scale', 'rotation', 'elevation'];
  const values = await Promise.all(
    names.map((n) => map(page).getAttribute(`data-camera-${n}`)),
  );
  return values.map((v) => Math.round(Number(v))).join('/');
}

test('cold start, new game, save and reload keep the camera without a second welcome', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('ironjunction.startMenu', 'true'),
  );
  await page.goto('/spiel.html?kulisse=aus');
  const menu = page.getByRole('dialog', { name: 'Hauptmenü' });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('button', { name: 'Speichern' })).toHaveCount(0);
  await menu.getByRole('button', { name: 'Neues Spiel' }).click();
  await ready(page);
  const welcome = page.getByRole('dialog', { name: 'Begrüßung' });
  await expect(welcome).toContainText('Albrecht von Hagen');
  await expect(page.getByRole('dialog', { name: 'Handbuch' })).toHaveCount(0);
  await welcome.getByRole('button', { name: 'Dienst antreten' }).click();
  await page.keyboard.press('2');
  await page.keyboard.press('e');
  await page.keyboard.press('PageDown');
  await page.waitForTimeout(600);
  const before = await camera(page);
  await page.keyboard.press('Escape');
  const pause = page.getByRole('dialog', { name: 'Pausenmenü' });
  await pause.getByRole('button', { name: 'Speichern' }).click();
  await expect(pause.locator('.menu-note')).toContainText('gespeichert');
  await page.reload();
  await expect(menu).toBeVisible();
  const load = menu.getByRole('button', { name: 'Laden' });
  await expect(load).toBeEnabled();
  await load.click();
  await expect(menu).toHaveCount(0);
  await expect(
    page.getByRole('status', { name: 'Ladebildschirm' }),
  ).toHaveCount(0);
  await expect.poll(() => camera(page)).toBe(before);
  await expect(welcome).toHaveCount(0);
});
