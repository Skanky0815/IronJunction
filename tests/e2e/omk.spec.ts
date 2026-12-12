import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { wagonLevel } from '../../src/test-levels/levels/wagen';
import { vehiclePoses } from '../../src/simulation/track';

const level = wagonLevel('e2e-wagen-omk');

test('Omk shares map picking and a matching inspector portrait in both orientations', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  const state = level.build();
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute(
    'data-spatial-omk-count',
    String(
      Object.values(state.vehicles).filter(
        (v) => v.model === 'Om · Offener Verbandswagen',
      ).length,
    ),
  );
  const poses = vehiclePoses(state);
  for (const [id, name] of [
    ['gegen-omk-ohne', 'Omk Seitenansicht mit offener Bremserbühne'],
    ['varianten-omk-bremserhaus', 'Omk Seitenansicht mit Bremserhaus'],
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

test('wagon ownership study shows the four details and selectable Omk variants', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=wagenzeichen#viewport');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  for (const name of ['Preußen', 'Bayern', 'Sachsen', 'Baden']) {
    await expect(page.getByLabel('Eigentumszeichen ' + name)).toBeVisible();
    const label = 'Omk · Eigentumszeichen · ' + name;
    const entry = page
      .locator('#placed-assets option')
      .filter({ hasText: label });
    await page
      .locator('#placed-assets')
      .selectOption({ label: await entry.innerText() });
    await expect(page.locator('#placed-assets option:checked')).toContainText(
      label,
    );
  }
});
