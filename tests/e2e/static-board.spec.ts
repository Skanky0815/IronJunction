import { test, expect } from '@playwright/test';
import type { Download, Page } from '@playwright/test';
test('board drafts share the lab and export transparent metric WebP in both directions', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/asset-lab.html?setup=boards');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '1');
  await expect(
    page.getByRole('button', {
      name: 'Grafik als WebP speichern',
      exact: true,
    }),
  ).toBeHidden();
  const canvas = page.locator('canvas'),
    box = (await canvas.boundingBox())!;
  await canvas.click({ position: { x: box.width - 20, y: 25 } });
  await page.getByLabel('Objekt suchen', { exact: true }).click();
  await page.screenshot({
    path: info.outputPath('tafeln-abnahme.png'),
    clip: {
      x: box.x + (box.width - 736) / 2,
      y: box.y + box.height / 2 - 235,
      width: 736,
      height: 512,
    },
  });
  await page
    .getByLabel('Objekt suchen', { exact: true })
    .fill('Tafeln · Entwurf · H-Halttafel');
  await page
    .getByRole('button', { name: 'Objekt platzieren', exact: true })
    .click();
  await expect(page.locator('html')).toHaveAttribute('data-selected', 'H01');
  const download = page.waitForEvent('download');
  await page
    .getByRole('button', { name: 'Grafik als WebP speichern', exact: true })
    .click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('tafel-stop-0deg-64pxm.webp');
  await expectVisibleWebP(page, file);
  await page.getByRole('button', { name: '180° drehen', exact: true }).click();
  await expect(page.locator('#angle')).toHaveValue('180');
  const rear = page.waitForEvent('download');
  await page
    .getByRole('button', { name: 'Grafik als WebP speichern', exact: true })
    .click();
  expect((await rear).suggestedFilename()).toBe('tafel-stop-180deg-64pxm.webp');
  await page.getByRole('button', { name: 'Entfernen', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '1');
  expect(errors).toEqual([]);
});

for (const [kind, label] of [
  ['stop', 'H-Halttafel'],
  ['shuntLimit', 'Rangierhalttafel'],
  ['halt', 'Haltscheibe Sh 2'],
]) {
  test(`exports ${kind} at the actual oblique angle without lab zoom or neighboring objects`, async ({
    page,
  }, info) => {
    await page.goto('/asset-lab.html?setup=boards');
    await expect(page.locator('html')).toHaveAttribute(
      'data-lab-ready',
      'true',
    );
    await page
      .getByLabel('Objekt suchen', { exact: true })
      .fill(`Tafeln · Entwurf · ${label}`);
    await page
      .getByRole('button', { name: 'Objekt platzieren', exact: true })
      .click();
    for (const angle of [-22.5, 157.5]) {
      await page.locator('#angle').fill(String(angle));
      await page.locator('#angle').dispatchEvent('change');
      const pending = page.waitForEvent('download');
      await page
        .getByRole('button', { name: 'Grafik als WebP speichern', exact: true })
        .click();
      const file = await pending;
      expect(file.suggestedFilename()).toBe(
        `tafel-${kind}-${angle}deg-64pxm.webp`,
      );
      await expectVisibleWebP(page, file);
      await file.saveAs(
        info.outputPath(`${kind}-${angle < 0 ? 'vorne' : 'hinten'}.webp`),
      );
      if (angle < 0) {
        const detailDownload = page.waitForEvent('download');
        await page
          .getByRole('button', {
            name: 'Handbuchdetail speichern',
            exact: true,
          })
          .click();
        const detail = await detailDownload;
        await expectVisibleWebP(page, detail);
        await detail.saveAs(info.outputPath(`${kind}-detail.webp`));
      }
    }
  });
}

async function expectVisibleWebP(page: Page, file: Download) {
  const stream = await file.createReadStream(),
    bytes: number[] = [];
  for await (const chunk of stream!) bytes.push(...chunk);
  const result = await page.evaluate(async (data) => {
    const url = URL.createObjectURL(
        new Blob([new Uint8Array(data)], { type: 'image/webp' }),
      ),
      img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const context = canvas.getContext('2d')!;
    context.drawImage(img, 0, 0);
    const pixels = context.getImageData(0, 0, img.width, img.height).data;
    let visible = 0,
      transparent = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] > 127) visible++;
      if (pixels[i] === 0) transparent++;
    }
    URL.revokeObjectURL(url);
    return { width: img.width, height: img.height, visible, transparent };
  }, bytes);
  expect(result.width).toBeGreaterThan(20);
  expect(result.height).toBeGreaterThan(40);
  expect(result.visible).toBeGreaterThan(100);
  expect(result.transparent).toBeGreaterThan(100);
}

test('handbook shows front-facing markers without depending on material images', async ({
  page,
}, info) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Handbuch', exact: true }).click();
  const book = page.getByRole('dialog', { name: 'Handbuch', exact: true });
  await book.getByRole('tab', { name: 'Stellwerk', exact: true }).click();
  await book.getByText('Gleismarker', { exact: true }).click();
  for (const kind of ['stop', 'shuntLimit', 'halt'])
    await expect(book.getByTestId(`handbook-marker-${kind}`)).toBeVisible();
  await book
    .locator('.hb-figures')
    .filter({ has: page.getByTestId('handbook-marker-stop') })
    .screenshot({ path: info.outputPath('handbook-markers.png') });
  await page.route(/\/(stop|shuntLimit|halt)-detail[^/]*\.webp/, (route) =>
    route.abort(),
  );
  await page.reload();
  await page.getByRole('button', { name: 'Handbuch', exact: true }).click();
  await book.getByRole('tab', { name: 'Stellwerk', exact: true }).click();
  await book.getByText('Gleismarker', { exact: true }).click();
  for (const kind of ['stop', 'shuntLimit', 'halt', 'clearance'])
    await expect(book.getByTestId(`handbook-marker-${kind}`)).toHaveAttribute(
      'data-view',
      'front',
    );
  await expect(
    book.locator('details[open] [data-testid=handbook-switch-lantern]'),
  ).toHaveCount(0);
});
