import { test, expect } from '@playwright/test';

test('P8 lab connects labels, forward/reverse motion and hatch previews', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/asset-lab.html?setup=p8&ansicht=detail&kulisse=aus');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '5');
  await page
    .getByLabel('Platziertes Objekt auswählen', { exact: true })
    .selectOption('A02');
  await expect(
    page.getByLabel('Gestänge beschriften (Seitenansicht)', { exact: true }),
  ).toBeChecked();
  const canvas = page.locator('#viewport canvas');
  const rest = await canvas.screenshot();
  for (const value of [
    'rolling',
    'reverseRolling',
    'half',
    'doorOpen',
    'routeA',
    'routeB',
  ]) {
    await page.locator('#preview-state').selectOption(value);
    await page.locator('#time').fill('2.5');
    await expect(page.locator('#elapsed')).toContainText('2,5');
    expect(await canvas.screenshot()).not.toEqual(rest);
    await expect(page.locator('html')).toHaveAttribute(
      'data-lab-nature-built',
      '0',
    );
  }
  await page
    .getByRole('button', { name: 'Grundstellung', exact: true })
    .click();
  await expect(page.locator('#preview-state')).toHaveValue('halt');
  await page
    .getByLabel('Platziertes Objekt auswählen', { exact: true })
    .selectOption('B01');
  await page.locator('#preview-state').selectOption('rolling');
  await page.locator('#time').fill('1');
  await expect(page.locator('html')).toHaveAttribute('data-selected', 'B01');
  expect(errors).toEqual([]);
});

for (const setup of ['p8', 'p8-kurve']) {
  test(`P8 game preview ${setup} loads and reloads without a renderer error`, async ({
    page,
  }) => {
    test.setTimeout(120000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`/?aufstellung=${setup}&fahrplan=aus&kulisse=aus`);
    const map = page.getByTestId('world-map');
    for (let attempt = 0; attempt < 2; attempt++) {
      await expect(map.locator('canvas')).toHaveCount(1, { timeout: 60000 });
      await expect(page.getByTestId('map-loading')).toHaveCount(0);
      await expect(map).toHaveAttribute(
        'data-crewed-locomotives',
        /(^|,)p8-01(,|$)/,
      );
      await expect(map.locator('.render-error')).toHaveCount(0);
      if (attempt === 0) await page.reload();
    }
    expect(errors).toEqual([]);
  });
}
