import { expect, test } from '@playwright/test';
import { ready } from './helpers';
import { WORKER_HOUSE_SITES } from '../../src/rendering/worker-house-sites';
import { SETTLEMENT_HOUSES } from '../../src/rendering/settlement-layout';

const HOUSES = String(WORKER_HOUSE_SITES.length + SETTLEMENT_HOUSES.length);

test('worker houses rotate in the common lab and preserve their saved placement', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/asset-lab.html?setup=worker-estate');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await page
    .getByLabel('Platziertes Objekt auswählen', { exact: true })
    .selectOption('BH01');
  await page.getByRole('button', { name: '180° drehen', exact: true }).click();
  await expect(page.locator('#angle')).toHaveValue('195');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await page
    .getByLabel('Platziertes Objekt auswählen', { exact: true })
    .selectOption('BH01');
  await expect(page.locator('#angle')).toHaveValue('195');
  expect(errors).toEqual([]);
});

test('residential scenery is present on the map and disabled with the scenery switch', async ({
  page,
}) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/?ansicht=bahnarbeiter&fahrplan=aus');
  await ready(page);
  await expect(page.locator('[data-worker-house-buildings]')).toHaveAttribute(
    'data-worker-house-buildings',
    HOUSES,
  );
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  await page.goto('/?kulisse=aus&fahrplan=aus');
  await ready(page);
  await expect(page.locator('[data-vegetation-model]')).toHaveAttribute(
    'data-vegetation-model',
    'off',
  );
  await expect(page.locator('[data-worker-house-buildings]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
