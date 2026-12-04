import { expect, it } from 'vitest';
import {
  quarryLoadingFrame,
  QUARRY_LOADING_DURATION,
} from '../../src/rendering/quarry-overhead-state';
import { previewSpec } from '../../src/review/asset-lab-preview-model';

it('keeps the loading preview closed without a suitable wagon even at pouring time', () => {
  const blocked = quarryLoadingFrame(4, 'proceed', false);
  expect(blocked.gate).toBe(0);
  expect(blocked.flow).toBe(0);
  expect(blocked.delivered).toBe(0);
  expect(blocked.phase).toContain('Kein passender O-Wagen');
});

it('opens before pouring, transfers monotonically and closes without restarting', () => {
  expect(quarryLoadingFrame(0.7, 'halt').gate).toBeGreaterThan(0);
  expect(quarryLoadingFrame(0.7, 'halt').flow).toBe(0);
  let delivered = 0,
    stock = 0.85;
  for (let t = 0; t <= QUARRY_LOADING_DURATION; t += 0.1) {
    const frame = quarryLoadingFrame(t, 'halt');
    expect(frame.delivered).toBeGreaterThanOrEqual(delivered);
    expect(frame.stock).toBeLessThanOrEqual(stock);
    expect(frame.gate).toBeGreaterThanOrEqual(0);
    expect(frame.gate).toBeLessThanOrEqual(1);
    delivered = frame.delivered;
    stock = frame.stock;
  }
  const end = quarryLoadingFrame(QUARRY_LOADING_DURATION, 'halt');
  expect(end.delivered).toBeCloseTo(0.8);
  expect(end.gate).toBe(0);
  expect(end.flow).toBe(0);
  expect(quarryLoadingFrame(100, 'halt')).toEqual(end);
});

it('offers a loading timeline only for overhead loading variants', () => {
  for (const kind of ['quarry:overhead', 'quarry:overheadPlant'])
    expect(previewSpec(kind).duration).toBe(QUARRY_LOADING_DURATION);
  expect(previewSpec('quarry:crusher').duration).toBeNull();
  expect(previewSpec('sawmill:complete').duration).toBeNull();
});
