import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openTestLevel, point, resumeGame } from './helpers';
import { levels as ptlLevels } from '../../src/test-levels/levels/e2e-ptl';
import { vehiclePoses } from '../../src/simulation/track';

for (const [level, shunter] of [
  ['e2e-esslingen-rangierer', /^treppe:esslingen-600048:/],
  ['e2e-bierwagen-rangierer', /^treppe:bierwagen-601787:/],
  ['e2e-nm-rangierer', /^treppe:nm-1:/],
  ['e2e-sax-itv-rangierer', /^itv:itv-1:1$/],
  ['e2e-sax-itv-rangierer-hinten', /^itv:itv-1:-1$/],
  ['e2e-bay243-rangierer', /^bay243:pwg-1:1$/],
  ['e2e-bay243-tritt', /^bay243:pwg-1:-1$/],
  ['e2e-bay339-rangierer', /^bay339:holz:-1$/],
  ['e2e-bay339-tritt', /^bay339:leer:1$/],
  ['e2e-bay309-rangierer', /^bay309:bay309cab-0:1$/],
  ['e2e-bay313-rangierer', /^bay313:bay313cab-0:1$/],
  ['e2e-bay309-tritt', /^bay309:bay309-0:-1$/],
  ['e2e-bay313-tritt', /^bay313:bay313-0:-1$/],
  ['e2e-sax15-rangierer', /^sax15:sax15-1:/],
  ['e2e-sax15-tritt', /^sax15:sax15-2:/],
  ['e2e-ptl-vorn', /^ptl:ptl-4529:1$/],
  ['e2e-ptl-hinten', /^ptl:ptl-4529:-1$/],
] as const)
  test(`${level}: the shunter stands at the vehicle's own access`, async ({
    page,
  }) => {
    await openTestLevel(page, level, false);
    await expect(page.getByTestId('world-map')).toHaveAttribute(
      'data-shunters',
      shunter,
    );
  });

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
  ['/asset-lab.html?setup=abteilwagen', 'C02', ['doorOpen', 'rolling'], false],
  ['/asset-lab.html?setup=express', 'C01', ['doorOpen', 'on'], true],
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
