import { expect, test } from '@playwright/test';
import {
  openTestLevel,
  point,
  selectVehicle,
  runShunter,
  shunterDone,
} from './helpers';
import { vehiclePoses } from '../../src/simulation/track';
import { wagonLevel } from '../../src/test-levels/levels/wagen';

const level = wagonLevel('e2e-wagen-g');

test('G10 selection keeps the map alive and uses the shared portrait height', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  const map = page.getByTestId('world-map');
  const state = level.build();
  await expect(map).toHaveAttribute(
    'data-spatial-g10-count',
    String(
      Object.values(state.vehicles).filter(
        (v) => v.model === 'G · Gedeckter Verbandswagen',
      ).length,
    ),
  );
  await selectVehicle(page, 'T 3 · 6101');
  await page.getByRole('button', { name: /^03 G 90104 / }).click();
  await expect(
    page.getByRole('img', {
      name: 'G10 Seitenansicht mit Bremserhaus',
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator('.inspector .vehicle-preview')).toHaveCSS(
    'height',
    '137px',
  );
  const pose = vehiclePoses(state).find((p) => p.id === 'zug-g-ohne')!;
  await point(page, pose.x, pose.y - 1);
  await expect(
    page.getByRole('img', {
      name: 'G10 Seitenansicht ohne Bremserhaus',
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator('.inspector .vehicle-preview')).toHaveCSS(
    'height',
    '137px',
  );
  await expect(map.locator('canvas')).toBeVisible();
  expect(errors).toEqual([]);
});

test('G10 lab exposes contextual wheel and door playback without changing a save', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=g10-side');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  const selected = page.locator('#placed-assets'),
    state = page.locator('#preview-state');
  await selected.selectOption('S01');
  await state.selectOption('doorOpen');
  await page.locator('#time').fill('1.5');
  await expect(page.locator('#elapsed')).toContainText('1,5');
  await expect(page.locator('#phase')).toHaveText('Tür öffnen');
  await state.selectOption('doorClosed');
  await page.locator('#time').fill('3');
  await expect(page.locator('#phase')).toHaveText('Tür schließen');
  await state.selectOption('rolling');
  await page.locator('#time').fill('0');
  await page.locator('#play').click();
  await expect
    .poll(async () => Number(await page.locator('#time').inputValue()))
    .toBeGreaterThan(0.1);
  await page.locator('#stop').click();
  await selected.selectOption('S05');
  await expect(state.locator('option')).toHaveCount(1);
  await expect(page.locator('html')).toHaveAttribute(
    'data-lab-nature-reused',
    '6',
  );
  expect(
    await page.evaluate(() => localStorage.getItem('rail-and-freight-save')),
  ).toBeNull();
  expect(errors).toEqual([]);
});

test('the couple shortcut reconnects G10 behind the locomotive after splitting', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  await selectVehicle(page, 'T 3 · 6101');
  await runShunter(page);
  await page
    .getByRole('button', { name: 'Nach Fahrzeug 1 trennen', exact: true })
    .click();
  await expect(page.locator('.consist-heading')).toHaveCount(0, {
    timeout: 60000,
  });
  await shunterDone(page);
  await page.keyboard.press('k');
  await expect(page.locator('.consist-heading')).toContainText('3 Fzg.', {
    timeout: 60000,
  });
  expect(errors).toEqual([]);
});
