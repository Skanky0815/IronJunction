import { expect, test } from '@playwright/test';
import { openTestLevel } from './helpers';
import { level as station } from '../../src/test-levels/levels/e2e-bahnhof';
import { vehicleEntry } from '../../src/rendering/vehicle-catalog';

function seatedInCoaches() {
  const s = station.build();
  return Object.values(s.vehicles).reduce(
    (sum, v) => sum + (vehicleEntry(v)?.seating?.count(v) ?? 0),
    0,
  );
}

test('map personnel follow movement conditions and survive camera rotation', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const map = page.getByTestId('world-map');
  await openTestLevel(page, 'e2e-personal-geschoben');
  const onPlatform = /^c1:wagen-04:-?1$/;
  await expect(map).toHaveAttribute('data-shunters', onPlatform);
  await expect(map).toHaveAttribute(
    'data-crewed-locomotives',
    /(^|,)lok-01(,|$)/,
  );
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-shunters', onPlatform);
  for (const level of ['e2e-personal-gezogen', 'e2e-personal-halt']) {
    await openTestLevel(page, level);
    await expect(map).toHaveAttribute('data-shunters', onPlatform);
  }
  await openTestLevel(page, 'e2e-personal-zug');
  await expect(map).toHaveAttribute('data-shunters', '');
  await openTestLevel(page, 'e2e-rangierer-steigt');
  await expect(map).toHaveAttribute('data-shunters', /^c1:wagen-04:-?1:climb$/);
  await openTestLevel(page, 'e2e-rangierer-geht');
  await expect(map).toHaveAttribute('data-shunters', /^c1:wagen-04:-?1:walk$/);
  await openTestLevel(page, 'e2e-rangierer-bueckt');
  await expect(map).toHaveAttribute('data-shunters', /^c1:wagen-04:-?1:duck$/);
  await openTestLevel(page, 'e2e-rangierer-aufstehen');
  await expect(map).toHaveAttribute(
    'data-shunters',
    /^c\d+:wagen-04:-?1:stand$/,
  );
  await openTestLevel(page, 'e2e-rangierer-lok');
  await expect(map).toHaveAttribute('data-shunters', /^c\d+:lok-01:-?1:climb$/);
  await openTestLevel(page, 'e2e-rangierer-loks');
  await expect(map).toHaveAttribute(
    'data-shunters',
    /^(c\d:rangierlok-\d:-?1,?){6}$/,
  );
  await openTestLevel(page, 'e2e-rangierer-kuppelt');
  await expect(map).toHaveAttribute(
    'data-shunters',
    /^c1:wagen-04:-?1:couple$/,
  );
  expect(errors).toEqual([]);
});

test('passenger and baggage vehicles receive the leading shunter in a curve', async ({
  page,
}) => {
  for (const level of ['e2e-personal-bogen-c3', 'e2e-personal-bogen-pw3']) {
    await openTestLevel(page, level);
    await expect(page.getByTestId('world-map')).toHaveAttribute(
      'data-shunters',
      /c1:kauf-2:-?1/,
    );
    await expect(page.getByTestId('world-map').locator('canvas')).toBeVisible();
  }
});

test('passengers occupy station benches and coaches in the game world', async ({
  page,
}) => {
  await openTestLevel(page, station.id);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-waiting-passengers', '12');
  await expect(map).toHaveAttribute('data-seated-bench-passengers', '4');
  await expect(map).toHaveAttribute('data-station-masters', '1');
  const seated = seatedInCoaches();
  expect(seated).toBeGreaterThan(0);
  await expect(map).toHaveAttribute('data-coach-passengers', String(seated));
  await expect(map.locator('canvas')).toBeVisible();
});

test('train hand-brake crews are wired to production models and survive camera rotation', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openTestLevel(page, 'e2e-zug-bremser');
  const map = page.getByTestId('world-map');
  const expected = 'uebergabe-pw,bremser-smlru-haus';
  await expect(map).toHaveAttribute('data-brakemen', expected);
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-brakemen', expected);
  await expect(map.locator('canvas')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Rangierer im Testgleis zeigt Stirntritt, Treppe und Bühne', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=rangierer');
  const list = page.getByRole('listbox', {
    name: 'Platziertes Objekt auswählen',
  });
  for (const name of [/Rangierer am Sml/, /G10-Treppe/, /Omk-Bühne/]) {
    const option = list.getByRole('option', { name });
    await expect(option).toHaveCount(1);
    await list.selectOption({ label: await option.innerText() });
    await expect(
      page.getByRole('status').filter({ hasText: name }),
    ).toBeVisible();
  }
});

test('Tenderloks zeigen den Rangierer am Führerhaus', async ({ page }) => {
  await page.goto('/asset-lab.html?setup=tenderloks');
  const list = page.getByRole('listbox', {
    name: 'Platziertes Objekt auswählen',
  });
  for (const name of [
    /T3 mit Rangierer/,
    /T11 mit Rangierer/,
    /T 16.1 mit Rangierer/,
  ]) {
    const option = list.getByRole('option', { name });
    await expect(option).toHaveCount(1);
    await list.selectOption({ label: await option.innerText() });
    await page.getByRole('button', { name: '180° drehen' }).click();
    await expect(
      page.getByRole('status').filter({ hasText: name }),
    ).toBeVisible();
  }
});

test('Schlepptenderloks zeigen alle vier Führerhausleitern', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=schlepptender');
  const list = page.getByRole('listbox', {
    name: 'Platziertes Objekt auswählen',
  });
  for (const model of ['G 3', 'G 8.1', 'P 8', 'S 9'])
    await expect(
      list.getByRole('option', { name: model + ' mit Rangierer' }),
    ).toHaveCount(1);
});

test('Wagenprüfung wechselt Bauart und Richtung bei beiden Wagenenden', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=wagenpruefung');
  const select = (name: string) =>
    page.getByRole('combobox', { name, exact: true });
  await select('Wagengruppe').selectOption('personen');
  await expect(page).toHaveURL(/gruppe=personen/);
  await page.getByRole('button', { name: 'Weiter', exact: true }).click();
  await expect(page).toHaveURL(/wagen=/);
  const key = await select('Wagenbauart').inputValue();
  await select('Fahrtrichtung').selectOption('links');
  await expect(page).toHaveURL(/richtung=links/);
  await expect(select('Wagenbauart')).toHaveValue(key);
  for (const end of ['vorn', 'hinten'])
    await expect(
      page
        .getByRole('listbox', { name: 'Platziertes Objekt auswählen' })
        .getByRole('option', { name: 'Wagen · ' + end }),
    ).toHaveCount(1);
});

test('map crews ride Bavarian and Saxon tank locomotives', async ({ page }) => {
  for (const [level, id] of [
    ['e2e-bay-r33', 'r33-4701'],
    ['e2e-bay-dxi', 'dxi-2021'],
    ['e2e-ptl', 'ptl-4529'],
    ['e2e-sax-itv', 'itv-1'],
    ['e2e-sax-itv-rueckwaerts', 'itv-1'],
  ]) {
    await openTestLevel(page, level);
    await expect(page.getByTestId('world-map'), level).toHaveAttribute(
      'data-crewed-locomotives',
      id,
    );
  }
});
