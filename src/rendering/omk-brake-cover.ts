import { box } from './platform-primitives';
import { omkPart } from './omk-geometry';

const WOOD = 0x925c45;
export function omkBrakeCover() {
  return omkPart('hand-brake-cover', [
    box(4.28, -0.3, 2.28, 0.04, 0.6, 0.59, WOOD, 'wagonCabWood'),
    ...[-0.32, 0.28].map((y) =>
      box(4.04, y, 2.28, 0.28, 0.04, 0.59, WOOD, 'wagonCabWood'),
    ),
    ...[2.26, 2.85].map((z) =>
      box(4.04, -0.33, z, 0.3, 0.66, 0.04, 0x794e39, 'wagonCabWood'),
    ),
    ...[-0.29, 0.26].map((y) => box(4.32, y, 2.29, 0.02, 0.03, 0.55, 0x704734)),
  ]);
}
export function omkCabLowerEnd(x: number) {
  if (x < 4)
    return [box(x, -0.58, 1.77, 0.055, 1.16, 1.1, WOOD, 'wagonCabWood')];
  return [
    box(x, -0.58, 1.77, 0.055, 1.16, 0.51, WOOD, 'wagonCabWood'),
    ...[-0.58, 0.3].map((y) =>
      box(x, y, 2.28, 0.055, 0.28, 0.59, WOOD, 'wagonCabWood'),
    ),
  ];
}
