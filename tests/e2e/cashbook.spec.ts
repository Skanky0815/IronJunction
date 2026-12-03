import { test, expect } from '@playwright/test';
import { ready } from './helpers';

test('the header shows the balance without overflowing and opens the cash book', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus&kulisse=aus');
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
  await expect(dialog).toContainText('Noch keine Buchungen');
  await dialog.getByRole('button', { name: 'Kassenbuch schließen' }).click();
  await expect(dialog).toHaveCount(0);
});
