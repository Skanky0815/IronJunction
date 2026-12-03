import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { loadScenario, openSignalA, ready, selectVehicle, T3 } from './helpers';

const G81 = 'Schlepptenderlok G 8.1 K.P.E.V. G 8.1 · 5159';

async function openDepotService(page: Page) {
  await page
    .getByText('Lokdienst · Reparatur und Versorgung', { exact: true })
    .click();
}

async function signalN(page: Page) {
  await openSignalA(page);
  await page
    .locator('.signal-panel .switch-list')
    .getByRole('button', { name: 'N Einfahrt Ost', exact: true })
    .click();
}

test('fill water at the Bw crane', async ({ page }) => {
  await loadScenario(page, 't3AtBwWaterCrane');
  await selectVehicle(page, T3);
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await openDepotService(page);
  await expect(
    page.getByRole('button', { name: 'Bekohlen', exact: true }),
  ).toBeDisabled();
  await page
    .getByRole('button', { name: 'Wasser fassen · 45 s', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Richtung wechseln', exact: true }),
  ).toBeDisabled();
  await expect(page.locator('.order-status')).toContainText(
    'Lokdienst abgeschlossen',
  );
  await expect(page.locator('.specs')).toContainText('5000 l');
});

test('offer the engine shed as a drive goal for the shunting locomotive', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await selectVehicle(page, T3);
  await openDepotService(page);
  await expect(
    page.getByRole('button', { name: 'Fahrziel Lokschuppen', exact: true }),
  ).toBeEnabled();
  await expect(
    page.getByRole('button', { name: 'Bekohlen', exact: true }),
  ).toBeDisabled();
});

test('coal the stopped locomotive at the Bw coaling crane', async ({
  page,
}) => {
  await loadScenario(page, 't3AtCoaling');
  await selectVehicle(page, T3);
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await openDepotService(page);
  await expect(
    page.getByRole('button', { name: 'Wasser fassen · 45 s', exact: true }),
  ).toBeDisabled();

  await page.getByRole('button', { name: 'Bekohlen', exact: true }).click();
  await expect(page.locator('.order-status')).toContainText('Bekohlung');
  await expect(page.locator('.order-status')).toContainText(
    'Lokdienst abgeschlossen',
  );
  await expect(page.locator('.specs')).toContainText('1900 kg');
  await page
    .getByRole('button', { name: 'Lokstation zeigen', exact: true })
    .click();
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    '6',
  );
});

test('request the G8.1 visiting freight service from the handover panel', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await page.getByRole('button', { name: 'Fahrplan', exact: true }).click();
  await page
    .getByRole('button', { name: 'Übergabezug G 8.1 anfordern', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Fahrzeuge 14', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', {
      name: 'Übergabezug G 8.1 anfordern',
      exact: true,
    }),
  ).toHaveCount(0);
});

test('timetable lists the train sequence and lets the dispatcher give precedence', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  await page.getByRole('button', { name: 'Fahrplan', exact: true }).click();
  const log = page.getByRole('region', { name: 'Zugmeldebuch', exact: true });
  await expect(log).toContainText('Keine Zugfahrten geplant.');
  await page
    .getByRole('button', { name: 'Übergabezug G 8.1 anfordern', exact: true })
    .click();
  await page.getByRole('tab', { name: 'Personen', exact: true }).click();
  await page
    .getByRole('button', { name: 'Personenzug T 11 einsetzen', exact: true })
    .click();
  const rows = log.locator('tbody tr', { hasText: 'wartet' });
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toContainText('P');
  await expect(rows.nth(1)).toContainText('Üb');
  await log.getByRole('button', { name: /vorlassen$/ }).click();
  await expect(log).toContainText('vorgelassen');
  await page.getByRole('button', { name: 'Simulation fortsetzen' }).click();
  await expect(log).toContainText('44002');
});

test('timetable lets the player choose and change the service locomotive', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  await page.getByRole('button', { name: 'Fahrplan', exact: true }).click();
  await page.getByRole('tab', { name: 'Personen', exact: true }).click();
  const choice = page.getByLabel('Lok für Personenzüge');
  await choice.selectOption('Preußische P 8');
  await page
    .getByRole('button', { name: 'Personenzug P 8 einsetzen', exact: true })
    .click();
  await expect(choice).toHaveValue('Preußische P 8');
  await expect(page.locator('.panel-content h2')).toHaveText(
    'Personenzug mit P 8',
  );
  await choice.selectOption('Preußische T 9.3');
  await page
    .getByRole('button', { name: 'Lok übernehmen', exact: true })
    .click();
  await expect(choice).toHaveValue('Preußische T 9.3');
  await page.getByRole('button', { name: 'Fahrzeuge 12', exact: true }).click();
  await expect(
    page.getByRole('button', { name: /Tenderlok T 9.3 K.P.E.V. T 9.3 · 7201/ }),
  ).toBeVisible();
});

