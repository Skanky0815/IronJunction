import { expect, test } from '@playwright/test';
import { ready } from './helpers';

test('Wagen am Bild ziehen und mit der Tastatur verschieben', async ({
  page,
}) => {
  await page.goto('/spiel.html?testebene=e2e-rueckfahrt&kulisse=aus');
  await ready(page);
  await page.getByRole('button', { name: 'Streckenübersicht' }).click();
  await page.getByRole('button', { name: 'Bahnhof Lindenau' }).click();
  await page
    .getByRole('region', { name: 'Details' })
    .getByRole('button', { name: /^Üb .* Rückfahrt planen$/ })
    .click();
  const cards = page
    .getByRole('group', { name: 'Fahrzeuge ab Lok' })
    .locator('.return-card');
  const second = await cards
    .nth(1)
    .locator('.return-card-drag > span')
    .innerText();
  await cards.nth(1).locator('.vehicle-preview').dragTo(cards.first());
  await expect(cards.first()).toContainText(second);
  await cards
    .first()
    .getByRole('button', { name: /nach hinten$/ })
    .press('Enter');
  await expect(cards.nth(1)).toContainText(second);
});
