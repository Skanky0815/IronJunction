import { expect, test } from '@playwright/test';
import { openTestLevel, ready } from './helpers';

const map = (page: import('@playwright/test').Page) =>
  page.getByTestId('world-map');

const LEVELS = [
  ['e2e-schotterwerk-lager-leer', 'data-quarry-stock', '0'],
  ['e2e-schotterwerk-lager-voll', 'data-quarry-stock', '4'],
  ['e2e-gueterschuppen-lager-leer', 'data-goods-shed-stock', '0'],
  ['e2e-gueterschuppen-lager-voll', 'data-goods-shed-stock', '4'],
] as const;

test('quarry and goods shed draw their stock from the store in steps', async ({
  page,
}) => {
  for (const [level, attribute, step] of LEVELS) {
    await openTestLevel(page, level);
    await expect(map(page)).toHaveAttribute(attribute, step);
  }
});

test('the game map shows the stock of all visible sidings', async ({
  page,
}) => {
  await page.goto('/spiel.html?kulisse=aus');
  await ready(page);
  for (const attribute of [
    'data-sawmill-stock',
    'data-quarry-stock',
    'data-goods-shed-stock',
  ])
    await expect(map(page)).toHaveAttribute(attribute, /^[0-4](\/[0-4])?$/);
});
