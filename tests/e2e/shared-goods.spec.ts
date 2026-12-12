import { expect, test } from '@playwright/test';
import { openTestLevel } from './helpers';

test('shows loaded wagons alongside the mill and its stock', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-waren-holz');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-vehicle-model-count', '4');
  await expect(map).toHaveAttribute('data-sawmill-stock', '4/4');
  await expect(map).toHaveAttribute('data-sawmill-supplies-stock', '4');
});

for (const [setup, id, label] of [
  ['waren', 'P', 'Polter'],
  ['waren-schuettgut', 'H', 'Halde'],
  ['waren-rampe', 'L', 'Freirampe'],
]) {
  test(`rotates the stock in the shared ${setup} comparison`, async ({
    page,
  }) => {
    await page.goto(`/asset-lab.html?setup=${setup}#viewport`);
    await expect(page.locator('html')).toHaveAttribute(
      'data-lab-ready',
      'true',
    );
    const selection = page.locator('#placed-assets');
    await selection.selectOption(id);
    await expect(selection.locator('option:checked')).toContainText(label);
    const canvas = page.locator('#viewport canvas');
    const before = await canvas.screenshot();
    await page.locator('#angle').fill('35');
    await page.locator('#angle').press('Tab');
    await expect
      .poll(async () => (await canvas.screenshot()).equals(before))
      .toBe(false);
  });
}
