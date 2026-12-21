import { paintedInside } from './cab-interior';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';

export function t11CabDoor(side: number) {
  const y = side * 1.235,
    width = T11.doorFront - T11.doorRear;
  return t11Part(`cab-door:${side}`, [
    ...paintedInside(
      [
        box(
          T11.doorRear,
          y - 0.04,
          T11.cabFloorZ,
          width,
          0.08,
          2.67 - T11.cabFloorZ,
          T11.green,
        ),
      ],
      side > 0 ? 'yMin' : 'yMax',
    ),
    ...doorTrim(side),
    tube(
      point(T11.doorFront - 0.18, y + side * 0.075, 2.54),
      point(T11.doorFront - 0.06, y + side * 0.075, 2.54),
      0.018,
      T11.green,
    ),
    ...[2.02, 2.5].map((z) =>
      box(T11.doorRear - 0.015, y - 0.055, z, 0.045, 0.11, 0.075, T11.black),
    ),
  ]);
}

function doorTrim(side: number) {
  const y = side * 1.235;
  return [
    ...[T11.doorRear + 0.025, T11.doorFront - 0.025].map((x) =>
      tube(
        point(x, y + side * 0.045, T11.cabFloorZ + 0.025),
        point(x, y + side * 0.045, 2.65),
        0.012,
        T11.greenLight,
      ),
    ),
    tube(
      point(T11.doorRear + 0.02, y + side * 0.045, 2.65),
      point(T11.doorFront - 0.02, y + side * 0.045, 2.65),
      0.012,
      T11.greenLight,
    ),
  ];
}
