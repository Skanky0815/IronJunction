import { expect, test } from '@playwright/test';
import { createWorld } from '../../src/simulation/world';
import { stopMarkerPlacement } from '../../src/rendering/stop-markers';
import { ready, saveCurrent, loadSaved } from './helpers';

test('the game mounts shared metric boards and keeps them through zoom and reload', async ({
  page,
}, info) => {
  const network = createWorld().network;
  const markers = network.stopMarkers.filter((m) => m.board);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?fahrplan=aus');
  await ready(page);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute(
    'data-stop-board-count',
    String(markers.length),
  );
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  const views = [
    ...markers.filter((m) => m.kind === 'stop'),
    markers.find((m) => m.kind === 'shuntLimit')!,
    markers.find((m) => m.kind === 'bufferStop')!,
  ];
  for (const marker of views) {
    await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
    const placement = stopMarkerPlacement(network, marker);
    const box = (await map.boundingBox())!;
    for (let i = 0; i < 10; i++) {
      const scale = Number(await map.getAttribute('data-camera-scale'));
      const tx = Number(await map.getAttribute('data-camera-x'));
      const ty = Number(await map.getAttribute('data-camera-y'));
      await page.mouse.move(
        box.x + tx + placement.ground.x * scale,
        box.y + ty + placement.ground.y * scale,
      );
      await page.mouse.wheel(0, -800);
      await expect
        .poll(async () => Number(await map.getAttribute('data-camera-scale')))
        .toBeGreaterThanOrEqual(Math.min(32, scale * 1.5));
    }
    const scale = Number(await map.getAttribute('data-camera-scale'));
    const tx = Number(await map.getAttribute('data-camera-x'));
    const ty = Number(await map.getAttribute('data-camera-y'));
    await page.mouse.move(
      box.x + tx + placement.ground.x * scale,
      box.y + ty + placement.ground.y * scale,
    );
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
      steps: 8,
    });
    await page.mouse.up();
    await map.screenshot({ path: info.outputPath(marker.id + '.png') });
    await expect(map).toHaveAttribute(
      'data-stop-board-count',
      String(markers.length),
    );
  }
  await saveCurrent(page);
  await page.reload();
  await loadSaved(page);
  await expect(map).toHaveAttribute(
    'data-stop-board-count',
    String(markers.length),
  );
  expect(errors).toEqual([]);
});
