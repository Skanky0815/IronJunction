import { expect, test } from '@playwright/test';
import { openTestLevel, openOptions } from './helpers';
import { level } from '../../src/test-levels/levels/e2e-testgleis';

test('swiping the map aid switch updates the real map overlays without toggling twice', async ({
  page,
}) => {
  await openTestLevel(page, level.id);
  await openOptions(page, 'Karte & Hilfen');
  const aids = page.getByRole('switch', {
    name: 'Alle Hilfsmarkierungen',
    exact: true,
  });
  const map = page.getByTestId('world-map');
  for (const enabled of [true, false]) {
    const track = (await aids.locator('.toggle-track').boundingBox())!;
    const from = track.x + (enabled ? 2 : track.width - 2);
    const to = track.x + (enabled ? track.width - 2 : 2);
    await page.mouse.move(from, track.y + track.height / 2);
    await page.mouse.down();
    await page.mouse.move(to, track.y + track.height / 2, { steps: 5 });
    await page.mouse.up();
    await expect(aids).toHaveAttribute('aria-checked', String(enabled));
    for (const name of [
      'routes-highlighted',
      'signals-highlighted',
      'track-names-visible',
      'selection-frames-visible',
      'blocks-visible',
      'journey-targets-visible',
    ])
      await expect(map).toHaveAttribute(`data-${name}`, String(enabled));
  }
});
