import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { wagonLevel } from '../../src/test-levels/levels/wagen';
import { vehiclePoses } from '../../src/simulation/track';

const level = wagonLevel('e2e-wagen-smlru');

test('Sml map picking and camera rotation retain the shared vehicle model', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  const pose = vehiclePoses(level.build()).find(
    (p) => p.id === 'gegen-smlru-ohne',
  )!;
  await point(page, pose.x, pose.y - 1);
  const portrait = page.getByRole('img', {
    name: 'Seitenansicht: Sml · Rungenwagen',
    exact: true,
  });
  await expect(portrait).toBeVisible();
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  await expect(portrait.locator('canvas')).toBeVisible();
  await expect(page.getByTestId('world-map').locator('canvas')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Sml wheel playback reuses the stationary body for both directions', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=sml-views');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  const retained = await html.getAttribute('data-lab-nature-retained');
  expect(Number(retained)).toBeGreaterThan(0);
  await page.locator('#placed-assets').selectOption('O1');
  await page.locator('#time').fill('0.4');
  await expect(page.locator('#phase')).toContainText('vorwärts');
  await expect(html).toHaveAttribute('data-lab-nature-built', '0');
  await expect(html).toHaveAttribute('data-lab-nature-reused', retained!);
  await page.locator('#preview-state').selectOption('reverseRolling');
  await page.locator('#time').fill('0.8');
  await expect(page.locator('#phase')).toContainText('rückwärts');
  await expect(html).toHaveAttribute('data-lab-nature-built', '0');
  expect(errors).toEqual([]);
});
