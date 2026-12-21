import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { level } from '../../src/test-levels/levels/e2e-bay-schnellzug';
import { gangwayTrackPose } from '../../src/rendering/express-coach-track';
test('selects all four Bavarian cars in the S 3/6 express', async ({
  page,
}) => {
  const state = level.build();
  await openTestLevel(page, level.id, false);
  for (const id of ['bay06', 'bay01', 'bay08', 'bay11']) {
    const v = state.vehicles[id];
    const pose = gangwayTrackPose(state, v);
    await point(page, pose.x, pose.y - 1);
    const portrait = page
      .getByRole('img', {
        name:
          'Seitenansicht: ' +
          (id === 'bay06' ? 'Pw4ü Bay 06 mit Faltenbalg' : v.model),
      })
      .locator('canvas');
    if (id === 'bay06') await expect(portrait).toBeVisible();
    else await expect(portrait).toHaveAttribute('data-portrait-ready', 'true');
  }
});
