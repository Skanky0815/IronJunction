import { expect, test, type Page } from '@playwright/test';

async function drag(page: Page, from: string, station: string) {
  await page.locator(from).scrollIntoViewIfNeeded();
  const source = (await page.locator(from).boundingBox())!;
  const card = page.locator(`[data-station="${station}"]`);
  const target = (await card.boundingBox())!;
  await page.mouse.move(source.x + 20, source.y + source.height / 2);
  await page.mouse.down();
  await page.mouse.move(target.x + 40, target.y + 30, { steps: 5 });
  await expect(card).toHaveClass(/is-target/);
  await page.mouse.up();
}

const item = (name: string) => `.palette-item:text-is("${name}")`;

test('places and moves a coal mine and updates its goods flows', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/wirtschaftsplaner.html');
  await expect(page.locator('[data-site="falkenried/saw"]')).toBeVisible();
  await page.getByRole('button', { name: 'Neu ohne Betriebe' }).click();
  await drag(page, item('Bw · Bekohlung'), 'falkenried');
  await drag(page, item('Hafenbekohlung'), 'westhafen');
  await drag(page, item('Kohlezeche'), 'rosenburg');
  const mine = '.site-chip:has-text("Kohlezeche")';
  await page.locator(mine).click();
  const target = page.getByRole('combobox', { name: 'Kohle Ziel zuordnen' });
  await target.selectOption({
    label: 'Bw · Bekohlung · Falkenried · 10 t frei',
  });
  await target.selectOption({
    label: 'Hafenbekohlung · Westhafen · 30 t frei',
  });
  const arrow = (from: string, line: string) =>
    page.locator(`g[data-flow="${line}:${from}:Kohle"]`);
  await expect(arrow('rosenburg', 'rosenburg~westhafen')).toBeVisible();
  await page.getByRole('tab', { name: 'Verkehr' }).click();
  const trunk = page.getByTestId('load-rosenburg-westhafen');
  await expect(trunk).toContainText('40 t, ≈ 3 beladen');

  await drag(page, mine, 'lindenau');
  await expect(arrow('lindenau', 'falkenried~lindenau')).toBeVisible();
  await expect(arrow('lindenau', 'lindenau~rosenburg')).toBeVisible();
  await expect(arrow('westhafen', 'falkenried~westhafen')).toHaveCount(0);
  await page.getByRole('tab', { name: 'Verkehr' }).click();
  await expect(trunk).toContainText('30 t, ≈ 2 beladen');

  const station = page.locator('[data-station="lindenau"]');
  const before = (await station.boundingBox())!;
  await page.mouse.move(before.x - 40, before.y - 40);
  await page.mouse.down({ button: 'middle' });
  await page.mouse.move(before.x - 100, before.y - 10, { steps: 4 });
  await page.mouse.up({ button: 'middle' });
  const after = (await station.boundingBox())!;
  expect(after.x - before.x).toBeCloseTo(-60, 0);
  expect(after.y - before.y).toBeCloseTo(30, 0);

  await page.getByRole('tab', { name: 'Tagessimulation' }).click();
  await expect(page.getByTestId('day-Kohle')).toContainText('300 t');
  await page.getByRole('slider', { name: 'Uhrzeit' }).fill('12');
  await expect(page.getByTestId('day-Kohle')).toContainText('150 t');

  await page.reload();
  await expect(arrow('lindenau', 'falkenried~lindenau')).toBeVisible();
  expect(errors).toEqual([]);
});

test('opens the network of a country in a small window', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 680 });
  await page.goto('/wirtschaftsplaner.html');
  await page.getByRole('button', { name: 'Neu mit Ländern' }).click();
  const map = (await page.locator('.map-view').boundingBox())!;
  const saxony = page.locator('[data-station="ort-Dresden"]');
  const card = (await saxony.boundingBox())!;
  expect(card.x + card.width).toBeLessThanOrEqual(map.x + map.width);
  expect(card.y + card.height).toBeLessThanOrEqual(map.y + map.height);
  await saxony.click();
  await expect(page.locator('[data-station="ort-Zwickau"]')).toBeVisible();
  await page.getByRole('button', { name: '← Länderkarte' }).click();
  await expect(page.locator('[data-station="ort-Zwickau"]')).toHaveCount(0);
});
