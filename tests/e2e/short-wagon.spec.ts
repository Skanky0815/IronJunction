import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { wagonLevel } from '../../src/test-levels/levels/wagen';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { isShortWagon } from '../../src/rendering/short-wagon';

test('selects A6 and A7 on the curve with the matching portrait', async ({
  page,
}) => {
  const level = wagonLevel('e2e-wagen-a6-a7');
  await openTestLevel(page, level.id);
  const s = level.build();
  const cars = renderVehiclePoses(s).filter(
    (p) => p.id.startsWith('bogen-') && isShortWagon(s.vehicles[p.id]),
  );
  expect(cars).toHaveLength(4);
  for (const p of cars) {
    const v = s.vehicles[p.id];
    await point(page, p.x, p.y);
    await expect(
      page
        .getByRole('img', { name: 'Seitenansicht: ' + v.model, exact: true })
        .locator('canvas'),
    ).toBeVisible();
    await expect(
      page.getByText(v.number, { exact: true }).first(),
    ).toBeVisible();
  }
});

test('exposes both opening mechanisms alongside the signal box', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=a6-a7#viewport');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  const list = page.locator('#placed-assets');
  await expect(list.locator('option')).toHaveCount(21);
  await expect(list).toContainText('Stellwerk');
  await expect(page.locator('#preview-title')).toContainText('Stirnwand');
  const action = page.locator('#preview-state');
  await action.selectOption({ label: 'Frontklappe öffnen' });
  await expect(page.locator('#phase')).toHaveText('Frontklappe öffnen');
  await action.selectOption({ label: 'Seitentüren schließen' });
  await expect(page.locator('#phase')).toHaveText('Seitentüren schließen');
  await list.selectOption({ index: 10 });
  await expect(action).not.toContainText('Frontklappe');
  await expect(page.locator('#preview-title')).toContainText(
    'sechs Klappdeckel',
  );
});
