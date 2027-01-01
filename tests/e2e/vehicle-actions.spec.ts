import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openTestLevel, point, resumeGame } from './helpers';
import { levels as ptlLevels } from '../../src/test-levels/levels/e2e-ptl';
import { vehiclePoses } from '../../src/simulation/track';

async function openDoors(page: Page, count: number) {
  const map = page.getByTestId('world-map');
  const read = async () =>
    ((await map.getAttribute('data-open-cargo-doors')) ?? '')
      .split(' ')
      .filter(Boolean)
      .map((entry) => Number(entry.split(':').at(-1)));
  await expect.poll(async () => (await read()).length).toBe(count);
  return read();
}

for (const level of ['e2e-pwpost-rampe', 'e2e-post-rampe'])
  test(`${level}: both postal cars open only their ramp side`, async ({
    page,
  }) => {
    await openTestLevel(page, level, false);
    await resumeGame(page);
    const [first, second] = await openDoors(page, 2);
    expect(Math.abs(first)).toBe(1);
    expect(second).toBe(-first);
  });

test('e2e-nm-entladung: the reefer opens its doors for the Seefisch order', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-nm-entladung', false);
  await resumeGame(page);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-open-cargo-doors', /nm-1:-?1/);
});

for (const key of [
  'bierwagen-bier-kwRamp-lindenau',
  'esslingen-bier-westhafen-goodsShed',
])
  test(`${key}: the loading gang works at an open cargo door`, async ({
    page,
  }) => {
    await openTestLevel(page, `ladepruefung:${key}:arbeit`, false);
    const map = page.getByTestId('world-map');
    await expect(map).toHaveAttribute(
      'data-unload-workers',
      /ladepruefung-wagen/,
    );
    await expect(map).toHaveAttribute(
      'data-open-cargo-doors',
      /ladepruefung-wagen:-?1/,
    );
  });

test('e2e-ptl-rauchkammer: the PtL shows smokebox cleaning in progress', async ({
  page,
}) => {
  const id = 'e2e-ptl-rauchkammer';
  await openTestLevel(page, id, false);
  const [pose] = vehiclePoses(
    ptlLevels()
      .find((l) => l.id === id)!
      .build(),
  );
  await point(page, pose.x, pose.y);
  await expect(
    page.getByRole('meter', { name: /Rauchkammer/ }),
  ).toHaveAttribute('aria-valuetext', /Reinigung/);
});

for (const [url, asset, states, view] of [
  ['/asset-lab.html?setup=mffe#viewport', 'W10', ['doorOpen', 'rolling'], true],
  ['/asset-lab.html?setup=mffe#W30', 'W30', ['doorOpen', 'rolling'], true],
  [
    '/asset-lab.html?setup=bayglvo#viewport',
    'W10',
    ['doorOpen', 'rolling'],
    true,
  ],
  ['/asset-lab.html?setup=bayglvo#W30', 'W30', ['doorOpen', 'rolling'], true],
  ['/asset-lab.html?setup=baywechsel', 'N1', ['full', 'empty'], true],
  ['/asset-lab.html?setup=baywechsel#viewport', 'C1', ['doorOpen', 'on'], true],
  ['/asset-lab.html?setup=baywechsel#W1', 'W1', ['doorOpen', 'empty'], true],
  [
    '/asset-lab.html?setup=baymilch',
    'G2',
    ['doorRight', 'rolling', 'reverseRolling'],
    true,
  ],
  ['/asset-lab.html?setup=baymilch#G1', 'G1', ['doorLeft', 'doorRight'], true],
  [
    '/asset-lab.html?setup=baymilch#viewport',
    'N1',
    ['doorLeft', 'doorRight'],
    true,
  ],
  [
    '/asset-lab.html?setup=bayp',
    'B1',
    ['doorLeft', 'doorRight', 'rolling', 'reverseRolling'],
    true,
  ],
  [
    '/asset-lab.html?setup=topf',
    'B1',
    ['doorLeft', 'doorRight', 'rolling', 'reverseRolling'],
    true,
  ],
  ['/asset-lab.html?setup=topf-pfalz', 'A1', ['doorLeft', 'doorRight'], true],
  ['/asset-lab.html?setup=abteilwagen', 'C02', ['doorOpen', 'rolling'], false],
  ['/asset-lab.html?setup=express', 'C01', ['doorOpen', 'on'], true],
  [
    '/asset-lab.html?setup=bay55',
    'A01',
    ['rolling', 'reverseRolling', 'routeA', 'entryOpen', 'full'],
    false,
  ],
  [
    '/asset-lab.html?setup=g34h',
    'A01',
    ['rolling', 'reverseRolling', 'routeA', 'entryOpen', 'full'],
    false,
  ],
  [
    '/asset-lab.html?setup=p35n',
    'A01',
    ['rolling', 'reverseRolling', 'routeA', 'entryOpen', 'full'],
    false,
  ],
  [
    '/asset-lab.html?setup=dii',
    'A1',
    ['rolling', 'reverseRolling', 'entryOpen', 'full'],
    false,
  ],
  ['/asset-lab.html?setup=gt44', 'A1', ['rolling', 'reverseRolling'], false],
  ['/asset-lab.html?setup=bay243', 'PG1', ['rolling', 'reverseRolling'], false],
  ['/asset-lab.html?setup=bay339', 'P2', ['routeA', 'routeB'], false],
] as const)
  test(`${url}: lab animations redraw the model`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(url);
    await expect(page.locator('html')).toHaveAttribute(
      'data-lab-ready',
      'true',
    );
    await page.locator('#placed-assets').selectOption(asset);
    if (view) {
      for (const axis of ['#x', '#y']) {
        await page.locator(axis).fill('0');
        await page.locator(axis).press('Tab');
      }
      await page.locator('#zoom').fill('24');
    }
    const canvas = page.locator('#viewport canvas');
    const time = page.locator('#time');
    for (const state of states) {
      await page.locator('#preview-state').selectOption(state);
      await time.fill('0');
      const rest = await canvas.screenshot();
      await time.fill('2.5');
      await expect
        .poll(async () => (await canvas.screenshot()).equals(rest))
        .toBe(false);
    }
    expect(errors).toEqual([]);
  });

test('topfwagen shows the bare rack immediately when selected', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=topf-leer#viewport');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  const select = page.locator('#preview-state');
  await expect(select).toHaveValue('empty');
  const canvas = page.locator('#viewport canvas');
  const bare = await canvas.screenshot();
  await select.selectOption('rolling');
  await expect
    .poll(async () => (await canvas.screenshot()).equals(bare))
    .toBe(false);
  await select.selectOption('empty');
  await expect
    .poll(async () => (await canvas.screenshot()).equals(bare))
    .toBe(true);
});
