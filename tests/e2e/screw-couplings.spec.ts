import { test, expect } from '@playwright/test';
import { openTestLevel } from './helpers';
import { level } from '../../src/test-levels/levels/e2e-kupplungen';

test('the map raises one screw coupling per coupled joint when zoomed in', async ({
  page,
}) => {
  await openTestLevel(page, level.id);
  const map = page.getByTestId('world-map');
  const box = (await map.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  for (let i = 0; i < 12; i++) await page.mouse.wheel(0, -250);
  await expect
    .poll(async () => Number(await map.getAttribute('data-camera-scale')))
    .toBeGreaterThan(3);
  const consist = level.build().consists.find((c) => c.id === 'verband')!;
  await expect
    .poll(async () => {
      const raw = (await map.getAttribute('data-raised-couplings')) ?? '';
      return raw.split(',').filter(Boolean).length;
    })
    .toBe(consist.vehicleIds.length - 1);
});
