import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ready, steadyCamera } from './helpers';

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
  await page.getByRole('button', { name: 'Falkenried starten' }).click();
  await ready(page);
  const welcome = page.getByRole('dialog', { name: 'Begrüßung' });
  await expect(welcome).toContainText('Albrecht von Hagen');
  await expect(page.getByRole('dialog', { name: 'Handbuch' })).toHaveCount(0);
  await welcome.getByRole('button', { name: 'Dienst antreten' }).click();
  await page.keyboard.press('2');
  await page
    .getByRole('button', { name: 'Stellwerkleiste schließen', exact: true })
    .click();
  const angles = () =>
    Promise.all(
      ['rotation', 'elevation'].map((n) =>
        map(page).getAttribute(`data-camera-${n}`),
      ),
    );
  const [rotation, elevation] = await angles();
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  await expect.poll(async () => (await angles())[0]).not.toBe(rotation);
  await steadyCamera(page);
  await page
    .getByRole('button', { name: 'Ansicht flacher', exact: true })
    .click();
  await expect.poll(async () => (await angles())[1]).not.toBe(elevation);
  await steadyCamera(page);
  await expect
    .poll(async () => {
      const first = await camera(page);
      await page.waitForTimeout(400);
      return first === (await camera(page));
    })
    .toBe(true);
  const before = await camera(page);
  await page.getByRole('button', { name: 'Menü', exact: true }).click();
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
