import { t8CoalInlet } from '../shared/t11-geometry';
import { point as p, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { tiltT11Part } from './t11-hinge';
import { t11Opening } from './t11-motion';
import { T11, t11Part } from './t11-spec';

const sides = [-1, 1];
function hinge(s: number) {
  const { x, y, z } = t8CoalInlet(s);
  return p(x - 0.44, y, z - 0.035);
}
export function t8Anchors(anchors: Record<string, Vec3>) {
  delete anchors['crew:bunker-rear'];
  delete anchors['coal:fill'];
  delete anchors['hatch:coal'];
  for (const s of sides) {
    anchors['coal:fill:' + s] = t8CoalInlet(s);
    anchors['hatch:coal:' + s] = hinge(s);
  }
  return anchors;
}
export function t8CoalBoxes() {
  return sides.map((s) =>
    t11Part(
      'coal-bunker:' + s,
      [
        box(0, -0.27, -0.026, 0.88, 0.54, 0.018, 0x30352b, 'coal'),
        ...sides.flatMap((k) => [
          box(0, k * 0.26 - 0.013, -0.027, 0.88, 0.026, 0.027, T11.green),
          box(k < 0 ? 0 : 0.854, -0.25, -0.027, 0.026, 0.5, 0.027, T11.green),
        ]),
      ],
      hinge(s),
    ),
  );
}
export function t8CoalLids(opening: number) {
  return sides.map((s) =>
    tiltT11Part(
      t11Part(
        'hatch:coal:' + s,
        [
          box(0, -0.275, 0, 0.88, 0.55, 0.035, T11.green),
          tube(p(0.78, -0.1, 0.048), p(0.78, 0.1, 0.048), 0.016, T11.green),
        ],
        hinge(s),
      ),
      'y',
      -t11Opening(opening) * 1.35,
    ),
  );
}
