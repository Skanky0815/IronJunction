import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ready } from './helpers';

const expectStartup = expect.configure({ timeout: 60_000 });
const map = (page: Page) => page.getByTestId('world-map');

async function openMainMenu(page: Page) {
  await page.goto('/spiel.html?kulisse=aus', { waitUntil: 'domcontentloaded' });
  const menu = page.getByRole('dialog', { name: 'Hauptmenü' });
  await expectStartup(menu).toBeVisible();
  return menu;
}

async function loadFromMainMenu(page: Page) {
  const menu = await openMainMenu(page);
  const load = menu.getByRole('button', { name: 'Laden', exact: true });
  await expectStartup(load, 'Spielstand im neuen Tab erkannt').toBeEnabled();
  await load.click();
  await expectStartup(menu).toHaveCount(0);
  await expectStartup(
    page.getByRole('status', { name: 'Ladebildschirm' }),
  ).toHaveCount(0);
  await ready(page);
}

async function camera(page: Page) {
  return map(page).evaluate(({ dataset }) => ({
    x: Math.round(Number(dataset.cameraX)),
    y: Math.round(Number(dataset.cameraY)),
    scale: Number(dataset.cameraScale),
    rotation: Number(dataset.cameraRotation),
    elevation: Number(dataset.cameraElevation),
    moving: dataset.cameraTurning === 'true' || dataset.followMoving === 'true',
  }));
}

async function changeView(page: Page) {
  const { rotation, elevation } = await camera(page);
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  await expect
    .poll(() => camera(page))
    .toMatchObject({
      rotation: rotation + 45,
      moving: false,
    });
  await page
    .getByRole('button', { name: 'Ansicht flacher', exact: true })
    .click();
  await expect
    .poll(() => camera(page))
    .toMatchObject({
      rotation: rotation + 45,
      elevation: elevation - 5,
      moving: false,
    });
}

test('cold start, new game, save and reopen keep the camera without a second welcome', async ({
  page,
  context,
}) => {
  test.slow();
  await context.addInitScript(() =>
    localStorage.setItem('ironjunction.startMenu', 'true'),
  );
  const menu = await openMainMenu(page);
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
  await changeView(page);
  const before = await camera(page);
  await page.getByRole('button', { name: 'Menü', exact: true }).click();
  const pause = page.getByRole('dialog', { name: 'Pausenmenü' });
  await pause.getByRole('button', { name: 'Speichern' }).click();
  await expect(pause.locator('.menu-note')).toContainText('gespeichert');
  await page.close();
  const reopened = await context.newPage();
  await loadFromMainMenu(reopened);
  await expectStartup.poll(() => camera(reopened)).toEqual(before);
  await expect(reopened.getByRole('dialog', { name: 'Begrüßung' })).toHaveCount(
    0,
  );
});
