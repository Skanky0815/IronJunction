import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openTestLevel, selectVehicle, T3 } from './helpers';
import { level } from '../../src/test-levels/levels/e2e-testgleis';

async function gaps(page: Page) {
  return page.locator('.vehicle-details').evaluate((root) => {
    const nodes = [
      root.querySelector('.journey-target'),
      root.querySelector('button.primary.full'),
      root.querySelector('.shunting-panel'),
      root.querySelector('.stop-button'),
    ];
    const boxes = nodes.map((node) => node!.getBoundingClientRect());
    return boxes.slice(1).map((box, i) => box.top - boxes[i].bottom);
  });
}

for (const width of [1440, 900]) {
  test(`Inspektor hält Kamera vor dem Namen und gleiche Bedienabstände bei ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openTestLevel(page, level.id);
    await selectVehicle(page, T3, { follow: false });
    const toggle = page.getByTestId('follow-toggle');
    const name = page.getByRole('heading', {
      name: 'Tenderlok T 3',
      exact: true,
    });
    const button = (await toggle.boundingBox())!;
    const title = (await name.boundingBox())!;
    expect(button.x + button.width).toBeLessThan(title.x);
    for (const expanded of [false, true]) {
      if (expanded)
        await page.getByText('Rangierauftrag', { exact: true }).click();
      const spacing = await gaps(page);
      expect(spacing[0]).toBeGreaterThan(0);
      expect(spacing[0]).toBeLessThanOrEqual(20);
      spacing.forEach((gap) => expect(gap).toBeCloseTo(spacing[0], 1));
    }
  });
}
