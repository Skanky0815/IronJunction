import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { wagonLevel } from '../../src/test-levels/levels/wagen';
import { vehiclePoses } from '../../src/simulation/track';

const level = wagonLevel('e2e-wagen-ommk');

test('Ommk and Otmmk share map picking and real inspector portraits through the curve', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openTestLevel(page, level.id);
  const poses = vehiclePoses(level.build());
  for (const [id, label] of [
    ['bogen-2-ommk-bremserhaus', 'Ommk Seitenansicht'],
    ['bogen-3-otmmk', 'Otmmk Seitenansicht'],
  ]) {
    const pose = poses.find((p) => p.id === id)!;
    await point(page, pose.x, pose.y);
    const portrait = page.getByRole('img', { name: label, exact: true });
    await expect(portrait).toBeVisible();
    await expect(portrait.locator('canvas')).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('Otmmk exposes separate iron doors and wooden flaps in the shared lab', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/asset-lab.html?setup=ommk');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await page.locator('#placed-assets').selectOption('C01');
  await page.locator('#preview-state').selectOption('on');
  await page.locator('#time').fill('3');
  await expect(page.locator('#phase')).toHaveText(
    'Nur obere Eisentüren öffnen',
  );
  await page.locator('#preview-state').selectOption('off');
  await expect(page.locator('#phase')).toHaveText(
    'Nur untere Holzklappen öffnen',
  );
  await page.locator('#preview-state').selectOption('rolling');
  await page.locator('#play').click();
  await expect
    .poll(async () => Number(await page.locator('#time').inputValue()))
    .toBeGreaterThan(0.1);
  await page.locator('#stop').click();
  await expect(page.locator('#placed-assets')).not.toContainText('Grau');
  expect(errors).toEqual([]);
});

test('Landingpage shows both high-sided wagons with their shared model portraits', async ({
  page,
}) => {
  const workers: string[] = [];
  page.on('worker', (worker) => workers.push(worker.url()));
  await page.goto('/');
  await page.getByRole('button', { name: 'Güterwagen', exact: true }).click();
  for (const name of ['Ommk', 'Otmmk']) {
    const card = page
      .locator('article')
      .filter({ has: page.getByRole('heading', { name, exact: true }) });
    await card.scrollIntoViewIfNeeded();
    await expect(
      card
        .getByRole('img', { name: `${name} Seitenansicht`, exact: true })
        .locator('canvas'),
    ).toBeVisible();
  }
  expect(workers).toEqual([]);
});
