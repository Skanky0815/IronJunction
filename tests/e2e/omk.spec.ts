import { expect, test } from '@playwright/test';
import { loadScenario, point } from './helpers';
import { omkGameSetup } from '../../src/review/omk-game-setup';
import { vehiclePoses } from '../../src/simulation/track';

test('Omk shares map picking and a matching inspector portrait in both orientations', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await loadScenario(page, 'omkOnTrack');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-spatial-omk-count', '3');
  const poses = vehiclePoses(omkGameSetup());
  for (const [id, name] of [
    ['wagen-02', 'Omk Seitenansicht mit offener Bremserbühne'],
    ['wagen-03', 'Omk Seitenansicht mit Bremserhaus'],
  ]) {
    const pose = poses.find((p) => p.id === id)!;
    await point(page, pose.x, pose.y - 0.8);
    const portrait = page.getByRole('img', { name, exact: true });
    await expect(portrait).toBeVisible();
    await expect(portrait.locator('canvas')).toBeVisible();
  }
  await expect(map.locator('canvas')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Omk lab provides contextual wheels and hinged doors without writing a game save', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=omk-side');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await page.locator('#placed-assets').selectOption('A01');
  await page.locator('#preview-state').selectOption('doorOpen');
  await page.locator('#time').fill('1.5');
  await expect(page.locator('#phase')).toHaveText('Seitentüren öffnen');
  await page.locator('#preview-state').selectOption('rolling');
  await page.locator('#play').click();
  await expect
    .poll(async () => Number(await page.locator('#time').inputValue()))
    .toBeGreaterThan(0.1);
  await page.locator('#stop').click();
  expect(
    await page.evaluate(() => localStorage.getItem('rail-and-freight-save')),
  ).toBeNull();
});
