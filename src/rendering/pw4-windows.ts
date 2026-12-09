import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { PW4 as P } from './pw4-spec';
import { glazed } from './wagon-glass';
export function pw4Window(
  x: number,
  side: number,
  width: number,
  bars = true,
  brass = false,
) {
  const y = side * 1.465;
  return [
    glazed(box(x - width / 2, y - 0.015, 2.12, width, 0.03, 0.96, P.glass)),
    ...windowFrame(x, y, width, brass ? 0xb9a367 : P.trim),
    ...(bars ? windowBars(x, y, width, side) : []),
  ];
}
function windowFrame(x: number, y: number, width: number, color: number) {
  return [
    ...[-1, 1].map((e) =>
      box(
        x + (e * width) / 2 - 0.025,
        y - 0.035,
        2.12,
        0.05,
        0.07,
        0.96,
        color,
      ),
    ),
    ...[2.12, 3.08].map((z) =>
      box(
        x - width / 2 - 0.025,
        y - 0.035,
        z - 0.025,
        width + 0.05,
        0.07,
        0.05,
        color,
      ),
    ),
  ];
}
function windowBars(x: number, y: number, width: number, side: number) {
  return Array.from({ length: 7 }, (_, i) => {
    const at = x - width / 2 + 0.07 + (i * (width - 0.14)) / 6;
    return tube(
      point(at, y + side * 0.045, 2.145),
      point(at, y + side * 0.045, 3.055),
      0.025,
      0xadb3a6,
    );
  });
}
export function pw4WindowBay(
  start: number,
  end: number,
  side: number,
  x: number,
  width: number,
  bars = true,
) {
  const y = side * 1.4 - 0.045;
  return [
    wall(start, end, y, P.floor, 2.12),
    wall(start, end, y, 3.08, P.eaves),
    wall(start, x - width / 2, y, 2.12, 3.08),
    wall(x + width / 2, end, y, 2.12, 3.08),
    ...pw4Window(x, side, width, bars, !bars),
  ];
}
function wall(a: number, b: number, y: number, z: number, top: number) {
  return box(a, y, z, b - a, 0.09, top - z, P.paint, 'coachPaint');
}
