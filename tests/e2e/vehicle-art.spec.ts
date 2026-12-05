import { expect, test } from '@playwright/test';
import { loadSaved, mapXY, saveCurrent } from './helpers';

test.setTimeout(180000);

test('vehicle artwork is clickable and survives a save reload', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/?fahrplan=aus&kulisse=aus');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-vehicle-art', 'ready');
  await expect(map).toHaveAttribute('data-vehicle-sprite-count', '7');
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  const box = (await map.boundingBox())!;
  await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
  for (let i = 0; i < 3; i++)
    await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  await page.mouse.move(...(await mapXY(page, 225.7, 350)));
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
    steps: 8,
  });
  await page.mouse.up();
  for (let i = 0; i < 9; i++)
    await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  await page.keyboard.press('n');
  await expect(page.locator('.inspector')).toBeVisible();
  await page.mouse.click(...(await mapXY(page, 228.5, 349.3)));
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3', exact: true }),
  ).toBeVisible();
  await saveCurrent(page);
  await page.reload();
  await loadSaved(page);
  await expect(map).toHaveAttribute('data-vehicle-sprite-count', '7');
  expect(errors).toEqual([]);
});

test('scenery artwork loads and the interlocking building opens its box', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus&kulisse=aus');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-scenery-art-count', '3');
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
  await page.mouse.click(...(await mapXY(page, 388, 356)));
  await expect(page.locator('.interlocking-panel')).toContainText(
    'Falkenried West',
  );
});

test('missing artwork keeps the procedural game usable', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/*-top*.webp*', (route) => route.abort());
  await page.goto('/?fahrplan=aus&kulisse=aus');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-vehicle-art', 'fallback');
  await expect(map).toHaveAttribute('data-vehicle-sprite-count', '7');
  await expect(map).toHaveAttribute('data-spatial-g10-count', '3');
  await expect(page.getByTestId('world-map').locator('canvas')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen' }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
