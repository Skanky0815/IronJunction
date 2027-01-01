import { expect, test } from '@playwright/test';
import { openTestLevel } from './helpers';

test('A2 lab offers both regional wagons and their door controls', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=a2&kulisse=aus');
  const list = page.locator('#placed-assets');
  await expect(list).toContainText('M.F.F.E. · G 8 216 · A2');
  await list.selectOption({ label: 'O2 · G.O.E. · Gm 12 514 · A2 · Stückgut' });
  await page.locator('#turn').click();
  await expect(page.locator('#angle')).toHaveValue('0');
  await expect(page.locator('#preview-state')).toContainText('Tür schließen');
});

for (const id of ['e2e-a2-mecklenburg', 'e2e-a2-oldenburg-gegen'])
  test(id + ' shows a working cargo door and crew', async ({ page }) => {
    await openTestLevel(page, id, false);
    const map = page.getByTestId('world-map');
    await expect(map).toHaveAttribute(
      'data-open-cargo-doors',
      /ladepruefung-wagen:-?1/,
    );
    await expect(map).toHaveAttribute(
      'data-unload-workers',
      /ladepruefung-wagen/,
    );
  });
