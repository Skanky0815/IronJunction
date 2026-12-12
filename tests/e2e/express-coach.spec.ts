import { expect, test } from '@playwright/test';
import { openTestLevel, ready, selectVehicle } from './helpers';
test('express Lab retains models and saved positions while opening either side', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=express');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '18');
  await page.locator('#placed-assets').selectOption('C01');
  await page.locator('#x').fill('0');
  await page.locator('#x').press('Tab');
  await page.locator('#y').fill('0');
  await page.locator('#y').press('Tab');
  await page.locator('#zoom').fill('24');
  const canvas = page.locator('#viewport canvas');
  const closed = await canvas.screenshot();
  for (const value of ['doorOpen', 'on']) {
    await page.locator('#preview-state').selectOption(value);
    await page.locator('#time').fill('2.5');
    expect((await canvas.screenshot()).equals(closed)).toBe(false);
    await expect(page.locator('html')).toHaveAttribute(
      'data-lab-nature-built',
      '0',
    );
  }
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await page.locator('#placed-assets').selectOption('C01');
  await expect(page.locator('#x')).toHaveValue('0');
  await expect(page.locator('#y')).toHaveValue('0');
  expect(errors).toEqual([]);
});
for (const setup of ['express', 'express-kurve'])
  test(`${setup} renders both coupled gangways from both camera sides`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`/?aufstellung=${setup}&fahrplan=aus&kulisse=aus`);
    await ready(page);
    const map = page.getByTestId('world-map');
    await expect(map).toHaveAttribute('data-express-gangway-pairs', '2');
    await expect(map).toHaveAttribute(
      'data-express-coach-review',
      setup === 'express' ? 'station-open-doors' : 'curve-train',
    );
    const before = await map.locator('canvas').screenshot();
    for (let i = 0; i < 4; i++)
      await page
        .getByRole('button', {
          name: 'Ansicht nach rechts drehen',
          exact: true,
        })
        .click();
    expect((await map.locator('canvas').screenshot()).equals(before)).toBe(
      false,
    );
    expect(errors).toEqual([]);
  });

test('catalogue uses the shared Lab side renderer for all four corridor coaches', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, 'e2e-testgleis');
  await page.getByRole('button', { name: 'Menü', exact: true }).click();
  await page
    .getByRole('button', { name: 'Fahrzeugkatalog', exact: true })
    .click();
  await page.getByRole('tab', { name: 'Wagen · Person', exact: true }).click();
  await page
    .getByRole('button', { name: /Vierachsige Durchgangswagen/ })
    .click();
  const family = page.getByRole('combobox', { name: 'Bauart', exact: true });
  for (const variant of ['ab4u', 'b4u', 'bc4u', 'c4u']) {
    await family.selectOption(variant);
    const canvas = page.locator('.catalog-detail .vehicle-side-image canvas');
    await expect(canvas).toHaveAttribute('data-portrait-ready', 'true');
    await expect(canvas).toHaveAttribute('width', '1152');
    await expect(canvas).toHaveAttribute('height', '280');
  }
  expect(errors).toEqual([]);
});

test('regular corridor coaches stay selectable through camera rotation', async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, 'e2e-wagen-d-zug');
  await selectVehicle(page, 'C4ü 90108');
  await expect(
    page.getByRole('button', { name: /05 C4ü 90108/ }),
  ).toBeVisible();
  await page.getByRole('button', { name: /05 C4ü 90108/ }).click();
  for (let i = 0; i < 7; i++)
    await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  const before = await page
    .getByTestId('world-map')
    .locator('canvas')
    .screenshot();
  for (let i = 0; i < 8; i++)
    await page
      .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
      .click();
  await expect(
    page.getByRole('heading', { name: 'C4ü', exact: true }),
  ).toBeVisible();
  const after = await page
    .getByTestId('world-map')
    .locator('canvas')
    .screenshot({ path: testInfo.outputPath('runtime-map.png') });
  expect(after.equals(before)).toBe(false);
  expect(errors).toEqual([]);
});
