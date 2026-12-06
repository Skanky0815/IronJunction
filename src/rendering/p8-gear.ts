import { p8Component } from './p8-components';
import { p8RunningGear } from './p8-running-gear';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { P8, p8Part } from './p8-spec';
export function p8Gear(rotation = 0) {
  return [
    ...p8RunningGear(rotation),
    ...p8Component(
      [-1, 1].map((s) => p8Part(`cylinders:${s}`, cylinders(s))),
      (p) => point(p.x + P8.gearShift, p.y, p.z),
    ),
  ];
}
function cylinders(s: number) {
  return [
    tube(
      point(5.2, s * 1.13, 1.02),
      point(6.27, s * 1.13, 1.02),
      0.34,
      P8.green,
    ),
    ...[5.2, 6.24].map((x) =>
      tube(
        point(x, s * 1.13, 1.02),
        point(x + 0.045, s * 1.13, 1.02),
        0.36,
        P8.black,
      ),
    ),
    box(5.22, s * 1.13 - 0.27, 1.23, 1.03, 0.54, 0.51, P8.green),
    box(5.18, s * 1.13 - 0.3, 1.74, 1.13, 0.6, 0.025, P8.black),
    ...cylinderLining(s),
    tube(
      point(6.27, s * 1.13, 1.02),
      point(6.85, s * 1.13, 1.02),
      0.065,
      P8.black,
    ),
    tube(point(5.7, s * 1.13, 1.67), point(5.7, s * 0.6, 2.18), 0.09, P8.black),
  ];
}
function cylinderLining(s: number) {
  const y = s * 1.405 - 0.005;
  return [
    ...[5.3, 6.15].map((x) => box(x, y, 1.29, 0.016, 0.01, 0.39, P8.lining)),
    ...[1.29, 1.664].map((z) => box(5.3, y, z, 0.866, 0.01, 0.016, P8.lining)),
  ];
}
