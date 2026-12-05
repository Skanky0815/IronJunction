import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { ccPart, ccDimensions } from './cc-spec';

import type { CcVariant } from './cc-spec';
export function ccRearAccess(variant: CcVariant = 'cc') {
  const x = -ccDimensions(variant).halfBody,
    black = 0x252a27;
  return ccPart('rear-access', [
    box(x - 0.34, -0.58, 1.76, 0.36, 1.16, 0.06, black),
    ...[-1, 1].flatMap((side) => [
      ...[1.13, 1.44].flatMap((z) => [
        box(x - 0.26, side * 0.86 - 0.215, z, 0.28, 0.43, 0.05, black),
        tube(
          point(x, side * 0.86, z - 0.15),
          point(x - 0.23, side * 0.86, z),
          0.021,
          black,
        ),
      ]),
      tube(
        point(x, side * 0.43, 1.48),
        point(x - 0.29, side * 0.43, 1.76),
        0.022,
        black,
      ),
      tube(
        point(x - 0.03, side * 1.12, 1.5),
        point(x - 0.03, side * 1.12, 2.35),
        0.018,
        black,
      ),
    ]),
  ]);
}