test('G8.1 waits at the closed main signal N and enters after permission', async ({
  page,
}) => {
  await loadScenario(page, 'g81WaitingAtSignalN');
  await page.getByRole('button', { name: 'Fahrplan', exact: true }).click();
  await expect(page.locator('.freight-panel')).toContainText('Signal N');
  await expect(page.locator('.freight-panel [role="status"]')).toContainText(
    'Üb 44002 · ',
  );
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-train-numbers',
    '',
  );
  await page.keyboard.down('Shift');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-train-numbers',
    'Üb 44002',
  );
  await page.keyboard.up('Shift');
  await selectVehicle(page, G81, 14);
  await expect(page.getByTestId('train-run')).toHaveText('Üb 44002');
  await expect(page.getByTestId('train-run')).toHaveAttribute(
    'title',
    'Übergabezug Üb 44002',
  );
  await expect(
    page.getByRole('status', {
      name: 'Betriebsart des Streckendienstes',
      exact: true,
    }),
  ).toHaveAttribute('data-movement-mode', 'train');
  await signalN(page);
  await page
    .getByRole('button', { name: 'Signal freigeben', exact: true })
    .click();
  await page.getByRole('button', { name: 'Fahrplan', exact: true }).click();
  await expect(page.locator('.freight-panel')).toContainText(
    'Übergabezug fährt ein',
  );
  await page
    .getByRole('button', { name: 'G 8.1 anzeigen', exact: true })
    .click();
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    '6',
  );
  await selectVehicle(page, G81, 14);
  await expect(
    page.getByRole('heading', { name: 'Schlepptenderlok G 8.1', exact: true }),
  ).toBeVisible();
  await expect(
    page
      .locator('.vehicle-details')
      .getByRole('button', { name: 'Fahrziel setzen', exact: true }),
  ).toBeDisabled();
  await expect(page.locator('.vehicle-details')).toContainText(
    'AUTOMATISCHER STRECKENDIENST',
  );
  await expect(
    page.getByRole('button', { name: 'Anhalten', exact: true }),
  ).toBeDisabled();
});

test('load the open wagons at the gravel works until they are ready for pickup', async ({
  page,
}) => {
  await loadScenario(page, 't3WithOpenWagonsAtGravelWorks');
  await selectVehicle(page, T3);
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Ladearbeiten starten', exact: true })
    .click();
  await expect(page.locator('.cargo-details')).toContainText('Ladearbeiten');
  await expect(
    page.getByRole('button', { name: 'Richtung wechseln', exact: true }),
  ).toBeDisabled();
  await expect(page.locator('.cargo-details')).toContainText('Abholbereit');
  await expect(page.locator('.cargo-details')).toContainText('15.0 / 15 t');
});

test('through traffic tab sets up an express and a through goods train', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  await page.getByRole('button', { name: 'Fahrplan', exact: true }).click();
  await page.getByRole('tab', { name: 'Durchgang', exact: true }).click();
  await page
    .getByRole('button', { name: 'Schnellzug P 8 einsetzen', exact: true })
    .click();
  await expect(page.getByLabel('Takt Schnellzug')).toHaveValue('1800');
  await page
    .getByLabel('Lok für Durchgangsgüterzüge')
    .selectOption('Preußische G 8.1');
  await page
    .getByRole('button', {
      name: 'Durchgangsgüterzug G 8.1 einsetzen',
      exact: true,
    })
    .click();
  await page.getByLabel('Takt Schnellzug').selectOption('3600');
  await expect(page.getByLabel('Takt Schnellzug')).toHaveValue('3600');
  const log = page.getByRole('region', { name: 'Zugmeldebuch', exact: true });
  await expect(log.locator('tbody tr', { hasText: '6702' })).toContainText(
    'Dg',
  );
  await page
    .getByRole('button', {
      name: 'Militärsonderzug G 8.1 einsetzen',
      exact: true,
    })
    .click();
  await expect(
    page.getByLabel('Mittlerer Abstand Militärsonderzug'),
  ).toHaveValue('3600');
  await expect(
    page.getByRole('region', { name: 'Militärsonderzug (Msdz)' }),
  ).toContainText('Noch kein Sonderzug angekündigt.');
  await page.getByRole('button', { name: 'Simulation fortsetzen' }).click();
  await expect(log).toContainText('6702');
});

test('handbook explains click-to-service, crane timing and wagon-to-bunker coal supply', async ({
  page,
}) => {
  await page.goto('/');
  await ready(page);
  await page.getByRole('button', { name: 'Handbuch', exact: true }).click();
  const handbook = page.getByRole('dialog', { name: 'Handbuch', exact: true });
  await handbook.getByRole('tab', { name: 'Fahrzeuge', exact: true }).click();
  const chapter = handbook.getByTestId('handbook-vehicles');
  await expect(chapter).toContainText('beginnt die Versorgung automatisch');
  await expect(chapter).toContainText('Wasserfassen dauert 45 Sekunden');
  await expect(chapter).toContainText('250 Kilogramm');
  await expect(chapter).toContainText(
    'Die Kohle wandert aus dem Wagen ins Lager und von dort in die Lok.',
  );
});
