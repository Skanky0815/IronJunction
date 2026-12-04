import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { t11Wheel } from './t11-wheel';
import { T11, t11Part } from './t11-spec';

export function t11RunningGear(rotation = 0) {
  return [
    ...t11WheelParts(rotation),
    ...T11.axles.map((x) =>
      t11Part(`axle:${x}`, [
        tube(point(x, -0.86, 0.75), point(x, 0.86, 0.75), 0.085, T11.darkRed),
      ]),
    ),
    ...[-1, 1].map((s) => t11Part(`suspension:${s}`, suspension(s))),
    ...[-1, 1].map((s) => t11Part(`axle-guides:${s}`, axleGuides(s))),
    t11Part('leading-truck', [
      box(2.5, -0.43, 0.61, 1.4, 0.86, 0.16, T11.darkRed),
      tube(point(2.3, 0, 0.64), point(3.55, 0, 0.5), 0.07, T11.red),
    ]),
  ];
}
function suspension(side: number) {
  return T11.axles.flatMap((x) => [
    box(x - 0.19, side * 0.62 - 0.12, 0.66, 0.38, 0.24, 0.31, T11.darkRed),
    ...Array.from({ length: 4 }, (_, i) =>
      box(
        x - 0.45 + i * 0.07,
        side * 0.62 - 0.07,
        1.13 + i * 0.045,
        0.9 - i * 0.14,
        0.14,
        0.035,
        T11.black,
      ),
    ),
    ...[-0.42, 0.42].map((dx) =>
      tube(
        point(x + dx, side * 0.62, 0.79),
        point(x + dx, side * 0.62, 1.29),
        0.025,
        T11.red,
      ),
    ),
    box(x - 0.53, side * 0.79 - 0.07, 0.54, 0.1, 0.14, 0.3, T11.black),
  ]);
}

function axleGuides(side: number) {
  return T11.axles.flatMap((x) => [
    ...[-0.24, 0.24].map((dx) =>
      box(x + dx - 0.035, side * 0.6 - 0.07, 0.7, 0.07, 0.14, 0.87, T11.red),
    ),
    ...[-0.33, 0.33].map((dx) =>
      tube(
        point(x + dx, side * 0.62, 1.29),
        point(x + dx, side * 0.62, 1.6),
        0.022,
        T11.red,
      ),
    ),
  ]);
}

export function t11WheelParts(rotation: number, movingOnly = false) {
  return [
    ...T11.axles.flatMap((x) =>
      [-1, 1].flatMap((s) =>
        t11Wheel(x, T11.radius, s, true, rotation, !movingOnly),
      ),
    ),
    ...[-1, 1].flatMap((s) =>
      t11Wheel(
        T11.leadingAxle,
        T11.leadingRadius,
        s,
        false,
        (rotation * T11.radius) / T11.leadingRadius,
        !movingOnly,
      ),
    ),
  ];
}
