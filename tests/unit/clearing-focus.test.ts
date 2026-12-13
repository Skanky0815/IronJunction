import { Matrix } from '../../src/rendering/scene';
import { expect, it, vi } from 'vitest';
import { fillClearingMask } from '../../src/rendering/clearing-focus';
import {
  copyMask,
  maskCovers,
  maskSegment,
} from '../../src/rendering/clearing-mask';
import { levelNetwork, levelState, straight } from '../../src/test-levels/kit';

it('behält das Gleisraster über Snapshots und projiziert es nach Kamerabewegungen neu', () => {
  const a = { x: 10, y: 30 },
    b = { x: 90, y: 30 };
  const network = levelNetwork({ a, b }, [
    { id: 'g', name: 'Gleis', from: 'a', to: 'b', segments: straight(a, b) },
  ]);
  const state = levelState(network, [], []);
  const matrix = new Matrix();
  const project = vi.spyOn(matrix, 'applyInverse');
  const box = { left: 0, top: 0, right: 100, bottom: 100 };
  const screen = { width: 100, height: 100 };
  const draw = () =>
    fillClearingMask(structuredClone(state), box, box, matrix, screen, network);
  draw();
  const first = copyMask();
  expect(project).toHaveBeenCalled();
  project.mockClear();
  maskSegment({ x: 20, y: 80 }, { x: 45, y: 80 }, box, screen);
  expect(copyMask()).not.toEqual(first);
  expect(draw()).toBe(false);
  expect(project).not.toHaveBeenCalled();
  expect(copyMask()).toEqual(first);
  matrix.ty = -30;
  expect(draw()).toBe(true);
  expect(maskCovers(a, b, screen)).toBe(false);
  expect(maskCovers({ x: 10, y: 60 }, { x: 90, y: 60 }, screen)).toBe(true);
});
