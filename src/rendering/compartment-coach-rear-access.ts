import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { coachPart } from './compartment-coach-spec';

export function coachRearAccess(
  color: number,
  x = -5.25,
  treadColor?: number,
  lowerColor = treadColor,
) {
  return coachPart('rear-access', [
    box(
      x - 0.34,
      -0.58,
      1.76,
      0.36,
      1.16,
      0.06,
      treadColor ?? color,
      'coachPaint',
    ),
    ...[-0.43, 0.43].map((y) =>
      tube(point(x, y, 1.48), point(x - 0.29, y, 1.76), 0.022, 0x252a27),
    ),
    ...[1.13, 1.44].flatMap((z) => lowerStep(x, z, lowerColor)),
  ]);
}
function lowerStep(x: number, z: number, color?: number) {
  return [
    box(
      x - 0.26,
      0.66,
      z,
      0.28,
      0.43,
      0.05,
      color ?? 0x303632,
      color === undefined ? undefined : 'coachPaint',
    ),
    tube(point(x, 0.86, z - 0.15), point(x - 0.23, 0.86, z), 0.021, 0x252a27),
  ];
}
