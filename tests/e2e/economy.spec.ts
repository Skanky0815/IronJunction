import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ready } from './helpers';

async function start(page: Page, url = '/?fahrplan=aus') {
  await page.goto(url);
  await ready(page);
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
}

const nav = (page: Page, name: string) =>
  page
    .getByRole('navigation', { name: 'Hauptnavigation' })
    .getByRole('button', { name, exact: true });

test('transport overview shows reserved goods and wagons and moves cancelled orders below', async ({
  page,
}) => {
  await start(page);
  await nav(page, 'Aufträge').click();
  const open = page.locator('.transport-card', {
    hasText: 'Schotterwerk → Lindenau',
  });
  await expect(open).toContainText('45 t Schotter');
  await expect(open).toContainText('Disponiert');
  await expect(open).toContainText('K.P.E.V. Om 41201');
  await expect(open.locator('.transport-blocker')).toContainText(
    'Ladezone am Schotterwerk',
  );
  await expect(
    page.locator('.transport-card', { hasText: 'Rundholz' }),
  ).toContainText('nächsten Übergabe');
  await open.getByRole('button', { name: 'Auftrag abbrechen' }).click();
  const cancelled = page.locator('.transport-card[data-status="cancelled"]');
  await expect(cancelled).toContainText('Abgebrochen');
  await expect(cancelled.getByRole('button')).toHaveCount(0);
});

test('wagon tab selects a consist next to the loading button', async ({
  page,
}) => {
  await start(page);
  await nav(page, 'Aufträge').click();
  await page.getByRole('tab', { name: 'Wagen', exact: true }).click();
  const group = page.locator('.cargo-consist').first();
  await expect(
    group.getByRole('button', { name: 'Ladearbeiten starten' }),
  ).toBeDisabled();
  await group.getByRole('button', { name: 'Auswählen', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Aufträge' })).toHaveCount(0);
  await expect(page.locator('.vehicle-details')).toBeVisible();
});

test('industry button opens the overview with tabs, stocks and production', async ({
  page,
}) => {
  await start(page);
  await nav(page, 'Betriebe').click();
  const dialog = page.getByRole('dialog', { name: 'Betriebsübersicht' });
  await expect(dialog).toContainText('VERARBEITER');
  await expect(dialog).toContainText('Arbeitszeit 06:00–18:00');
  await expect(dialog).toContainText('Rundholz');
  await expect(dialog).toContainText('Produktion aktiv');
  await dialog.getByRole('tab', { name: 'Westhafen', exact: true }).click();
  await expect(dialog).toContainText('NACHBARBAHNHOF');
  await nav(page, 'Betriebe').click();
  await expect(dialog).toHaveCount(0);
});

test('a new game runs passenger and through trains on a fixed timetable', async ({
  page,
}) => {
  await start(page, '/');
  await nav(page, 'Fahrplan').click();
  await page.getByRole('tab', { name: 'Personen', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Fahrplan' });
  const planned = dialog
    .getByRole('region', { name: 'Zugmeldebuch', exact: true })
    .locator('.planned-row');
  await expect(planned.first()).toContainText('802');
  await expect(planned.first()).toContainText('geplant');
  await expect(dialog).toContainText('Fester Takt alle 30 min');
  await expect(dialog).toContainText('nächste Fahrt 08:15 Uhr');
  await expect(
    dialog.getByRole('button', { name: 'Lok übernehmen', exact: true }),
  ).toBeDisabled();
  await page.getByRole('tab', { name: 'Durchgang', exact: true }).click();
  await expect(dialog).toContainText('nächste Fahrt 08:45 Uhr');
  await page.getByRole('tab', { name: 'Übergabe', exact: true }).click();
  await expect(
    dialog.getByRole('button', { name: 'Übergabezug G 8.1 anfordern' }),
  ).toBeVisible();
});
