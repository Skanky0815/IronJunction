import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G3 } from './g3-spec';

const Y = 1.3;

export function g3Ladder(
  x: number,
  s: number,
  width: number,
  treads: number[],
  top: number,
) {
  const y = s * Y;
  return [
    ...treads.map((z) => box(x, y - 0.1, z, width, 0.2, 0.04, G3.red)),
    ...[x + 0.03, x + width - 0.03].flatMap((px) => [
      tube(point(px, y, treads[0] - 0.04), point(px, y, top), 0.022, G3.red),
      tube(point(px, s * (Y - 0.18), top), point(px, y, top), 0.022, G3.red),
    ]),
  ];
}

export function g3ShuntingStep(x: number, s: number) {
  const y = s * Y,
    mid = x + 0.17,
    tread = 0.55,
    mount = 0.82;
  return [
    box(x, y - 0.12, tread, 0.34, 0.24, 0.04, G3.red),
    tube(point(mid, y, tread), point(mid, y, mount), 0.024, G3.red),
    tube(point(mid, s * 1.08, mount), point(mid, y, mount), 0.024, G3.red),
  ];
}
