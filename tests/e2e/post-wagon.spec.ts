import { expect, test } from '@playwright/test';
import { postLevel } from '../../src/test-levels/levels/e2e-post';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { postalStop } from '../../src/test-levels/levels/e2e-post-bahnsteig';
import { openTestLevel, point, ready } from './helpers';

test('offers post door and wheel motion for both orientations', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=post');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(
    page
      .locator('#placed-assets option')
      .filter({ hasText: 'Post · Reichspost · Schrägansicht' }),
  ).toHaveCount(2);
  await page.locator('#preview-state').selectOption('doorOpen');
  await page.locator('#play').click();
  await expect.poll(() => page.locator('#time').inputValue()).not.toBe('0');
  await page.locator('#time').press('End');
  await expect(page.locator('#time')).toHaveValue('4');
  await page.locator('#preview-state').selectOption('reverseRolling');
  await page.locator('#play').click();
  await expect.poll(() => page.locator('#time').inputValue()).not.toBe('0');
});
test('selects both postal cars on the curve with Reichspost portraits', async ({
  page,
}) => {
  await page.goto('/spiel.html?testebene=e2e-post&kulisse=aus');
  await ready(page);
  const s = postLevel();
  for (const id of ['post-2', 'post-3']) {
    const pose = renderVehiclePoses(s).find((p) => p.id === id)!;
    await point(page, pose.x, pose.y);
    await expect(
      page
        .getByRole('img', {
          name: 'Seitenansicht: Bahnpostwagen der Reichspost',
        })
        .locator('canvas'),
    ).toBeVisible();
    await expect(
      page.getByText(s.vehicles[id].number, { exact: true }).first(),
    ).toBeVisible();
  }
});

test('selects the four-axle postal car with its own portrait', async ({
  page,
}) => {
  await page.goto('/spiel.html?testebene=e2e-post&kulisse=aus');
  await ready(page);
  const pose = renderVehiclePoses(postLevel()).find(
    (p) => p.id === 'halle-2874',
  )!;
  await point(page, pose.x, pose.y);
  await expect(
    page
      .getByRole('img', {
        name: 'Seitenansicht: Post4ü · Halle 2874 mit Faltenbalg',
      })
      .locator('canvas'),
  ).toBeVisible();
});

test('selects each mail wagon at the platform with the doors open', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-post-bahnsteig', false);
  const s = postalStop();
  for (const id of ['personenwagen-1', 'personenwagen-2', 'personenwagen-3']) {
    const pose = renderVehiclePoses(s).find((p) => p.id === id)!;
    await point(page, pose.x, pose.y);
    await expect(
      page.getByText(s.vehicles[id].number, { exact: true }).first(),
    ).toBeVisible();
  }
});
