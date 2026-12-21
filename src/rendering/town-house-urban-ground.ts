import { point } from './modular/assembly';
import { box, surface } from './platform-primitives';
import type { Town } from '../levels/scenery';
export function urbanGroundShapes({ blocks, paving }: Town) {
  return [
    ...blocks.flatMap(blockGround),
    ...blocks.flatMap(cornerPaving),
    ...(paving?.roads ?? []).map(([x, y, w, d]) =>
      box(x, y, 0.008, w, d, 0.012, 0x8e8d80, 'paving'),
    ),
  ];
}
function blockGround(b: Town['blocks'][number]) {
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

function cornerPaving(b: Town['blocks'][number]) {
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
