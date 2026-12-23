import { test, expect } from '@playwright/test';
import { openTestLevel, pauseGame, ready } from './helpers';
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
  await page.keyboard.press('b');
  const before = await frames(page);
  await page
    .getByRole('button', { name: 'Hebel Tw · 1 umlegen', exact: true })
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

for (const [name, url] of [
  ['Kleinwalde', '/spiel.html?station=kleinwalde&kulisse=aus'],
  ['die Testebene', `/spiel.html?testebene=${level.id}&kulisse=aus`],
])
  test(`baut Schienen, Schwellen und Drahtzüge für ${name} in Workern`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const created: string[] = [];
      Object.assign(window, { mapWorkers: created });
      window.Worker = class extends Worker {
        constructor(url: string | URL, options?: WorkerOptions) {
          super(url, options);
          created.push(String(url).match(/(track|wire)-worker/)?.[0] ?? '');
        }
      };
    });
    const warnings: string[] = [];
    page.on('console', (message) => {
      if (message.text().includes('Map worker unavailable'))
        warnings.push(message.text());
    });
    await page.goto(url);
    const map = page.getByTestId('world-map');
    await expect(map).toHaveAttribute('data-build-profile', /"total":/, {
      timeout: 60000,
    });
    await expect(map).toHaveAttribute('data-track-sleeper-parts', /^[1-9]/);
    await expect(map).toHaveAttribute('data-build-pending', 'false', {
      timeout: 60000,
    });
    await expect(map).toHaveAttribute('data-wire-routes', /^[1-9]/);
    const workers = await page.evaluate(() =>
      (window as unknown as { mapWorkers: string[] }).mapWorkers
        .filter(Boolean)
        .sort(),
    );
    expect(workers).toEqual(['track-worker', 'track-worker', 'wire-worker']);
    expect(warnings).toEqual([]);
  });

test('Westhafen draws a visible subset of its relief with scenery enabled', async ({
  page,
}) => {
  await page.goto('/spiel.html?station=westhafen');
  await ready(page);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-build-pending', 'false', {
    timeout: 60000,
  });
  await page.keyboard.press('F3');
  await expect
    .poll(async () => {
      const stats = await map.getAttribute('data-three-stats');
      return stats ? JSON.parse(stats).cost?.ground : undefined;
    })
    .toBeGreaterThan(0);
  const stats = JSON.parse((await map.getAttribute('data-three-stats'))!);
  expect(stats.cost.ground).toBeLessThan(400000);
});
