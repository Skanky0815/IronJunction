import { PW3_ENTRY_X } from '../shared/baggage-steps';
import { box, surface, tube } from './platform-primitives';
import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { PW3, pw3Part } from './pw3-spec';
import { glazed, WAGON_GLASS } from './wagon-glass';

const doorY = (side: number) => side * 1.49;
const face = (points: Vec3[], side: number, color: number) =>
  surface(side > 0 ? [...points].reverse() : points, color, 'coachPaint');
export { PW3_ENTRY_X };
export function pw3EntryDoors() {
  return [-1, 1].flatMap((side) =>
    PW3_ENTRY_X.map((x, i) =>
      pw3Part(`entry-door:${side}:${i}`, [
        ...doorPanel(x, side),
        ...doorGlass(x, side),
        ...doorHardware(x, side),
      ]),
    ),
  );
}
function doorPanel(x: number, side: number) {
  const a = point(x, doorY(side), 1.35),
    b = point(x + 0.94, doorY(side), 1.35);
  const c = point(x + 0.94, doorY(side), 3.3),
    d = point(x, doorY(side), 3.3);
  const outline = [a, b, c, d],
    y = side * 1.445;
  return [
    ...doorLeaf(x, side),
    face([point(x, y, 1.35), point(x, y, 3.3), d, a], side, PW3.trim),
    face(
      [b, c, point(x + 0.94, y, 3.3), point(x + 0.94, y, 1.35)],
      side,
      PW3.trim,
    ),
    ...outline.map((p, i) =>
      tube(p, outline[(i + 1) % outline.length], 0.019, PW3.trim),
    ),
  ];
}
function doorLeaf(x: number, side: number) {
  const y = doorY(side),
    rect = (x0: number, x1: number, z0: number, z1: number) =>
      face(
        [
          point(x0, y, z0),
          point(x1, y, z0),
          point(x1, y, z1),
          point(x0, y, z1),
        ],
        side,
        PW3.paint,
      );
  return [
    rect(x, x + 0.21, 1.35, 3.3),
    rect(x + 0.73, x + 0.94, 1.35, 3.3),
    rect(x + 0.21, x + 0.73, 1.35, 1.98),
    rect(x + 0.21, x + 0.73, 2.97, 3.3),
  ];
}
function doorGlass(x: number, side: number) {
  const corners = [
    point(x + 0.21, doorY(side) + side * 0.014, 1.98),
    point(x + 0.73, doorY(side) + side * 0.014, 1.98),
    point(x + 0.73, doorY(side) + side * 0.014, 2.97),
    point(x + 0.21, doorY(side) + side * 0.014, 2.97),
  ];
  return [
    glazed(surface(side > 0 ? [...corners].reverse() : corners, WAGON_GLASS)),
    ...corners.map((p, i) =>
      tube(p, corners[(i + 1) % corners.length], 0.015, 0xb19a56),
    ),
  ];
}
function doorHardware(x: number, side: number) {
  return [
    box(
      x + 0.71,
      doorY(side) + side * 0.035 - 0.015,
      1.87,
      0.14,
      0.03,
      0.025,
      0xaa9670,
    ),
    tube(
      point(x - 0.08, side * 1.56, 1.4),
      point(x - 0.08, side * 1.56, 2.15),
      0.018,
      PW3.iron,
    ),
  ];
}
