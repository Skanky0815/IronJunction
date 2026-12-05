import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G81, g81Part } from './g81-spec';
import { tiltT11Part } from './t11-hinge';
export const G81_SAND_BOXES = [2.05, 4.7];
export const g81SandHinge = (index: number) =>
  point(G81_SAND_BOXES[index] + 0.39, 0, 3.76);
export const g81SandFill = (index: number) =>
  point(G81_SAND_BOXES[index], 0, 3.765);
export function g81SandLids(opening = 0) {
  return G81_SAND_BOXES.map((_, i) =>
    tiltT11Part(
      g81Part(
        `sand-lid:${i}`,
        [
          box(-0.78, -0.39, 0, 0.78, 0.78, 0.045, G81.green),
          tube(point(-0.5, 0, 0.07), point(-0.28, 0, 0.07), 0.018, G81.green),
        ],
        'engine',
        g81SandHinge(i),
      ),
      'y',
      Math.max(0, Math.min(1, opening)) * 1.35,
    ),
  );
}
