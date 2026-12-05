import { test, expect } from '@playwright/test';
import { openSwitchW01, ready } from './helpers';

function frames(page: import('@playwright/test').Page) {
  return page
    .getByTestId('world-map')
    .getAttribute('data-rendered-frames')
    .then(Number);
}

test('the map draws only on change and at most once per second while idle', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await ready(page);
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen', exact: true }),
  ).toBeVisible();
  await page.waitForTimeout(1200);
  const idleStart = await frames(page);
  await page.waitForTimeout(3000);
  expect((await frames(page)) - idleStart).toBeLessThanOrEqual(4);
  await openSwitchW01(page);
  const before = await frames(page);
  await page
    .getByRole('button', { name: 'Weiche umstellen', exact: true })
    .click();
  await expect
    .poll(() => frames(page), { timeout: 2000, intervals: [20] })
    .toBeGreaterThan(before);
});
