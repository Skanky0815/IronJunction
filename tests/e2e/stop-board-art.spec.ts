import { expect, test } from '@playwright/test';
import { stopMarkerPlacement } from '../../src/rendering/stop-markers';
import { mapXY, openTestLevel } from './helpers';
import {
  level,
  testgleisState,
} from '../../src/test-levels/levels/e2e-testgleis';

test('the game mounts shared metric boards and keeps them through zoom', async ({
  page,
}) => {
  const network = testgleisState().network;
  const markers = network.stopMarkers.filter((m) => m.board);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute(
    'data-stop-board-count',
    String(markers.length),
  );
  const views = [
    markers.find((m) => m.kind === 'stop')!,
    markers.find((m) => m.kind === 'shuntLimit')!,
    markers.find((m) => m.kind === 'bufferStop')!,
  ];
  for (const marker of views) {
    await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
    const placement = stopMarkerPlacement(network, marker);
    const box = (await map.boundingBox())!;
    for (let i = 0; i < 4; i++) {
      const scale = Number(await map.getAttribute('data-camera-scale'));
      await page.mouse.move(
        ...(await mapXY(page, placement.ground.x, placement.ground.y)),
      );
      await page.mouse.wheel(0, -800);
      await expect
        .poll(async () => Number(await map.getAttribute('data-camera-scale')))
        .toBeGreaterThanOrEqual(Math.min(32, scale * 1.5));
    }
    await page.mouse.move(
      ...(await mapXY(page, placement.ground.x, placement.ground.y)),
    );
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
      steps: 8,
    });
    await page.mouse.up();
    await expect(map).toHaveAttribute(
      'data-stop-board-count',
      String(markers.length),
    );
  }
  expect(errors).toEqual([]);
});
