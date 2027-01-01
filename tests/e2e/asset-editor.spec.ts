import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

test('edits the released PwPost underplate in the asset editor without saving', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/asset-editor.html');
  await expect(page.locator('.editor-viewport canvas')).toBeVisible();
  await expect(page.locator('.service-dot')).toHaveAttribute(
    'data-ready',
    'true',
  );
  await page.getByRole('button', { name: /cab-underplate/ }).click();
  const length = page.getByRole('spinbutton', { name: /Länge/ });
  await expect(length).toHaveValue('890');
  await length.fill('910');
  await length.press('Enter');
  await expect(page.getByText('1 Änderung', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('spinbutton', { name: /Position X/ }),
  ).toHaveValue('-5350');
  for (const view of ['Rechts', 'Oben', 'Unten', 'Links'])
    await page.getByRole('button', { name: view, exact: true }).click();
  await page.getByRole('button', { name: /Teil zurücksetzen/ }).click();
  await expect(page.getByText('0 Änderungen', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

async function handle(page: Page, key: string) {
  const viewport = page.locator('.editor-viewport');
  await expect(viewport).toHaveAttribute('data-handles', new RegExp(key));
  const box = (await viewport.boundingBox())!;
  const handles = JSON.parse((await viewport.getAttribute('data-handles'))!);
  const [x, y] = handles[key] as [number, number];
  return { x: box.x + x, y: box.y + y };
}

test('drags the underplate edge with a fixed opposite edge as one undo step', async ({
  page,
}) => {
  await page.goto('/asset-editor.html?asset=pwpost&teil=pwpost:cab-underplate');
  await expect(page.locator('.editor-viewport canvas')).toBeVisible();
  const from = await handle(page, 'x:1');
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 15, from.y, { steps: 5 });
  await page.mouse.move(from.x + 30, from.y, { steps: 5 });
  await page.mouse.up();
  const length = page.getByRole('spinbutton', { name: /Länge/ });
  await expect(length).not.toHaveValue('890');
  expect(Number(await length.inputValue()) % 5).toBe(0);
  expect(Number(await length.inputValue())).toBeGreaterThan(890);
  await expect(
    page.getByRole('spinbutton', { name: /Position X/ }),
  ).toHaveValue('-5350');
  await expect(page.getByText('1 Änderung', { exact: true })).toBeVisible();
  await page.keyboard.press('Control+z');
  await expect(length).toHaveValue('890');
  await expect(page.getByText('0 Änderungen', { exact: true })).toBeVisible();
});

test('edits a part of another wagon as a family override', async ({ page }) => {
  await page.goto('/asset-editor.html?asset=wagen:g&teil=g10:frame');
  await expect(page.locator('.editor-viewport canvas')).toBeVisible();
  await expect(page.getByText('Bearbeitbar', { exact: true })).toBeVisible();
  const height = page.getByRole('spinbutton', { name: /Höhe/ });
  const before = Number(await height.inputValue());
  await height.fill(String(before + 20));
  await height.press('Enter');
  await expect(page.getByText('1 Änderung', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Teil zurücksetzen/ }).click();
  await expect(page.getByText('0 Änderungen', { exact: true })).toBeVisible();
});

test('edits a part of a locomotive', async ({ page }) => {
  await page.goto('/asset-editor.html?asset=lok:vic&teil=vic:tank:1');
  await expect(page.getByText('Bearbeitbar', { exact: true })).toBeVisible();
  const height = page.getByRole('spinbutton', { name: /Höhe/ });
  await height.fill(String(Number(await height.inputValue()) + 20));
  await height.press('Enter');
  await expect(page.getByText('1 Änderung', { exact: true })).toBeVisible();
});

test('moves the axles with a moved bogie', async ({ page }) => {
  await page.goto(
    '/asset-editor.html?asset=wagen:cc&teil=cc:bogie:rear:axle:0',
  );
  const x = page.getByRole('spinbutton', { name: /Position X/ });
  await expect(x).toBeVisible();
  const axleBefore = Number(await x.inputValue());
  await page.getByRole('button', { name: /^cc:bogie:rear( |$)/ }).click();
  await x.fill(String(Number(await x.inputValue()) + 50));
  await x.press('Enter');
  await expect(page.getByText('1 Änderung', { exact: true })).toBeVisible();
  await page
    .getByRole('button', { name: /^cc:bogie:rear:axle:0( |$)/ })
    .click();
  await expect(x).toHaveValue(String(axleBefore + 50));
});

test('edits the bolster of both HH timber wagons together', async ({
  page,
}) => {
  await page.goto(
    '/asset-editor.html?asset=wagen:hhcab&teil=pair:1:hrmz:bolster',
  );
  const x = page.getByRole('spinbutton', { name: /Position X/ });
  await expect(x).toBeVisible();
  const rearBefore = Number(await x.inputValue());
  await page.getByRole('button', { name: /^pair:0:hrmz:bolster( |$)/ }).click();
  await x.fill(String(Number(await x.inputValue()) + 50));
  await x.press('Enter');
  await expect(page.getByText('1 Änderung', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /^pair:1:hrmz:bolster( |$)/ }).click();
  await expect(x).toHaveValue(String(rearBefore - 50));
});

test('refuses stale starting values and foreign origins', async ({
  request,
}) => {
  const change = {
    kind: 'part',
    id: 'cab-underplate',
    field: 'length',
    from: 0.5,
    to: 0.91,
  };
  const stale = await request.post('/__asset-editor', {
    data: { asset: 'pwpost', variant: 'standard', changes: [change] },
  });
  expect(stale.status()).toBe(409);
  expect((await stale.json()).status).toBe('conflict');
  const foreign = await request.post('/__asset-editor', {
    headers: { Origin: 'http://example.test' },
    data: { asset: 'pwpost', variant: 'standard', changes: [change] },
  });
  expect(foreign.status()).toBe(403);
});

test('opens the Prussian D3i and exposes its folding bridge in the editor', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-editor.html?asset=wagen%3Apr2842');
  await expect(page.locator('.editor-viewport canvas')).toBeVisible();
  await expect(page.locator('.asset-name')).toContainText('Stettin');
  await page.getByRole('button', { name: /express:gangway:-1/ }).click();
  await expect(page.getByText('Bearbeitbar', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Oben', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Oben', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});
