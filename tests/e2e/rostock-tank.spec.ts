import { test, expect } from '@playwright/test';
test('Rostocker Petroleumwagen zeigt beide Bremsvarianten und die Pumpenprobe', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=mffep&kulisse=aus#viewport');
  const list = page.locator('#placed-assets');
  await expect(list).toContainText('Rostock 502 056 P');
  await list.selectOption({ label: 'B1 · Rostock 502 057 P · mit Haus' });
  const state = page.locator('#preview-state');
  await state.selectOption({ label: 'Schlauch rechts' });
  await expect(state).toHaveValue('doorRight');
  await page.locator('#turn').click();
  await expect(page.locator('#angle')).toHaveValue('195');
});
