import { expect, test } from '@playwright/test';
import { openTestLevel } from './helpers';
import { levels } from '../../src/test-levels/levels/wagen';

for (const id of ['e2e-wagen-g', 'e2e-wagen-iic13', 'e2e-wagen-pfw'])
  test(`${id} draws the variant comparison and the coupled train`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const state = levels()
      .find((level) => level.id === id)!
      .build();
    await openTestLevel(page, id);
    await expect(page.getByTestId('world-map')).toHaveAttribute(
      'data-vehicle-model-count',
      String(Object.keys(state.vehicles).length),
    );
    expect(errors).toEqual([]);
  });
