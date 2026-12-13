import { test, expect } from '@playwright/test';
import { openSwitch, openTestLevel, pauseGame } from './helpers';
import { level } from '../../src/test-levels/levels/e2e-testgleis';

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
  await pauseGame(page);
  await page.waitForTimeout(1200);
  const idleStart = await frames(page);
  await page.waitForTimeout(3000);
  expect((await frames(page)) - idleStart).toBeLessThanOrEqual(4);
  await openSwitch(page, 'W1');
  const before = await frames(page);
  await page
    .getByRole('button', { name: 'Weiche umstellen', exact: true })
    .click();
  await expect
    .poll(() => frames(page), { timeout: 2000, intervals: [20] })
    .toBeGreaterThan(before);
});

test('misst die betriebsbereite Karte und die anschließend ergänzten Drahtzüge', async ({
  page,
}) => {
  const warnings: string[] = [];
  page.on('console', (message) => {
    if (message.text().includes('Map worker unavailable'))
      warnings.push(message.text());
  });
  await page.goto('/spiel.html?kulisse=aus&schatten=an');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-build-profile', /"ready":/, {
    timeout: 60000,
  });
  await expect(page.getByTestId('map-loading')).toHaveCount(0);
  await expect(map).toHaveAttribute('data-build-pending', 'false', {
    timeout: 60000,
  });
  const profile = JSON.parse((await map.getAttribute('data-build-profile'))!);
  expect(profile.ready).toBeGreaterThanOrEqual(profile.total);
  expect(profile.complete).toBeGreaterThan(profile.ready);
  for (const key of [
    'rails',
    'sleepers',
    'vehicles',
    'signals',
    'wirePack',
    't:baseRaster',
  ])
    expect(profile[key]).toBeGreaterThan(0);
  expect(profile).not.toHaveProperty('workerHouses');
  expect(profile).not.toHaveProperty('textureBake');
  await expect(map).toHaveAttribute('data-wire-routes', /^[1-9]/);
  expect(warnings).toEqual([]);
});
