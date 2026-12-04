import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { coachPart } from './compartment-coach-spec';

export function coachRearAccess(color: number) {
  return coachPart('rear-access', [
    box(-5.59, -0.58, 1.76, 0.36, 1.16, 0.06, color, 'coachPaint'),
    ...[-0.43, 0.43].map((y) =>
      tube(point(-5.25, y, 1.48), point(-5.54, y, 1.76), 0.022, 0x252a27),
    ),
    ...[1.13, 1.44].flatMap((z) => [
      box(-5.51, 0.66, z, 0.28, 0.43, 0.05, 0x303632),
      tube(
        point(-5.25, 0.86, z - 0.15),
        point(-5.48, 0.86, z),
        0.021,
        0x252a27,
      ),
    ]),
  ]);
}
