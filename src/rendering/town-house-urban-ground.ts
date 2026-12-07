import { point } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { URBAN_BLOCKS } from './town-house-urban-blocks';

export function urbanGroundShapes() {
  return [
    ...URBAN_BLOCKS.flatMap(blockGround),
    ...URBAN_BLOCKS.flatMap(cornerPaving),
    ...[
      [487.1, 99.7, 163.8, 7],
      [487.1, 166.5, 183.9, 7],
      [565.5, 106.7, 7, 59.8],
      [487.1, 106.7, 7, 59.8],
      [643.9, 106.7, 7, 59.8],
      [664, 173.5, 7, 51.5],
      [489.1, 264.5, 5, 30],
      [643.9, 264.5, 5, 35.5],
      [489.1, 289.5, 76.4, 5],
      [572.5, 289.5, 233.5, 5],
      [699.1, 264.5, 7, 35.5],
      [648.9, 259.5, 157.1, 5],
      [800.7, 231, 5.3, 69],
      [672, 219, 134, 12],
    ].map(([x, y, w, d]) => box(x, y, 0.008, w, d, 0.012, 0x8e8d80, 'paving')),
  ];
}
function blockGround(b: (typeof URBAN_BLOCKS)[number]) {
  const w = b.width,
    h = b.height,
    p = 0xa1a8a6,
    c = 0x69716e;
  return [
    box(b.left - 2.5, b.top - 2.5, 0.02, w + 5, 2.5, 0.1, p, 'townPaving'),
    box(b.left - 2.5, b.top + h, 0.02, w + 5, 2.5, 0.1, p, 'townPaving'),
    box(b.left - 2.5, b.top, 0.02, 2.5, h, 0.1, p, 'townPaving'),
    box(b.left + w, b.top, 0.02, 2.5, h, 0.1, p, 'townPaving'),
    box(b.left - 2.5, b.top - 2.5, 0.02, w + 5, 0.14, 0.14, c, 'townPaving'),
    box(
      b.left - 2.5,
      b.top + h + 2.36,
      0.02,
      w + 5,
      0.14,
      0.14,
      c,
      'townPaving',
    ),
    box(b.left - 2.5, b.top, 0.02, 0.14, h, 0.14, c, 'townPaving'),
    box(b.left + w + 2.36, b.top, 0.02, 0.14, h, 0.14, c, 'townPaving'),
  ];
}

function cornerPaving(b: (typeof URBAN_BLOCKS)[number]) {
  return [
    [b.left, b.top, 1, 1],
    [b.left + b.width, b.top, -1, 1],
    [b.left, b.top + b.height, 1, -1],
    [b.left + b.width, b.top + b.height, -1, -1],
  ].map(([x, y, sx, sy]) =>
    surface(
      [
        point(x, y, 0.12),
        point(x + sx * 1.8, y, 0.12),
        point(x, y + sy * 1.8, 0.12),
      ],
      0xa1a8a6,
      'townPaving',
    ),
  );
}
