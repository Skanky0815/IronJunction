import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { PW3 } from './pw3-spec';
import { glazed, WAGON_GLASS } from './wagon-glass';

export function pw3Window(
  x: number,
  side: number,
  width: number,
  bottom: number,
  top: number,
  door = false,
) {
  return [
    glazed(
      box(
        x,
        side * 1.44 - 0.015,
        bottom,
        width,
        0.03,
        top - bottom,
        WAGON_GLASS,
      ),
    ),
    ...windowFrame(x, side, width, bottom, top, door),
    ...(!door && x > PW3.cabEnd ? windowBars(x, side, width, bottom, top) : []),
  ];
}
function windowFrame(
  x: number,
  side: number,
  width: number,
  bottom: number,
  top: number,
  door: boolean,
) {
  const y = side * 1.47 - 0.015,
    color = door ? 0xb19a56 : PW3.trim;
  return [
    ...[x - 0.035, x + width].map((at) =>
      box(at, y, bottom - 0.035, 0.035, 0.03, top - bottom + 0.07, color),
    ),
    ...[bottom - 0.035, top].map((z) =>
      box(x - 0.035, y, z, width + 0.07, 0.03, 0.035, color),
    ),
  ];
}
function windowBars(
  x: number,
  side: number,
  width: number,
  bottom: number,
  top: number,
) {
  return Array.from({ length: 7 }, (_, i) =>
    tube(
      point(x + ((i + 1) * width) / 8, side * 1.49, bottom),
      point(x + ((i + 1) * width) / 8, side * 1.49, top),
      0.012,
      PW3.iron,
    ),
  );
}
export function pw3SideDetails(side: number) {
  const y = side * 1.47;
  return [
    ...[-5.85, -4.65, -3.55, -2.65, -1.8, -0.5, 1.7, 2.6, 3.8, 4.65, 5.82].map(
      (x) =>
        box(
          x,
          y - 0.016,
          1.32,
          0.032,
          0.032,
          x < -2.65 ? 2.66 : 2.01,
          PW3.trim,
        ),
    ),

    ...slidingRails(side),
    ...pw3SideHandrails(side),
    ...[-4.55, -2.5, -0.4, 1.8, 3.65, 4.55].map((x) =>
      box(x - 0.025, y - 0.035, 2.04, 0.05, 0.07, 0.08, PW3.iron),
    ),
  ];
}
export function pw3SlidingDoor(side: number) {
  const y = side * 1.51;
  return [
    box(-0.15, y - 0.022, 1.4, 1.8, 0.044, 1.86, PW3.paint, 'coachPaint'),
    ...[-0.15, 1.61].map((x) =>
      box(x, y + side * 0.025 - 0.02, 1.4, 0.04, 0.04, 1.86, PW3.trim),
    ),
    ...[1.4, 3.23].map((z) =>
      box(-0.15, y - 0.025, z, 1.8, 0.05, 0.04, PW3.trim),
    ),
    tube(
      point(1.38, side * 1.63, 1.75),
      point(1.38, side * 1.63, 2.32),
      0.025,
      PW3.iron,
    ),
    tube(
      point(-0.12, side * 1.64, 2.08),
      point(1.62, side * 1.64, 2.08),
      0.018,
      PW3.iron,
    ),
    box(1.27, side * 1.6 - 0.05, 2.2, 0.22, 0.1, 0.1, PW3.iron),
    ...[0.05, 1.38].map((x) =>
      box(x, side * 1.55 - 0.04, 3.18, 0.12, 0.08, 0.16, PW3.iron),
    ),
  ];
}

function slidingRails(side: number) {
  return [
    tube(
      point(-2.15, side * 1.59, 3.28),
      point(1.85, side * 1.59, 3.28),
      0.024,
      PW3.iron,
    ),
    tube(
      point(-2.15, side * 1.58, 1.38),
      point(1.85, side * 1.58, 1.38),
      0.021,
      PW3.iron,
    ),
  ];
}

export function pw3SideHandrails(
  side: number,
  ranges = [
    [-4.68, -0.22],
    [1.72, 4.62],
  ],
  color = PW3.iron,
) {
  return [
    ...ranges.map(([a, b]) =>
      tube(
        point(a, side * 1.52, 2.08),
        point(b, side * 1.52, 2.08),
        0.018,
        color,
      ),
    ),
  ];
}
