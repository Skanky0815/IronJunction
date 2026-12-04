import { expect, it } from 'vitest';
import { roofOrder } from '../../src/rendering/compartment-coach-roof-order';
import { point } from '../../src/rendering/modular/assembly';
import type { Face } from '../../src/rendering/modular/mesh';

it('splits a crossing wall around a roof without losing area or changing its material', () => {
  const wall: Face = {
    points: [point(-2, 0, 0), point(2, 0, 0), point(2, 0, 4), point(-2, 0, 4)],
    normal: point(0, -1),
    color: 0x788b68,
    alpha: 1,
    underlay: false,
    light: 0.8,
    depth: 2,
    material: 'coachPaint',
  };
  const roof: Face = {
    ...wall,
    normal: point(0, 0, 1),
    material: 'coachRoof',
    points: [
      point(-3, -1, 2),
      point(3, -1, 2),
      point(3, 1, 2),
      point(-3, 1, 2),
    ],
  };
  const faces = roofOrder([wall, roof], [roof], (f) => f);
  expect(faces).toHaveLength(3);
  expect(faces[1]).toBe(roof);
  expect(faces[0].points.every((p) => p.z <= 2)).toBe(true);
  expect(faces[2].points.every((p) => p.z >= 2)).toBe(true);
  const fragments = faces.filter((f) => f.material === 'coachPaint');
  const area = fragments.reduce(
    (total, f) =>
      total +
      Math.abs(
        f.points.reduce((sum, p, i) => {
          const next = f.points[(i + 1) % f.points.length];
          return sum + p.x * next.z - next.x * p.z;
        }, 0),
      ) /
        2,
    0,
  );
  expect(area).toBeCloseTo(16);
  expect(
    fragments.every((f) => f.color === wall.color && f.light === wall.light),
  ).toBe(true);
});
