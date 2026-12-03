import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { loadScenario, selectVehicle, T3 } from './helpers';

async function couplers(page: Page) {
  const raw = await page.getByTestId('world-map').getAttribute('data-couplers');
  return Object.fromEntries(
    (raw ?? '')
      .split(' ')
      .filter(Boolean)
      .map((entry) => {
        const [key, at] = entry.split('@');
        const [x, y] = at.split(',').map(Number);
        return [key.replace(/:c\d+/g, ''), { x, y }];
      }),
  );
}

async function clickCoupler(page: Page, key: string) {
  const map = page.getByTestId('world-map');
  const box = (await map.boundingBox())!;
  const scale = Number(await map.getAttribute('data-camera-scale')),
    tx = Number(await map.getAttribute('data-camera-x')),
    ty = Number(await map.getAttribute('data-camera-y'));
  const p = (await couplers(page))[key];
  await page.mouse.move(box.x + tx + p.x * scale, box.y + ty + p.y * scale);
  await expect(map).toHaveAttribute(
    'data-hovered-coupler',
    new RegExp(`^${key.split(':')[0]}`),
  );
  await page.mouse.click(box.x + tx + p.x * scale, box.y + ty + p.y * scale);
}

test('clicking the couplers of the selected locomotive couples and splits right there', async ({
  page,
}) => {
  await loadScenario(page, 't3BeforeWagonsOnGl2');
  await selectVehicle(page, T3);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-couplers', '');
  for (let i = 0; i < 4; i++)
    await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  await page.getByTestId('follow-toggle').click();
  await expect.poll(() => couplers(page)).toHaveProperty('couple');
  await clickCoupler(page, 'couple');
  await expect(page.locator('.consist-heading')).toContainText('4 Fzg.');
  await expect.poll(() => couplers(page)).toHaveProperty('split:2');
  await clickCoupler(page, 'split:2');
  await expect(page.locator('.consist-heading')).toContainText('2 Fzg.');
  await expect.poll(() => couplers(page)).toHaveProperty('couple');
});
