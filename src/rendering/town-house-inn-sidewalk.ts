import { INN_SITE } from './settlement-layout';
import { ESTATE } from './worker-estate-layout';
import { box } from './platform-primitives';

export function innSidewalkShapes() {
  const front = INN_SITE.x + INN_SITE.depth / 2,
    back = front - INN_SITE.depth;
  const top = INN_SITE.y - ESTATE.width / 2,
    bottom = top + ESTATE.width;
  const left = back - 2.5,
    width = INN_SITE.depth + 5,
    p = 0xa1a8a6,
    c = 0x69716e;
  return [
    box(left, top - 2.5, 0.02, width, 2.5, 0.1, p, 'townPaving'),
    box(left, bottom, 0.02, width, 2.5, 0.1, p, 'townPaving'),
    box(left, top, 0.02, 2.5, ESTATE.width, 0.1, p, 'townPaving'),
    box(front, top, 0.02, 2.5, ESTATE.width, 0.1, p, 'townPaving'),
    box(left, top - 2.5, 0.02, width, 0.14, 0.14, c, 'townPaving'),
    box(
      front + 2.36,
      top - 2.5,
      0.02,
      0.14,
      ESTATE.width + 5,
      0.14,
      c,
      'townPaving',
    ),
  ];
}
