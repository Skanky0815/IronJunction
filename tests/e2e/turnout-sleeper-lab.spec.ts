import { test, expect } from '@playwright/test';

test('Weichenprobe zeichnet unterschiedliche Zungen- und Stangenstellungen auf der Zeitleiste', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=turnout-sleepers');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await page.locator('#x').fill('12');
  await page.locator('#x').dispatchEvent('change');
  await page.locator('#anchors').uncheck();
  const time = page.locator('#time');
  await expect(time).toHaveAttribute('max', '1.2');
  await time.press('ArrowUp');
  await time.press('Home');
  const opposite = await page.locator('canvas').screenshot();
  await time.press('End');
  const target = await page.locator('canvas').screenshot();
  expect(target.equals(opposite)).toBe(false);
  await page.locator('#preview-state').selectOption('branch');
  await expect(page.locator('#time')).toHaveValue('1.2');
  await expect(page.locator('#play')).toHaveText('Abspielen');
});

test('Stellstangenseite verändert die Grafik und bleibt pro Weiche gespeichert', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=turnout-sleepers');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  const side = page.getByLabel('Austrittsseite der Stellstange');
  await page.locator('#x').fill('12');
  await page.locator('#x').dispatchEvent('change');
  const left = await page.locator('canvas').screenshot();
  await side.selectOption('right');
  expect((await page.locator('canvas').screenshot()).equals(left)).toBe(false);
  await page.reload();
  await expect(side).toHaveValue('right');
  await page.locator('#placed-assets').selectOption('RECHTS');
  await expect(side).toHaveValue('left');
  await page.locator('#placed-assets').selectOption('REFERENZ');
  await expect(side).toBeHidden();
});

test('Y-Weiche bietet beide Äste und bewegt die Zungen beim Umstellen', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=wye#viewport');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  const selector = page.locator('#preview-state');
  await expect(selector.locator('option')).toHaveText(['Links', 'Rechts']);
  await expect(page.locator('#time')).toHaveAttribute('max', '1.2');
  await selector.selectOption('straight');
  const canvas = page.locator('canvas');
  const left = await canvas.screenshot();
  await selector.selectOption('branch');
  await expect(page.locator('#time')).toHaveValue('1.2');
  expect((await canvas.screenshot()).equals(left)).toBe(false);
});
