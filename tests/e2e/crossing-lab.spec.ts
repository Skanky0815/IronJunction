import { openTestLevel } from './helpers';
import { expect, test } from '@playwright/test';

test('Schrankenstudie verbindet Vorschauzustände, Zeitregler und drehbare Aufstellung', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/asset-lab.html?setup=crossing');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  const state = page.getByLabel('Ausführung', { exact: true });
  await state.selectOption('opening');
  await page.locator('#time').fill('6');
  await expect(page.locator('#phase')).toHaveText('Öffnen · Wärter kurbelt');
  await expect(page.locator('#elapsed')).toContainText('6');
  await state.selectOption('occupied');
  await expect(page.locator('#phase')).toHaveText(
    'Gleis belegt · Wärter am Übergang',
  );
  await page.getByRole('button', { name: '180° drehen', exact: true }).click();
  await expect(page.locator('#angle')).toHaveValue('180');
  await expect(page.locator('canvas')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Karte übernimmt die Blockbelegung in die Schrankenanzeige', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openTestLevel(page, 'e2e-strassenschranke');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-road-crossing',
    'occupied',
  );
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-road-crossing',
    'occupied',
  );
  expect(errors).toEqual([]);
});

test('Freier Block zeigt geöffnete Schranken auf der kleinen Testebene', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openTestLevel(page, 'e2e-strassenschranke-frei');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-road-crossing',
    'open',
  );
  expect(errors).toEqual([]);
});
