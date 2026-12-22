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
