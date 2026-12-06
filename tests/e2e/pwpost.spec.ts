import { expect, test } from '@playwright/test';
import { loadScenario, point, syncView, selectVehicle, T3 } from './helpers';
import { pwPostGameSetup } from '../../src/review/pwpost-game-setup';
import { vehiclePoses } from '../../src/simulation/track';
import { heightOffset } from '../../src/rendering/modular/assembly';
import { RAIL_LEVEL } from '../../src/rendering/track-style';

test('PwPost stays selectable on the map from both camera sides and uses its model portrait', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await loadScenario(page, 'pwPostOnTrack');
  await selectVehicle(page, T3, { follow: false });
  const pose = vehiclePoses(pwPostGameSetup()).find((p) => p.id === 'kauf-1')!;
  for (const opposite of [false, true]) {
    await page.getByRole('button', { name: /^01 T 3 · 6101/ }).click();
    if (opposite)
      for (let i = 0; i < 8; i++)
        await page
          .getByRole('button', {
            name: 'Ansicht nach rechts drehen',
            exact: true,
          })
          .click();
    await syncView(page);
    const lift = heightOffset(RAIL_LEVEL + 2.2);
    await point(page, pose.x + lift.x, pose.y + lift.y);
    const portrait = page.getByRole('img', {
      name: 'Seitenansicht: PwPost · Gepäck- und Postwagen',
      exact: true,
    });
    await expect(portrait).toBeVisible();
    await expect(portrait.locator('canvas')).toBeVisible();
    await expect(page.locator('.inspector .vehicle-preview')).toHaveCSS(
      'height',
      '154px',
    );
  }
  expect(errors).toEqual([]);
});
test('PwPost Lab retains the vehicles while opening, emptying and rolling', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=pwpost');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '10');
  const retained = await page
    .locator('html')
    .getAttribute('data-lab-nature-retained');
  expect(Number(retained)).toBeGreaterThan(0);
  await page.locator('#placed-assets').selectOption('P01');
  for (const value of [
    'doorOpen',
    'empty',
    'doorClosed',
    'rolling',
    'reverseRolling',
  ]) {
    await page.locator('#preview-state').selectOption(value);
    await page.locator('#time').fill('4');
    await expect(page.locator('#viewport canvas')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute(
      'data-lab-nature-built',
      '0',
    );
    await expect(page.locator('html')).toHaveAttribute(
      'data-lab-nature-reused',
      retained!,
    );
  }
  expect(errors).toEqual([]);
});
