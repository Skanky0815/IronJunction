import { it, expect } from 'vitest';
import { Sphere, Vector3 } from 'three';
import { cabBand, cabLevel } from '../../src/rendering/three/cab-detail';

it('uses the nearest edge of a model in the horizontal plane', () => {
  const band = (d: number) =>
    cabBand({ x: 10, y: 15 }, new Sphere(new Vector3(10, 15 - d, 40), 5));
  expect([55, 55.1, 155, 155.1, 405, 405.1, 855, 855.1].map(band)).toEqual([
    0,
    1,
    1,
    2,
    2,
    3,
    3,
    null,
  ]);
  expect([0, 1, 2, 3].map(cabLevel)).toEqual([2, 1, 0, 0]);
});
