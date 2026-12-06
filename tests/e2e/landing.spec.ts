import { expect, test } from '@playwright/test';
import { ready } from './helpers';

test('Landingpage bleibt ohne Simulation und führt zum eigenständigen Spiel', async ({
  page,
}) => {
  const workers: string[] = [];
  page.on('worker', (worker) => workers.push(worker.url()));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Eisenbahnbetrieb',
  );
  await expect(page.getByLabel('Entwicklungsstand')).toBeInViewport();
  await expect(page.getByTestId('world-map')).toHaveCount(0);
  expect(workers).toEqual([]);
  await page.getByRole('link', { name: 'Spielen', exact: true }).click();
  await expect(page).toHaveURL(/\/spiel.html$/);
  await ready(page);
  await expect(page.getByTestId('world-map').locator('canvas')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen' }),
  ).toBeVisible();
});

for (const width of [390, 1440]) {
  test(`Landingpage passt mit Entwicklungskennzeichnung und vier unterschiedlichen Szenen bei ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    const notice = page.getByLabel('Entwicklungsstand');
    await expect(notice).toBeInViewport();
    const bounds = await notice.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    const images = page.locator('.landing-scenes img');
    await page.locator('#einblicke').scrollIntoViewIfNeeded();
    await expect(images).toHaveCount(4);
    const sources = await images.evaluateAll((items) =>
      items.map((item) => (item as HTMLImageElement).src),
    );
    expect(new Set(sources).size).toBe(4);
    for (const image of await images.all()) {
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBe(1200);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}
