import { expect, test } from '@playwright/test';
import { ready } from './helpers';
test('express Lab retains models and saved positions while opening either side', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=express');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '14');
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
  test(`${setup} renders all three coupled gangways from both camera sides`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`/?aufstellung=${setup}&fahrplan=aus&kulisse=aus`);
    await ready(page);
    const map = page.getByTestId('world-map');
    await expect(map).toHaveAttribute('data-express-gangway-pairs', '3');
    await expect(map).toHaveAttribute(
      'data-express-coach-review',
      setup === 'express' ? 'station-open-doors' : 'curve-train',
    );
    const before = await map.locator('canvas').screenshot();
    for (let i = 0; i < 8; i++)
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
