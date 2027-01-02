import { expect, test } from '@playwright/test';

test('Bavarian arms leave the wagon paint visible outside the shield', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=wagenzeichen#zeichen');
  const bayern = page.locator('canvas[aria-label="Eigentumszeichen Bayern"]');
  const transparent = await bayern.evaluate((canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d')!;
    const alpha = (x: number, y: number) =>
      ctx.getImageData(x * canvas.width, y * canvas.height, 1, 1).data[3];
    return [alpha(0.06, 0.5), alpha(0.94, 0.5), alpha(0.5, 0.55)];
  });
  expect(transparent).toEqual([0, 0, 255]);
  const wagons = page.locator('#wagenpark article');
  const last = wagons.last();
  await expect(last).toBeAttached();
  await expect(last.locator('.vehicle-preview')).toHaveCount(0);
  await last.scrollIntoViewIfNeeded();
  await expect(last.locator('.vehicle-preview')).toBeVisible();
  expect(await wagons.locator('.vehicle-preview').count()).toBeLessThan(
    await wagons.count(),
  );
});
