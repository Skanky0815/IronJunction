import { box } from './platform-primitives';
import { TOILET_SITE } from './settlement-layout';
import { ABORT } from './village-outbuildings';

export function stationWalkShapes() {
  const left = TOILET_SITE.x - ABORT.width / 2 - 5,
    width = ABORT.width + 10;
  return [
    box(534.5, 315.5, 0.02, 69.5, 2.5, 0.1, 0xa1a8a6, 'townPaving'),
    box(534.5, 315.5, 0.02, 69.5, 0.14, 0.14, 0x69716e, 'townPaving'),
    box(558, 318, 0.02, 22, 11, 0.1, 0xa1a8a6, 'townPaving'),
    box(558, 329, 0.02, 22, 0.14, 0.14, 0x69716e, 'townPaving'),
    box(
      left,
      318,
      0.02,
      width,
      TOILET_SITE.y + ABORT.depth / 2 + 2.5 - 318,
      0.1,
      0xa1a8a6,
      'townPaving',
    ),
  ];
}
