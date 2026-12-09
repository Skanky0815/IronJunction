import { test, expect } from '@playwright/test';
import { RAIL_LEVEL } from '../../src/rendering/track-style';
import {
  point as vec3,
  project,
  transform,
} from '../../src/rendering/modular/assembly';
import { openTestLevel, point, selectVehicle, syncView } from './helpers';
import { renderVehiclePoses as vehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { level as straight } from '../../src/test-levels/levels/e2e-personenzug-gerade';
import { level as curved } from '../../src/test-levels/levels/e2e-personenzug-bogen';

for (const curve of [false, true]) {
  const level = curve ? curved : straight;
  test(`compartment coaches share selectable map models and full-height portraits ${curve ? 'in a curve' : 'on straight track'}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await openTestLevel(page, level.id);
    await selectVehicle(page, 'T 11', { follow: false });
    const poses = vehiclePoses(level.build());
    for (const [id, label] of [
      ['personenwagen-1', 'B3 · II. Klasse · grün'],
      ['personenwagen-2', 'C3 · III. Klasse · braun'],
      ['personenwagen-4', 'C3 · III. Klasse · braun'],
      ['personenwagen-3', 'D3 · IV. Klasse · grau'],
    ]) {
      const p = poses.find((p) => p.id === id)!;
      await syncView(page);
      const body = project(
        transform(vec3(1.5, 0, RAIL_LEVEL + 3.2), vec3(p.x, p.y), p.angle),
      );
      await point(page, body.x, body.y);
      const portrait = page.getByRole('img', {
        name: `Seitenansicht: ${label}`,
        exact: true,
      });
      await expect(portrait).toBeVisible();
      await expect(portrait.locator('canvas')).toBeVisible();
      await expect(page.locator('.inspector .vehicle-preview')).toHaveCSS(
        'height',
        '137px',
      );
    }
    expect(errors).toEqual([]);
  });
}

test('all five compartment coaches can be selected and turned in the common curve lab', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=abteilwagen-kurve');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '5');
  for (const id of ['K01', 'K02', 'K03', 'K04', 'K05']) {
    await page.locator('#placed-assets').selectOption(id);
    const before = Number(await page.locator('#angle').inputValue());
    await page
      .getByRole('button', { name: '180° drehen', exact: true })
      .click();
    const after = Number(await page.locator('#angle').inputValue());
    expect(Math.abs(after - before) % 360).toBe(180);
    await expect(page.locator('html')).toHaveAttribute('data-selected', id);
  }
  await expect(page.locator('canvas')).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem('rail-and-freight-save')),
  ).toBeNull();
  expect(errors).toEqual([]);
});

test('compartment door and wheel controls redraw the shared model without saving the game', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/asset-lab.html?setup=abteilwagen');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await page.locator('#placed-assets').selectOption('C02');
  const canvas = page.locator('#viewport canvas');
  await page.locator('#preview-state').selectOption('doorOpen');
  await page.locator('#time').fill('0');
  const closed = await canvas.screenshot();
  await page.locator('#time').fill('2.5');
  expect((await canvas.screenshot()).equals(closed)).toBe(false);
  await page.locator('#preview-state').selectOption('rolling');
  await page.locator('#time').fill('0');
  const wheels = await canvas.screenshot();
  await page.locator('#time').fill('0.2');
  expect((await canvas.screenshot()).equals(wheels)).toBe(false);
  expect(
    await page.evaluate(() => localStorage.getItem('rail-and-freight-save')),
  ).toBeNull();
  expect(errors).toEqual([]);
});

test('CC and ABC4 lab animations reuse fixed models during doors and curved wheel playback', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/asset-lab.html?setup=cc');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  for (const id of ['CC1', 'AB1']) {
    await page.locator('#placed-assets').selectOption(id);
    for (const value of ['doorOpen', 'on', 'rolling']) {
      await page.locator('#preview-state').selectOption(value);
      await page.locator('#time').fill('1.3');
      await expect(html).toHaveAttribute('data-lab-nature-built', '0');
      await expect(page.locator('#viewport canvas')).toBeVisible();
    }
  }
  expect(errors).toEqual([]);
});
