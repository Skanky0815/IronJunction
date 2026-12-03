import { test, expect } from '@playwright/test';
import { loadScenario, ready, selectVehicle, T3 } from './helpers';

test('the cash book lists fleet costs, coal supply and starts empty', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  const button = page.getByRole('button', {
    name: /^Kassenbuch · Kassenbestand/,
  });
  await expect(button).toHaveText('Kasse 25.000 M');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await button.click();
  const dialog = page.getByRole('dialog', { name: 'Kassenbuch' });
  await expect(dialog.getByRole('tab')).toHaveText([
    'Kassenbuch',
    'Übersicht',
    'Fahrzeugkosten',
    'Beschaffung',
    'Kohle',
  ]);
  await expect(dialog).toContainText('Noch keine Buchungen');
  await dialog.getByRole('tab', { name: 'Übersicht' }).click();
  await expect(dialog.locator('.ledger-figure').first()).toContainText(
    '25.000,00 M',
  );
  await dialog.getByRole('tab', { name: 'Fahrzeugkosten' }).click();
  const costs = dialog.getByRole('table', { name: 'Kosten eigener Fahrzeuge' });
  await expect(costs.locator('tbody tr')).toHaveCount(7);
  await expect(costs).toContainText('K.P.E.V. T 3 · 6101');
  await expect(costs).toContainText('32.000 M');
  await dialog.getByRole('tab', { name: 'Kohle' }).click();
  await expect(dialog).toContainText('Direktlieferung frei Bw');
  await expect(dialog).toContainText('Eigenbeschaffung ab Zeche Lindenau');
  await dialog.getByRole('button', { name: 'Kassenbuch schließen' }).click();
  await expect(dialog).toHaveCount(0);
});

test('taking water is booked and lowers the cash shown in the header', async ({
  page,
}) => {
  await loadScenario(page, 't3AtBwWaterCrane');
  await selectVehicle(page, T3);
  await page
    .getByText('Lokdienst · Reparatur und Versorgung', { exact: true })
    .click();
  await expect(page.getByTestId('workshop-info')).toContainText(
    /Nächste Wartung in [0-9,]+ h Fahrt oder [0-9,]+ km/,
  );
  await expect(page.getByTestId('workshop-info')).toContainText(
    'Werkstatt: 0 von 2 Plätzen belegt',
  );
  await page
    .getByRole('button', { name: 'Wasser fassen · 45 s', exact: true })
    .click();
  const button = page.getByRole('button', {
    name: /^Kassenbuch · Kassenbestand/,
  });
  await expect(button).not.toHaveText('Kasse 25.000 M');
  await button.click();
  const journal = page
    .getByRole('dialog', { name: 'Kassenbuch' })
    .getByRole('table', { name: 'Buchungen' });
  await expect(journal.locator('tbody tr').first()).toContainText('Wasser');
  await expect(journal.locator('tbody tr').first()).toContainText(
    'K.P.E.V. T 3',
  );
  await page
    .getByRole('dialog', { name: 'Kassenbuch' })
    .getByRole('tab', { name: 'Übersicht' })
    .click();
  const chart = page.getByTestId('ledger-chart');
  await expect(chart.locator('.ledger-bar.expense')).toHaveCount(1);
  const box = (await chart.locator('.ledger-bar.expense').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.locator('.ledger-tooltip')).toContainText('Ausgaben');
  await expect(page.locator('.ledger-tooltip')).toContainText('Saldo -');
  await page.getByRole('button', { name: 'Tage', exact: true }).click();
  await expect(chart).toHaveAttribute('data-range', 'days');
  const day = (await chart.locator('.ledger-bar.expense').boundingBox())!;
  await page.mouse.move(day.x + day.width / 2, day.y + day.height / 2);
  await expect(page.locator('.ledger-tooltip')).toContainText('Tag 1');
});

test('buying a wagon books the price and lists it until the next transfer', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await page
    .getByRole('button', { name: /^Kassenbuch · Kassenbestand/ })
    .click();
  const dialog = page.getByRole('dialog', { name: 'Kassenbuch' });
  await dialog.getByRole('tab', { name: 'Beschaffung' }).click();
  await expect(
    dialog.getByRole('button', { name: /^G 8\.1 .* kaufen$/ }),
  ).toBeDisabled();
  await dialog
    .getByRole('button', {
      name: 'Omk · Offener Güterwagen, niedrige Bordwand kaufen',
    })
    .click();
  const pending = dialog.getByRole('region', { name: 'Bestellte Fahrzeuge' });
  await expect(pending).toContainText('K.P.E.V. Omk 43101');
  await expect(
    page.getByRole('button', { name: /^Kassenbuch · Kassenbestand/ }),
  ).toHaveText('Kasse 20.300 M');
  await dialog.getByRole('tab', { name: 'Kassenbuch' }).click();
  await expect(
    dialog
      .getByRole('table', { name: 'Buchungen' })
      .locator('tbody tr')
      .first(),
  ).toContainText('Beschaffung');
});
