import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  openTestLevel,
  selectVehicle,
  T3,
  mapXY,
  runShunter,
  shunterDone,
} from './helpers';
import { level } from '../../src/test-levels/levels/e2e-testgleis-kuppeln';

function couplerName(key: string) {
  const [kind, ...rest] = key.split(':');
  return kind === 'split' ? `split:${rest.at(-1)}` : kind;
}

async function couplers(page: Page) {
  const raw = await page.getByTestId('world-map').getAttribute('data-couplers');
  return Object.fromEntries(
    (raw ?? '')
      .split(' ')
      .filter(Boolean)
      .map((entry) => {
        const [key, at] = entry.split('@');
        const [x, y] = at.split(',').map(Number);
        return [couplerName(key), { x, y }];
      }),
  );
}

const BADGES: Record<string, [string, string]> = {
  couple: ['couple', 'Wagen ankuppeln'],
  split: ['detach', 'Hier trennen'],
};

async function clickCoupler(page: Page, key: string) {
  const map = page.getByTestId('world-map');
  const kind = key.split(':')[0];
  const p = (await couplers(page))[key];
  await page.mouse.move(...(await mapXY(page, p.x, p.y)));
  await expect(map).toHaveAttribute(
    'data-hovered-coupler',
    new RegExp(`^${kind}`),
  );
  const [action, text] = BADGES[kind];
  await expect(map).toHaveAttribute('data-pointer-action', action);
  await expect(page.getByTestId('pointer-action')).toHaveText(text);
  await page.mouse.click(...(await mapXY(page, p.x, p.y)));
}

test('a joint on the map redirects the returning shunter before he boards', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-rangierer-rueckweg');
  const map = page.getByTestId('world-map');
  await selectVehicle(page, T3, { follow: false });
  await expect(map).toHaveAttribute('data-shunters', /:walk/);
  await expect.poll(() => couplers(page)).toHaveProperty('split:7');
  await clickCoupler(page, 'split:7');
  await runShunter(page);
  await expect
    .poll(() => couplers(page), { timeout: 20000 })
    .toHaveProperty('couple');
  const joints = Object.keys(await couplers(page)).filter((key) =>
    key.startsWith('split:'),
  );
  expect(joints).toHaveLength(6);
});

test('clicking the couplers of the selected locomotive couples and splits right there', async ({
  page,
}) => {
  await openTestLevel(page, level.id);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-couplers', '');
  await selectVehicle(page, T3);
  for (let i = 0; i < 4; i++)
    await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  await page.getByTestId('follow-toggle').click();
  await expect.poll(() => couplers(page)).toHaveProperty('couple');
  await runShunter(page);
  await clickCoupler(page, 'couple');
  await expect(page.locator('.consist-heading')).toContainText('4 Fzg.', {
    timeout: 60000,
  });
  await shunterDone(page);
  await expect.poll(() => couplers(page)).toHaveProperty('split:2');
  await clickCoupler(page, 'split:2');
  await expect(page.locator('.consist-heading')).toContainText('2 Fzg.', {
    timeout: 60000,
  });
  await shunterDone(page);
  await expect.poll(() => couplers(page)).toHaveProperty('couple');
});
