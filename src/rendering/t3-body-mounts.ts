import { box } from './platform-primitives';
import { T3, t3Part } from './t3-spec';

export function t3BodyMounts() {
  return [
    t3Part('body-platform', [
      box(-3.48, -1.3, 1.25, 3.68, 2.6, 0.15, T3.black),
      ...[-1, 1].map((side) =>
        box(-2.42, side * 1.23 - 0.055, 1.2, 2.62, 0.11, 0.2, T3.green),
      ),
      ...[-3.3, -1.65, 0.05].map((x) =>
        box(x, -1.29, 1.15, 0.1, 2.58, 0.16, T3.darkRed),
      ),
    ]),
    t3Part('frame-crown', [
      ...[-1, 1].map((side) =>
        box(
          T3.frameRear,
          side * 0.6 - 0.065,
          1.2,
          T3.frameFront - T3.frameRear,
          0.13,
          0.115,
          T3.darkRed,
        ),
      ),
    ]),
    t3Part('firebox-seat', [
      box(-1.96, -0.56, 1.36, 0.62, 1.12, 0.36, T3.green),
    ]),
  ];
}
