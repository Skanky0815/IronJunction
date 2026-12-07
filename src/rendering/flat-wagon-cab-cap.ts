import { point, type Part } from './modular/assembly';
import { surface } from './platform-primitives';
import { FLAT_RED } from './flat-wagon-spec';
const roofLine = (y: number) =>
  2.94 + Math.sin(((y + 0.68) * Math.PI) / 1.36) * 0.12 - 0.003;
export function flatWagonCabCap(): Part['shapes'] {
  const ys = Array.from({ length: 9 }, (_, i) => -0.635 + (i * 1.27) / 8);
  return [
    capEnd(0.04, ys, true),
    capEnd(0.68, ys, false),
    ...ys.slice(1).map((b, i) => capTop(ys[i], b)),
    surface(
      [
        point(0.04, -0.635, 2.925),
        point(0.04, 0.635, 2.925),
        point(0.68, 0.635, 2.925),
        point(0.68, -0.635, 2.925),
      ],
      FLAT_RED,
    ),
    ...[-0.635, 0.635].map(capSide),
  ];
}
function capTop(a: number, b: number) {
  return surface(
    [
      point(0.04, a, roofLine(a)),
      point(0.68, a, roofLine(a)),
      point(0.68, b, roofLine(b)),
      point(0.04, b, roofLine(b)),
    ],
    FLAT_RED,
  );
}
function capSide(y: number) {
  const points = [
    point(0.04, y, 2.925),
    point(0.68, y, 2.925),
    point(0.68, y, roofLine(y)),
    point(0.04, y, roofLine(y)),
  ];
  return surface(y > 0 ? points.reverse() : points, FLAT_RED);
}
function capEnd(x: number, ys: number[], reverse: boolean) {
  const points = [
    point(x, ys[0], 2.925),
    point(x, ys.at(-1)!, 2.925),
    ...[...ys].reverse().map((y) => point(x, y, roofLine(y))),
  ];
  return surface(reverse ? points.reverse() : points, FLAT_RED, 'coachPaint');
}
