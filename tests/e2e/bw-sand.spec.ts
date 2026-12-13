import { test, expect } from '@playwright/test';
import {
  openTestLevel,
  reveal,
  steadyCamera,
  mapXY,
  selectVehicle,
  T3,
} from './helpers';
import { sandSite } from '../../src/simulation/sand-service';
import { level } from '../../src/test-levels/levels/e2e-bw-sand';

test('the sand tower offers the same action on hover and click', async ({
  page,
}) => {
  await openTestLevel(page, level.id);
  await selectVehicle(page, T3, { follow: false });
  const site = sandSite(level.build().network)!;
  const map = page.getByTestId('world-map');
  const { x, y } = site.ground;
  await reveal(page, x, y);
  await steadyCamera(page);
  await page.mouse.move(...(await mapXY(page, x, y)));
  await expect(map).toHaveAttribute('data-pointer-action', 'sand');
  await page.mouse.down();
  await page.mouse.up();
  await expect(page.getByTestId('journey-target')).not.toHaveAttribute(
    'data-target-kind',
    'none',
  );
});
