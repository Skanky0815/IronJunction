import { expect, test } from '@playwright/test';

test('switch lantern catalogue supports both hands and the quarter-turn preview', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=switch-lanterns');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await expect(html).toHaveAttribute(
    'data-switch-lantern-objects',
    /switch-lantern:left:straight/,
  );
  await expect(html).toHaveAttribute(
    'data-switch-lantern-objects',
    /switch-lantern:right:branch/,
  );
  await page.locator('#placed-assets').selectOption('L01');
  await page.locator('#preview-state').selectOption('branch');
  await page.locator('#play').click();
  await expect(
    page.getByRole('button', { name: 'Abspielen', exact: true }),
  ).toBeVisible();
  expect(
    Number(await page.locator('#time').inputValue()),
  ).toBeGreaterThanOrEqual(1.28);
  await page
    .getByRole('button', { name: 'Grundstellung', exact: true })
    .click();
  await expect(page.locator('#preview-state')).toHaveValue('straight');
});
