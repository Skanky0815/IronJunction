import { expect, test } from '@playwright/test';
import { openTestLevel } from './helpers';

test('coach family choice displays a shared portrait inside the catalogue layout', async ({
  page,
}) => {
  await page.setViewportSize({ width: 737, height: 854 });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openTestLevel(page, 'e2e-testgleis');
  await page.getByRole('button', { name: 'Menü', exact: true }).click();
  await page
    .getByRole('button', { name: 'Fahrzeugkatalog', exact: true })
    .click();
  const dialog = page.getByRole('dialog', { name: 'Fahrzeugkatalog' });
  const bounds = await dialog.boundingBox();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(737);
  await dialog.getByRole('tab', { name: 'Reisezugwagen' }).click();
  await dialog.getByRole('button', { name: /^CC / }).click();
  const widths: number[] = [];
  for (const title of ['CC', 'ABC4', 'AB4', 'AB3', 'C3']) {
    await dialog.getByRole('searchbox', { name: 'Bauart suchen' }).fill(title);
    const detail = dialog.getByRole('article', { name: title, exact: true });
    const canvas = detail.locator('canvas');
    await expect(canvas).toBeVisible();
    await expect
      .poll(() => canvas.evaluate((el: HTMLCanvasElement) => el.width))
      .toBeGreaterThan(640);
    widths.push(await canvas.evaluate((el: HTMLCanvasElement) => el.width));
    const image = await canvas.boundingBox(),
      panel = await detail.boundingBox();
    expect(image!.width).toBeGreaterThan(100);
    expect(image!.x).toBeGreaterThanOrEqual(panel!.x - 1);
    expect(image!.x + image!.width).toBeLessThanOrEqual(
      panel!.x + panel!.width + 1,
    );
  }
  expect(new Set(widths).size).toBe(1);
  expect(errors).toEqual([]);
});
