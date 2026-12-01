import { expect, test } from '@playwright/test';

// Software WebGL on the GitHub runner needs extra time for full-resolution artwork and screenshots.
test.setTimeout(180000);

test('all seven initial vehicles use artwork through zoom, pan and save reload', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-vehicle-art', 'ready');
  await expect(map).toHaveAttribute('data-scenery-art-count', '3');
  await expect(map).toHaveAttribute('data-vehicle-sprite-count', '7');
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  const box = (await map.boundingBox())!;
  async function frame(x: number, y: number) {
    await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
    const scale = Number(await map.getAttribute('data-camera-scale'));
    const tx = Number(await map.getAttribute('data-camera-x'));
    const ty = Number(await map.getAttribute('data-camera-y'));
    await page.mouse.move(box.x + tx + x * scale, box.y + ty + y * scale);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
      steps: 8,
    });
    await page.mouse.up();
    for (let i = 0; i < 12; i++)
      await page
        .getByRole('button', { name: 'Vergrößern', exact: true })
        .click();
    await expect(map).toHaveAttribute('data-vehicle-sprite-count', '7');
  }
  await frame(225.7, 350);
  await page
    .getByRole('button', { name: 'Weichenübersicht', exact: true })
    .click();
  const pickScale = Number(await map.getAttribute('data-camera-scale'));
  const pickX = Number(await map.getAttribute('data-camera-x'));
  const pickY = Number(await map.getAttribute('data-camera-y'));
  await page.mouse.click(
    box.x + pickX + 228.5 * pickScale,
    box.y + pickY + 349.3 * pickScale,
  );
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3', exact: true }),
  ).toBeVisible();

  await page.screenshot({
    path: 'outputs/top-down-integration-2026-12-01/in-game-t3.png',
  });
  await frame(620, 338);
  await page.screenshot({
    path: 'outputs/top-down-integration-2026-12-01/in-game-open.png',
  });
  await frame(782, 321);
  await page.screenshot({
    path: 'outputs/top-down-integration-2026-12-01/in-game-g10.png',
  });
  await page.getByRole('button', { name: 'Spielstand speichern' }).click();
  await expect(page.getByRole('status')).toContainText('gespeichert');
  await page.reload();
  await page.getByRole('button', { name: 'Spielstand laden' }).click();
  await expect(map).toHaveAttribute('data-vehicle-sprite-count', '7');
  expect(errors).toEqual([]);
});

test('approved scenery loads at the existing operational locations', async ({
  page,
}) => {
  await page.goto('/');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-scenery-art-count', '3');
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  const box = (await map.boundingBox())!;
  for (const [name, x, y] of [
    ['interlocking', 330, 360],
    ['sawmill', 1557.5, 163.5],
    ['quarry', 1682, 523.5],
  ] as const) {
    await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
    for (let i = 0; i < 8; i++) {
      const scale = Number(await map.getAttribute('data-camera-scale'));
      const tx = Number(await map.getAttribute('data-camera-x'));
      const ty = Number(await map.getAttribute('data-camera-y'));
      const dx = box.width / 2 - tx - x * scale,
        dy = box.height / 2 - ty - y * scale;
      if (Math.hypot(dx, dy) < 1) break;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(
        box.x +
          box.width / 2 +
          Math.max(-box.width * 0.3, Math.min(box.width * 0.3, dx)),
        box.y +
          box.height / 2 +
          Math.max(-box.height * 0.3, Math.min(box.height * 0.3, dy)),
        { steps: 6 },
      );
      await page.mouse.up();
    }
    for (let i = 0; i < 9; i++)
      await page
        .getByRole('button', { name: 'Vergrößern', exact: true })
        .click();
    await expect(map).toHaveAttribute('data-scenery-art-count', '3');
    await page.screenshot({
      path: `outputs/top-down-integration-2026-12-01/in-game-${name}.png`,
    });
  }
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
  await page.route('**/*-top.png*', (route) => route.abort());
  await page.goto('/');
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
  await page.goto('/');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-vehicle-art',
    'ready',
  );
  for (const [label, file] of [
    ['Wagen 01 Om', 'open'],
    ['Wagen 04 G', 'g10'],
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
  await page.getByRole('button', { name: 'Übergabe', exact: true }).click();
  await page.getByRole('tab', { name: 'Personenverkehr', exact: true }).click();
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
      .getByRole('button', { name: 'Fahrzeuge 11', exact: true })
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
  await page.getByRole('button', { name: 'Übergabe', exact: true }).click();
  await page.getByRole('tab', { name: 'Güterübergabe', exact: true }).click();
  await page
    .getByRole('button', { name: 'Übergabezug G 8.1 anfordern', exact: true })
    .click();
  await page.getByRole('button', { name: 'Fahrzeuge 18', exact: true }).click();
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
