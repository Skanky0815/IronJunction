import { expect, test } from '@playwright/test';

test('handbook switches a single open section and shows front-facing equipment', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await page.getByRole('button', { name: 'Handbuch', exact: true }).click();
  const book = page.getByRole('dialog', { name: 'Handbuch', exact: true });
  await book.getByRole('tab', { name: 'Stellwerk', exact: true }).click();
  await book.getByText('Signalbilder', { exact: true }).click();
  await expect(book.locator('details[open]')).toHaveCount(1);
  await expect(book.locator('details[open] [data-view=front]')).toHaveCount(9);
  await expect(book.locator('.hb-figure-large')).toHaveCount(7);
  await book.getByText('Gleismarker', { exact: true }).click();
  await expect(book.locator('details[open]')).toHaveCount(1);
  await expect(book.getByTestId('main-signal-art').first()).not.toBeVisible();
  await expect(book.getByTestId('handbook-marker-clearance')).toBeVisible();
  await expect(
    book.locator('details[open] [data-testid=handbook-switch-lantern]'),
  ).toHaveCount(0);
  await expect(
    book.locator('details[open] [data-testid=handbook-hand-switch]'),
  ).toHaveCount(0);
  await book.getByText('Weichen und Hebel', { exact: true }).click();
  await expect(book.locator('details[open]')).toHaveCount(1);
  await expect(book.getByTestId('handbook-hand-switch')).toHaveCount(2);
  await expect(book.locator('details[open]')).toContainText(
    'Klicke direkt auf den Handhebel',
  );
  for (const position of ['straight', 'left', 'right', 'rear'])
    await expect(
      book.locator(
        `[data-testid=handbook-switch-lantern][data-position=${position}]`,
      ),
    ).toBeVisible();
});

test('handbook keeps equipment inside a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 780, height: 900 });
  await page.goto('/?fahrplan=aus');
  await page.getByRole('button', { name: 'Handbuch', exact: true }).click();
  const book = page.getByRole('dialog', { name: 'Handbuch', exact: true });
  const box = (await book.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(780);
  await book.getByRole('tab', { name: 'Stellwerk', exact: true }).click();
  await book.getByText('Signalbilder', { exact: true }).click();
  const images = await book.locator('.hb-figure-large svg').all();
  for (const image of images) {
    const bounds = (await image.boundingBox())!;
    expect(bounds.height).toBeGreaterThan(150);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(box.x + box.width);
  }
});
