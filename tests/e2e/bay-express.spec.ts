import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { level } from '../../src/test-levels/levels/e2e-bay-schnellzug';
import { expressTrackPose } from '../../src/rendering/express-coach-track';
test('selects both Bavarian coaches in the S 3/6 express', async ({ page }) => {
  const state = level.build();
  await openTestLevel(page, level.id, false);
  for (const id of ['bay01', 'bay08']) {
    const v = state.vehicles[id];
    const pose = expressTrackPose(state, v);
    await point(page, pose.x, pose.y - 1);
    const portrait = page
      .getByRole('img', { name: 'Seitenansicht: ' + v.model })
      .locator('canvas');
    await expect(portrait).toHaveAttribute('data-portrait-ready', 'true');
  }
});
