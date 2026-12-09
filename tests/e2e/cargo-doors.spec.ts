import { expect, test } from '@playwright/test';
import { openTestLevel } from './helpers';

for (const setup of ['g10', 'omk'])
  test(`${setup}: shared lab animates each loading side independently`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`/asset-lab.html?setup=${setup}#viewport`);
    await expect(page.locator('html')).toHaveAttribute(
      'data-lab-ready',
      'true',
    );
    await page
      .locator('#placed-assets')
      .selectOption(setup === 'g10' ? 'G01' : 'A01');
    const canvas = page.locator('#viewport canvas');
    await page.locator('#preview-state').selectOption('doorLeft');
    await page.locator('#time').fill('3');
    const left = await canvas.screenshot();
    await page.locator('#preview-state').selectOption('doorRight');
    await page.locator('#time').fill('3');
    expect((await canvas.screenshot()).equals(left)).toBe(false);
    expect(errors).toEqual([]);
  });

test('loading comparison uses the game models through camera rotation', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openTestLevel(page, 'e2e-ladetueren');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-vehicle-model-count', '8');
  const before = await map.locator('canvas').screenshot();
  for (let i = 0; i < 8; i++)
    await page
      .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
      .click();
  expect((await map.locator('canvas').screenshot()).equals(before)).toBe(false);
  expect(errors).toEqual([]);
});
