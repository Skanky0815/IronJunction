import { describe, it, expect } from 'vitest';
import {
  materialFrame,
  materialMatrix,
} from '../../src/rendering/modular/material-mapping';
import { project, transform } from '../../src/rendering/modular/assembly';
import type { PlacedPart } from '../../src/rendering/modular/assembly';

describe('material coordinates on moving construction parts', () => {
  it('keeps the same grain position on a wall through rotation and translation', () => {
    const local = [
      { x: 2, y: 0, z: 1 },
      { x: 4, y: 0, z: 1 },
      { x: 4, y: 0, z: 3 },
    ];
    for (const angle of [0, 0.7, Math.PI])
      for (const resolution of [128, 512]) {
        const part: PlacedPart = {
          id: 'wall',
          origin: { x: 0, y: 0, z: 0 },
          position: { x: 5, y: -3, z: 0.2 },
          angle,
          shapes: [],
        };
        const frame = materialFrame(local, part)!;
        const matrix = materialMatrix(frame, resolution, resolution);
        const actual = matrix.apply({ x: resolution, y: resolution / 2 });
        const expected = project(transform(local[0], part.position, angle));
        expect(actual.x).toBeCloseTo(expected.x, 8);
        expect(actual.y).toBeCloseTo(expected.y, 8);
        const end = matrix.apply({ x: 2 * resolution, y: resolution / 2 });
        const expectedEnd = project(transform(local[1], part.position, angle));
        expect(end.x).toBeCloseTo(expectedEnd.x, 8);
        expect(end.y).toBeCloseTo(expectedEnd.y, 8);
      }
  });
  it('leaves edge-on faces untextured instead of generating singular UV matrices', () => {
    const side = [
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 2, z: 0 },
      { x: 0, y: 2, z: 2 },
    ];
    const part: PlacedPart = {
      id: 'side',
      origin: { x: 0, y: 0, z: 0 },
      position: { x: 0, y: 0, z: 0 },
      angle: 0,
      shapes: [],
    };
    expect(materialFrame(side, part)).toBeNull();
    expect(materialFrame(side, { ...part, angle: Math.PI / 4 })).not.toBeNull();
  });
});
