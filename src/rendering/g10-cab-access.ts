import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { wagonPart } from './goods-wagon-primitives';

import { firstStep, shift } from '../shared/wagon-stairs';
export { cabStairStand as g10StairStand } from '../shared/wagon-stairs';
export function g10CabAccess() {
  return accessParts().map((part) => ({ ...part, origin: point(shift) }));
}
function accessParts() {
  return [
    wagonPart('brake-platform', [
      box(4, -1.4, 1.2, 1.1, 2.8, 0.1, 0x4c5041),
      ...[-1, 1].flatMap((side) =>
        [4.06, 5.04].map((x) =>
          tube(
            point(x, side * 0.62, 1.3),
            point(x, side * 0.62, 2.1),
            0.035,
            0x3e4638,
          ),
        ),
      ),
    ]),
    ...[-1, 1].map((side) => wagonPart(`cab-ladder:${side}`, ladder(side))),
  ];
}
function ladder(side: number) {
  return [
    ...[4.47, 5.02].map((x) =>
      tube(
        point(x, side * 1.35, 1.3),
        point(x, side * 0.73, 2.22),
        0.03,
        0x343d33,
      ),
    ),
    ...Array.from({ length: 4 }, (_, i) =>
      box(
        firstStep.x,
        side * (firstStep.y - i * 0.17) - 0.1,
        firstStep.z + i * 0.275,
        firstStep.width,
        0.2,
        firstStep.thickness,
        0x4c5546,
      ),
    ),
    ...handrails(side),
  ];
}

function handrails(side: number) {
  const path = [
    point(4.47, side * 0.73, 3.48),
    point(4.47, side * 1.53, 1.85),
    point(4.47, side * 1.53, 1.4),
    point(4.47, side * 1.38, 1.3),
  ];
  return [
    ...path.slice(1).map((p, i) => tube(path[i], p, 0.022, 0x343d33)),
    tube(
      point(5.02, side * 0.73, 2.92),
      point(5.02, side * 1.35, 2.0),
      0.022,
      0x343d33,
    ),
    tube(
      point(5.02, side * 1.35, 1.3),
      point(5.02, side * 1.35, 2.0),
      0.022,
      0x343d33,
    ),
  ];
}
