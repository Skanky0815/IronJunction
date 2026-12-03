import { expect, test } from '@playwright/test';
import { ready, openOptions } from './helpers';

test('startup switches control all view aids and the worker interlocking mode', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('ironjunction.handbookOnStart', 'true'),
  );
  await page.goto('/?fahrplan=aus');
  await ready(page);
  const book = page.getByRole('dialog', { name: 'Handbuch', exact: true });
  const aids = book.getByRole('switch', {
    name: 'Alle Hilfsmarkierungen',
    exact: true,
  });
  const automatic = book.getByRole('switch', {
    name: 'Automatische Stellwerke',
    exact: true,
  });
  await expect(
    book.getByRole('region', { name: 'Dein Einstieg' }),
  ).toContainText('Neu hier?');
  const map = page.getByTestId('world-map');
  for (const enabled of [false, true]) {
    await aids.click();
    for (const name of [
      'routes-highlighted',
      'signals-highlighted',
      'track-names-visible',
      'selection-frames-visible',
      'blocks-visible',
      'journey-targets-visible',
    ])
      await expect(map).toHaveAttribute(`data-${name}`, String(enabled));
  }
  await automatic.click();
  await expect(automatic).toBeChecked();
  await page
    .getByRole('button', { name: 'Handbuch schließen', exact: true })
    .click();
  const options = await openOptions(page, 'Stellwerk');
  await expect(
    options.getByLabel('Stellwerksbedienung', { exact: true }),
  ).toHaveValue('automatic');
  await options.getByRole('tab', { name: 'Ansicht', exact: true }).click();
  await expect(
    options.getByRole('switch', {
      name: 'Gleisbelegung anzeigen',
      exact: true,
    }),
  ).toBeChecked();
});

test('startup automatic switch respects existing route locks', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await page
    .getByRole('button', { name: 'Fahrstraße ab A/SpW sperren', exact: true })
    .click();
  await page.getByRole('button', { name: 'Handbuch', exact: true }).click();
  const book = page.getByRole('dialog', { name: 'Handbuch', exact: true });
  await expect(
    book.getByRole('switch', { name: 'Automatische Stellwerke', exact: true }),
  ).toBeDisabled();
  await expect(book).toContainText(
    'Vor dem Wechsel alle Fahrstraßen auflösen.',
  );
  await expect(
    book.getByRole('switch', { name: 'Alle Hilfsmarkierungen', exact: true }),
  ).toBeEnabled();
});
