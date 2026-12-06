import { describe, expect, it } from 'vitest';
import { assemblyFaces, tubeSides } from '../../src/rendering/modular/mesh';
import { point } from '../../src/rendering/modular/assembly';
import { tube } from '../../src/rendering/platform-primitives';

function facesOf(radius: number) {
  return assemblyFaces([
    {
      id: 'probe',
      origin: point(),
      position: point(),
      angle: 0,
      shapes: [tube(point(0, 0, 0), point(1, 0, 0), radius, 0x808080)],
    } as never,
  ]);
}

describe('tube sides by radius', () => {
  it('rounds tiny tubes coarsely and boilers finely', () => {
    expect([0.009, 0.022, 0.055, 0.2, 0.81].map(tubeSides)).toEqual([
      6, 8, 12, 16, 32,
    ]);
  });

  it('closes every tube with two caps around its sides', () => {
    for (const radius of [0.009, 0.81]) {
      const faces = facesOf(radius);
      expect(faces).toHaveLength(tubeSides(radius) + 2);
      const caps = faces.filter((f) => f.points.length > 4);
      expect(caps.every((f) => f.points.length === tubeSides(radius))).toBe(
        true,
      );
    }
  });
});
