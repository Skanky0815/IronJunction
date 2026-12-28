import { point } from './modular/assembly';
import { box } from './platform-primitives';
import { ccWindow } from './cc-window';
import { ccPart, sax3322Green } from './cc-spec';
import type { CcCell } from './cc-spec';

export function ccDoor(c: CcCell, side: number) {
  const hinge = point(c.x - 0.34, side * 1.473, 1.47);
  const shapes = doorShapes(c, side).map((s) => ({
    ...s,
    from: point(s.from.x - hinge.x, s.from.y - hinge.y, s.from.z - hinge.z),
  }));
  const sax = c.color === sax3322Green;
  if (sax)
    shapes.push(
      box(0.21, side * 0.024 - 0.012, 0.2, 0.26, 0.024, 0.25, 0x151814),
    );
  return {
    ...ccPart('door:' + side + ':' + c.index, shapes, hinge),
    drive: 'ccDoor:' + side + ':' + c.index,
    anchors: {
      hinge: point(),
      handle: point(0.63, side * 0.037, 0.58),
      class: point(0.34, side * (sax ? 0.038 : 0.047), sax ? 0.325 : 0.54),
    },
  };
}
function doorShapes(c: CcCell, side: number) {
  const y = side * 1.4 - 0.045;
  return [
    box(c.x - 0.34, y, 1.47, 0.68, 0.09, 0.62, c.color, 'coachPaint'),
    box(
      c.x - 0.33,
      side * 1.473 - 0.015,
      1.54,
      0.66,
      0.025,
      0.43,
      c.color,
      'coachPaint',
    ),
    box(c.x - 0.34, y, 3.03, 0.68, 0.09, 0.04, c.color, 'coachPaint'),
    ...[-0.34, 0.24].map((dx) =>
      box(c.x + dx, y, 2.09, 0.1, 0.09, 0.94, c.color, 'coachPaint'),
    ),
    ...ccWindow(c.x - 0.24, side, 0.48, false),
    ...windowTrim(c.x, side),
    box(c.x + 0.22, side * 1.51 - 0.015, 2.05, 0.14, 0.03, 0.027, 0xb8a375),
  ];
}
function windowTrim(x: number, side: number) {
  const y = side * 1.466 - 0.012,
    color = 0xc9ae61;
  return [
    ...[-0.265, 0.24].map((dx) =>
      box(x + dx, y, 2.09, 0.025, 0.024, 0.94, color),
    ),
    ...[2.075, 3.03].map((z) =>
      box(x - 0.265, y, z, 0.53, 0.024, 0.025, color),
    ),
  ];
}
