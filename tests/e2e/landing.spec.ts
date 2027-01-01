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
  const sections = await page
    .locator('main > section[id], #fuehrerstand')
    .evaluateAll((items) => items.map((item) => item.id));
  const links = [];
  for (const nav of ['Seitennavigation', 'Stationen des Betriebstags']) {
    const targets = await page
      .getByRole('navigation', { name: nav })
      .locator('a[href^="#"]')
      .evaluateAll((items) =>
        items.map((link) => link.getAttribute('href')!.slice(1)),
      );
    expect(targets).toEqual(sections.filter((id) => targets.includes(id)));
    links.push(...targets);
  }
  expect(links.sort()).toEqual(sections.sort());
  await page.getByRole('link', { name: 'Region', exact: true }).click();
  const map = page.getByRole('group', { name: 'Streckenkarte Falkenried' });
  await expect(map).toBeInViewport();
  await expect(
    map.getByRole('button', { name: /· Spielbarer Bahnhof$/ }),
  ).toHaveCount(3);
  expect(workers).toEqual([]);
  await page.getByRole('link', { name: 'Betriebstag', exact: true }).click();
  await expect(page.locator('#shift-title')).toBeInViewport();
  await page.getByRole('link', { name: 'Bergung', exact: true }).click();
  await expect(page.locator('#rescue-title')).toBeInViewport();
  expect(workers).toEqual([]);
  await page.getByRole('link', { name: 'Spielen', exact: true }).click();
  await expect(page).toHaveURL(/\/spiel.html$/);
  await ready(page);
  await expect(page.getByTestId('world-map').locator('canvas')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen' }),
  ).toBeVisible();
});

test('Startseite leitet alte Direktlinks mit allen Angaben zum Spiel weiter', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus&kulisse=aus#karte');
  await expect(page).toHaveURL(
    /\/spiel\.html\?fahrplan=aus&kulisse=aus#karte$/,
  );
});

for (const width of [390, 1440]) {
  test(`Landingpage passt mit Entwicklungskennzeichnung und fünf unterschiedlichen Szenen bei ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    const notice = page.getByLabel('Entwicklungsstand');
    await expect(notice).toBeInViewport();
    const bounds = await notice.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    const shift = page.locator('#betriebstag, #lokdienst, #bergung, #abend');
    const photos = shift.locator('img[loading="lazy"]');
    await expect(photos).toHaveCount(7);
    for (const photo of await photos.all()) {
      await photo.scrollIntoViewIfNeeded();
      await expect
        .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
    }
    const images = page.locator('.landing-scenes img');
    await page.locator('#einblicke').scrollIntoViewIfNeeded();
    await expect(images).toHaveCount(5);
    const sources = await images.evaluateAll((items) =>
      items.map((item) => (item as HTMLImageElement).src),
    );
    expect(new Set(sources).size).toBe(5);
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

for (const width of [320, 390, 1440]) {
  test(`Rundgang und Blockapparat passen bei ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const welcome = page.locator('.landing-hero .shift-guide');
    await expect(welcome).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.landing-hero-actions')).toBeInViewport({
      ratio: 1,
    });
    const bank = page.getByRole('group', { name: 'Hebelbank' });
    const fields = bank.locator('.form-a-cell');
    await expect(fields).toHaveCount(5);
    const crank = bank.locator('.block-crank-mount');
    const last = await fields.last().boundingBox();
    const handle = await crank.boundingBox();
    const levers = await bank.locator('.landing-levers').boundingBox();
    expect(handle!.x).toBeGreaterThanOrEqual(last!.x + last!.width);
    expect(handle!.x + handle!.width).toBeLessThanOrEqual(width);
    if (width > 850) expect(handle!.x + handle!.width).toBeLessThan(levers!.x);
  });
}
