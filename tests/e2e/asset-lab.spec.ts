import { test, expect } from '@playwright/test';

test('test track places, drags, turns, saves and removes assets without touching a game save', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/asset-lab.html');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '3');
  const savedBefore = await page.evaluate(() =>
    JSON.stringify(
      Object.entries(localStorage)
        .filter(([key]) => key !== 'ironjunction.assetLab.v1')
        .sort(),
    ),
  );
  await page.getByRole('button', { name: '＋ O-Wagen', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-selected', 'O01');
  await page.locator('#x').fill('12');
  await page.locator('#x').dispatchEvent('change');
  await page.locator('#y').fill('3');
  await page.locator('#y').dispatchEvent('change');
  await page.getByRole('button', { name: '180° drehen', exact: true }).click();
  await expect(page.locator('#angle')).toHaveValue('180');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '4');
  const box = (await page.locator('canvas').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 48, box.y + box.height / 2, {
    steps: 5,
  });
  await page.mouse.up();
  await expect(page.locator('html')).toHaveAttribute('data-selected', 'T01');
  await expect(page.locator('#x')).toHaveValue('2');
  await expect(page.locator('#y')).toHaveValue('0');
  await page.locator('#time').fill('20');
  await expect(page.locator('#phase')).toContainText('Kein erreichbarer');
  await page.locator('#x').fill('0');
  await page.locator('#x').dispatchEvent('change');
  await expect(page.locator('#phase')).toContainText('Wasser fassen');
  await page.getByRole('button', { name: 'Entfernen', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '3');
  await page
    .getByRole('button', { name: 'Aufstellung zurücksetzen', exact: true })
    .click();
  await expect(page.locator('#phase')).toContainText('Ruhelage');
  expect(
    await page.evaluate(() =>
      JSON.stringify(
        Object.entries(localStorage)
          .filter(([key]) => key !== 'ironjunction.assetLab.v1')
          .sort(),
      ),
    ),
  ).toBe(savedBefore);
  expect(errors).toEqual([]);
});

test('crane previews both swing directions and a white/red position lantern', async ({
  page,
}) => {
  await page.goto('/asset-lab.html');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('#phase')).toContainText('Laterne weiß');
  await page.locator('#time').fill('20');
  await expect(page.locator('#phase')).toContainText('Laterne rot');
  await page
    .getByRole('combobox', { name: 'Schwenkrichtung', exact: true })
    .selectOption('left');
  await expect(page.locator('#phase')).toContainText('Wasser fassen');
  await page
    .getByRole('combobox', { name: 'Schwenkrichtung', exact: true })
    .selectOption('right');
  await expect(page.locator('#phase')).toContainText('Wasser fassen');
  await page
    .getByRole('button', { name: 'Kran auf andere Gleisseite', exact: true })
    .click();
  await expect(page.locator('#y')).toHaveValue('3.8');
  await expect(page.locator('#phase')).toContainText('Wasser fassen');
  await page.getByRole('button', { name: 'Ruhelage', exact: true }).click();
  await expect(page.locator('#phase')).toContainText('Laterne weiß');
});
