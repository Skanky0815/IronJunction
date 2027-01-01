import { expect, it } from 'vitest';
import { point } from '../../src/rendering/modular/assembly';
import { quarryLoadingFrame } from '../../src/rendering/quarry-overhead-state';
import { quarryFlow } from '../../src/rendering/quarry-flow';
import { OVERHEAD_CLEARANCE } from '../../src/rendering/quarry-overhead-model';

const target = point(0.35, 0, 1.83);
it('zeigt den Schotterstrom nur beim Verladen', () => {
  for (const t of [0, 1, 11, 12])
    expect(
      quarryFlow(quarryLoadingFrame(t, 'halt'), target, true),
    ).toHaveLength(0);
  expect(
    quarryFlow(quarryLoadingFrame(4, 'halt', false), target, true),
  ).toHaveLength(0);
});
it('hält die Steine zwischen Auslauf und Ladung und vereinfacht die Fernansicht', () => {
  const frame = quarryLoadingFrame(5, 'halt');
  const stream = quarryFlow(frame, target, true);
  expect(stream.length).toBeGreaterThan(1);
  expect(stream).toEqual(quarryFlow(frame, target, true));
  for (const part of stream) {
    expect(part.position.z).toBeLessThanOrEqual(OVERHEAD_CLEARANCE);
    expect(part.position.z).toBeGreaterThanOrEqual(target.z + frame.delivered);
  }
  expect(quarryFlow(frame, target, false)).toHaveLength(1);
});
