import { expect, test } from '@playwright/test';
import { openTestLevel, selectVehicle, T3, point } from './helpers';
import { level as coaling } from '../../src/test-levels/levels/e2e-bw-bekohlung';
import { coalCraneSites } from '../../src/simulation/coal-sites';

test('coaling uses the precise drive command and consumes the visible bunker stock', async ({
  page,
}) => {
  await openTestLevel(page, coaling.id);
  await selectVehicle(page, T3);
  const crane = coalCraneSites(coaling.build().network)[0].ground;
  await point(page, crane.x, crane.y);
  await expect(page.locator('.order-status')).toContainText('Bekohlung');
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await expect(page.locator('.order-status')).toContainText(
    'Lokdienst abgeschlossen',
  );
  await expect
    .poll(async () =>
      Number(
        await page.getByTestId('world-map').getAttribute('data-coal-stock'),
      ),
    )
    .toBeCloseTo(7.8, 3);
});
