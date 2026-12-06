import { test, expect } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { level, testgleisState } from '../../src/test-levels/levels/testgleis';

function frames(page: import('@playwright/test').Page) {
  return page
    .getByTestId('world-map')
    .getAttribute('data-rendered-frames')
    .then(Number);
}

test('the map draws only on change and at most once per second while idle', async ({
  page,
}) => {
  await openTestLevel(page, level.id);
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen', exact: true }),
  ).toBeVisible();
  await page.waitForTimeout(1200);
  const idleStart = await frames(page);
  await page.waitForTimeout(3000);
  expect((await frames(page)) - idleStart).toBeLessThanOrEqual(4);
  const node = testgleisState().network.nodes.weiche.point;
  await point(page, node.x, node.y);
  await expect(
    page.getByRole('heading', { name: 'Weiche W1', exact: true }),
  ).toBeVisible();
  const before = await frames(page);
  await page
    .getByRole('button', { name: 'Weiche umstellen', exact: true })
    .click();
  await expect
    .poll(() => frames(page), { timeout: 2000, intervals: [20] })
    .toBeGreaterThan(before);
});
