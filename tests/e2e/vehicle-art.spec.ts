import { expect, test } from '@playwright/test';
import { loadSaved, saveCurrent } from './helpers';

test.setTimeout(180000);

test('vehicle artwork is clickable and survives a save reload', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/?fahrplan=aus');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-vehicle-art', 'ready');
  await expect(map).toHaveAttribute('data-vehicle-sprite-count', '7');
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  const box = (await map.boundingBox())!;
  const camera = async () =>
    ['data-camera-scale', 'data-camera-x', 'data-camera-y'].map(async (a) =>
      Number(await map.getAttribute(a)),
    );
  await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
  for (let i = 0; i < 3; i++)
    await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  let [scale, tx, ty] = await Promise.all(await camera());
  await page.mouse.move(box.x + tx + 225.7 * scale, box.y + ty + 350 * scale);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
    steps: 8,
  });
  await page.mouse.up();
  for (let i = 0; i < 9; i++)
    await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  [scale, tx, ty] = await Promise.all(await camera());
  await page.mouse.click(
    box.x + tx + 228.5 * scale,
    box.y + ty + 349.3 * scale,
  );
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3', exact: true }),
  ).toBeVisible();
  await saveCurrent(page);
  await page.reload();
  await loadSaved(page);
  await expect(map).toHaveAttribute('data-vehicle-sprite-count', '7');
  expect(errors).toEqual([]);
});

test('scenery artwork loads and the interlocking building opens its box', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-scenery-art-count', '3');
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
  const location = (await map.boundingBox())!;
  const scale = Number(await map.getAttribute('data-camera-scale'));
  const tx = Number(await map.getAttribute('data-camera-x'));
  const ty = Number(await map.getAttribute('data-camera-y'));
  await page.mouse.click(
    location.x + tx + 330 * scale,
    location.y + ty + 360 * scale,
  );
  await expect(page.locator('.interlocking-panel')).toContainText(
    'Falkenried West',
  );
});

test('missing artwork keeps the procedural game usable', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/*-top*.webp*', (route) => route.abort());
  await page.goto('/?fahrplan=aus');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-vehicle-art', 'fallback');
  await expect(map).toHaveAttribute('data-vehicle-sprite-count', '0');
  await expect(page.locator('canvas')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen' }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test('selection shows the correct side portrait for goods stock and all three passenger classes', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-vehicle-art',
    'ready',
  );
  for (const [label, file] of [
    ['Om 41201', 'open'],
    ['G 41204', 'g10'],
  ]) {
    await page
      .getByRole('button', { name: 'Fahrzeuge 7', exact: true })
      .click();
    await page.getByRole('button', { name: new RegExp(label) }).click();
    await expect(page.locator('.vehicle-side-image')).toHaveAttribute(
      'src',
      new RegExp(`${file}-side`),
    );
    await expect
      .poll(() =>
        page
          .locator('.vehicle-side-image')
          .evaluate((img: HTMLImageElement) => img.naturalWidth),
      )
      .toBeGreaterThan(0);
    await page.screenshot({
      path: `outputs/top-down-integration-2026-12-01/selected-${file}.png`,
    });
  }
  await page.getByRole('button', { name: 'Fahrplan', exact: true }).click();
  await page.getByRole('tab', { name: 'Personen', exact: true }).click();
  await page
    .getByRole('button', { name: 'Personenzug T 11 einsetzen', exact: true })
    .click();
  for (const [label, file] of [
    ['Tenderlok T 11', 't11'],
    ['Preußischer Abteilwagen · II\\. Klasse$', 'b3'],
    ['Preußischer Abteilwagen · III\\. Klasse$', 'c3'],
    ['Preußischer Abteilwagen · IV\\. Klasse$', 'd3'],
  ]) {
    await page
      .getByRole('button', { name: 'Fahrzeuge 12', exact: true })
      .click();
    const name = label.startsWith('Wagen')
      ? label.replace('Wagen ', '')
      : label;
    await page.getByRole('button', { name: new RegExp(name) }).click();
    await expect(page.locator('.vehicle-side-image')).toHaveAttribute(
      'src',
      new RegExp(`${file}-side`),
    );
    await expect
      .poll(() =>
        page
          .locator('.vehicle-side-image')
          .evaluate((img: HTMLImageElement) => img.naturalWidth),
      )
      .toBeGreaterThan(0);
    await page.screenshot({
      path: `outputs/top-down-integration-2026-12-01/selected-${file}.png`,
    });
  }
  await page.getByRole('button', { name: 'Fahrplan', exact: true }).click();
  await page.getByRole('tab', { name: 'Übergabe', exact: true }).click();
  await page
    .getByRole('button', { name: 'Übergabezug G 8.1 anfordern', exact: true })
    .click();
  await page.getByRole('button', { name: 'Fahrzeuge 19', exact: true }).click();
  await page
    .getByRole('button', { name: /Schlepptenderlok G 8.1 K.P.E.V./ })
    .click();
  await expect(page.locator('.vehicle-side-image')).toHaveAttribute(
    'src',
    /g8-side/,
  );
  await expect
    .poll(() =>
      page
        .locator('.vehicle-side-image')
        .evaluate((img: HTMLImageElement) => img.naturalWidth),
    )
    .toBeGreaterThan(0);
  await page.screenshot({
    path: 'outputs/top-down-integration-2026-12-01/selected-g8.png',
  });
});
