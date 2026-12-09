import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ready } from './helpers';

type Steam = { puffs: number; emitted: number; locos: number };

const map = (page: Page) => page.getByTestId('world-map');

async function steam(page: Page) {
  const raw = await map(page).getAttribute('data-steam-stats');
  return raw ? (JSON.parse(raw) as Steam) : null;
}

const frames = async (page: Page) =>
  Number(await map(page).getAttribute('data-rendered-frames'));

async function passes(page: Page) {
  const raw = await map(page).getAttribute('data-three-stats');
  return (JSON.parse(raw ?? '{}') as { passes?: number }).passes ?? 0;
}

async function start(page: Page, query: string) {
  await page.goto(`/spiel.html?kulisse=aus&testebene=e2e-anfahrt&${query}`);
  await ready(page);
  await page
    .getByRole('button', { name: 'Simulation fortsetzen', exact: true })
    .click();
}

test('a starting locomotive steams in the Three.js path and the map rests afterwards', async ({
  page,
}) => {
  test.slow();
  await start(page, 'schatten=an&uhrzeit=12');
  await expect(map(page)).toHaveAttribute('data-engine', 'three');
  await expect
    .poll(async () => (await steam(page))?.puffs ?? 0)
    .toBeGreaterThan(8);
  const smoking = await passes(page);
  await page.getByRole('button', { name: '4×', exact: true }).click();
  await expect
    .poll(async () => (await steam(page))?.puffs ?? -1, { timeout: 40000 })
    .toBe(0);
  expect((await steam(page))!.emitted).toBeGreaterThan(40);
  await page.waitForTimeout(1200);
  const rested = await frames(page);
  await page.waitForTimeout(3000);
  expect((await frames(page)) - rested).toBeLessThanOrEqual(4);
  expect(await passes(page)).toBeLessThan(smoking);
});

test('without shadows the map shows no steam and stays free of errors', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await start(page, 'schatten=aus');
  await expect(map(page)).toHaveAttribute('data-engine', 'pixi');
  await page.waitForTimeout(1500);
  expect(await steam(page)).toBeNull();
  expect(errors).toEqual([]);
});
