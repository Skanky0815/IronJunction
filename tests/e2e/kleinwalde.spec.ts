import { clickAtPointer, ready, openTestLevel } from './helpers';
import { test, expect } from '@playwright/test';

test('Kleinwalde zeigt beide Dorfmodelle neben dem Stellwerk im Testgleis', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=kleinwalde#viewport');
  const list = page.locator('#placed-assets');
  await expect(list).toContainText('Bauernhaus mit Scheunentor');
  await expect(list).toContainText('Dorfhaus mit Fensterläden');
  await expect(list).toContainText('Bahnhofstellwerk');
  await list.selectOption({ index: 1 });
  await page.getByRole('button', { name: '180° drehen' }).click();
  await expect(page.locator('#angle')).toHaveValue(/^-?180$/);
});

test('Kleinwalde begrenzt das Herauszoomen in der Bahnhofsübersicht', async ({
  page,
}) => {
  await page.goto('/spiel.html?station=kleinwalde&kulisse=aus');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-camera-scale', /\d/);
  await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
  const span = () =>
    map.evaluate(
      (el) =>
        Math.hypot(
          el.clientWidth,
          el.clientHeight / Number(el.dataset.cameraSquash),
        ) / Number(el.dataset.cameraScale),
    );
  await expect.poll(span).toBeCloseTo(230);
  await map.hover();
  await page.mouse.wheel(0, 1200);
  await expect.poll(span).toBeCloseTo(230);
});

test('Holzplatz, Ladestraße und Rampe sind mit ausgeschalteter Kulisse anklickbar', async ({
  page,
}) => {
  await page.goto('/spiel.html?station=kleinwalde&kulisse=aus');
  await ready(page);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-zone-marker-count', '6');
  await expect(map).toHaveAttribute('data-kleinwalde-stock', '2/0/2/2/0');
  await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
  for (const x of [292, 307, 330]) {
    await clickAtPointer(page, x, 21);
    const dialog = page.getByRole('dialog', { name: 'Betriebsübersicht' });
    await expect(dialog).toBeVisible();
    await dialog
      .getByRole('button', { name: 'Betriebsübersicht schließen' })
      .click();
  }
});

for (const [level, seconds, before, after] of [
  ['e2e-kleinwalde-laden-779', 779, '2/1/2/1/1', '2/1/2/0/1'],
  ['e2e-kleinwalde-laden-1260', 1260, '2/1/2/0/2', null],
  ['e2e-kleinwalde-laden-2637', 2637, '1/1/0/0/2', '0/1/0/0/2'],
] as const) {
  test(
    'Kleinwalde zeichnet den Lagerstand nach ' + seconds + ' Sekunden',
    async ({ page }) => {
      await openTestLevel(page, level, false);
      const map = page.getByTestId('world-map');
      await expect(map).toHaveAttribute('data-kleinwalde-stock', before);
      if (!after) return;
      await page
        .getByRole('button', { name: 'Simulation fortsetzen', exact: true })
        .click();
      await expect(map).toHaveAttribute('data-kleinwalde-stock', after);
    },
  );
}
