import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G81 } from './g81-spec';
export function g81RightTank() {
  return [
    tube(point(-2.12, 1.02, 0.82), point(-0.65, 1.02, 0.82), 0.22, G81.red),
    ...[-2.15, -0.65].map((x) =>
      tube(
        point(x, 1.02, 0.82),
        point(x + 0.03, 1.02, 0.82),
        0.205,
        G81.darkRed,
      ),
    ),
    ...[-1.94, -0.83].flatMap((x) => [
      tube(
        point(x, 1.02, 0.82),
        point(x + 0.035, 1.02, 0.82),
        0.235,
        G81.darkRed,
      ),
      box(x - 0.025, 0.96, 1.04, 0.085, 0.12, G81.cabFloorZ - 1.04, G81.red),
    ]),
  ];
}
