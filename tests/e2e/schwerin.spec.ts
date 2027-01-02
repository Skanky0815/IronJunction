import { test, expect } from '@playwright/test';
test('Schweriner Reisezug bietet Abteiltüren und Gepäckprobe', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=schwerin&kulisse=aus#viewport');
  const list = page.locator('#placed-assets');
  await expect(list).toContainText('508B');
  const state = page.locator('#preview-state');
  await expect(list).toContainText('486B');
  await state.selectOption('doorOpen');
  await expect(state.locator('option:checked')).toHaveText(
    'Türen öffnen · sichtbare Seite',
  );
  const index = await list
    .locator('option')
    .evaluateAll((options) =>
      options.findIndex((o) => o.textContent?.startsWith('P860B')),
    );
  expect(index).toBeGreaterThanOrEqual(0);
  await list.selectOption({ index });
  await state.selectOption('empty');
  await expect(state).toHaveValue('empty');
  await state.selectOption('doorOpen');
  await expect(state).toHaveValue('doorOpen');
});
