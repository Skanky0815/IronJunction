import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T3, t3Part } from './t3-spec';

export function t3CabBoxes() {
  return [-1, 1].map((side) =>
    t3Part(`under-cab-box:${side}`, [
      box(-3.57, side * 1.13 - 0.18, 0.99, 1.15, 0.36, 0.355, T3.red),
      ...boxSupports(side),
      tube(
        point(-3.53, side * 1.315, 1.305),
        point(-2.46, side * 1.315, 1.305),
        0.012,
        T3.darkRed,
      ),
      ...[-3.48, -2.51].flatMap((x) =>
        [1.06, 1.28].map((z) =>
          tube(
            point(x, side * 1.305, z),
            point(x, side * 1.322, z),
            0.011,
            T3.darkRed,
          ),
        ),
      ),
    ]),
  );
}

function boxSupports(side: number) {
  return [-3.4, -2.57].map((x) =>
    box(
      x,
      Math.min(side * 0.61, side * 1.27),
      1.16,
      0.065,
      0.66,
      0.08,
      T3.darkRed,
    ),
  );
}
