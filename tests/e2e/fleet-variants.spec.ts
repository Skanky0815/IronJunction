import { expect, test } from '@playwright/test';

for (const width of [390, 1440]) {
  test(`Fahrzeugvarianten wechseln das tatsächliche Modell ohne Überlauf bei ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Güterwagen', exact: true }).click();
    for (const title of ['G', 'Gml', 'Sml (Ru)', 'Sml']) {
      const card = page
        .locator('.landing-fleet-card')
        .filter({
          has: page.getByRole('heading', { name: title, exact: true }),
        })
        .filter({ has: page.getByRole('radiogroup') });
      await card.scrollIntoViewIfNeeded();
      const image = card.locator('.vehicle-side-image');
      await expect(image.locator('canvas')).toBeVisible();
      const before = await image.screenshot();
      await card
        .getByRole('radio', { name: /^(?:A2|A9|A4|II d 5) · mit Bremserhaus$/ })
        .click();
      await expect
        .poll(async () => (await image.screenshot()).equals(before))
        .toBe(false);
      for (const button of await card.getByRole('radio').all()) {
        const bounds = (await button.boundingBox())!;
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
      }
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}

test('Variantenwechsel lässt die Bilder der übrigen Reisezugwagen stehen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Reisezugwagen', exact: true })
    .click();
  const cards = page.locator('.landing-fleet-card');
  for (const card of await cards.all()) await card.scrollIntoViewIfNeeded();
  const drawn = page.locator(
    '.landing-fleet-card canvas[data-portrait-ready="true"]',
  );
  const express = page
    .getByRole('region', { name: 'Durchgangs- und Schnellzugwagen' })
    .locator('.landing-fleet-card');
  const count = await express.count();
  await expect.poll(() => drawn.count()).toBeGreaterThanOrEqual(count);
  const ab4 = express.filter({
    has: page.getByRole('heading', { name: 'AB4ü', exact: true }),
  });
  const radios = ab4.getByRole('radio');
  for (let i = 1; i <= 9; i++) await radios.nth(i % 3).click();
  await expect(ab4.locator('canvas')).toHaveAttribute(
    'data-portrait-ready',
    'true',
  );
  const blank = await express.locator('canvas').evaluateAll(
    (all) =>
      all.filter((source) => {
        const copy = document.createElement('canvas');
        copy.width = 60;
        copy.height = 20;
        const ctx = copy.getContext('2d')!;
        ctx.drawImage(source as HTMLCanvasElement, 0, 0, 60, 20);
        const { data } = ctx.getImageData(0, 0, 60, 20);
        return !data.some((v, i) => i % 4 === 3 && v > 20);
      }).length,
  );
  expect(blank).toBe(0);
});
