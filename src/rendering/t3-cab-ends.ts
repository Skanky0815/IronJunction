import { t3CabGables } from './t3-cab-roof';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { t3OvalWindow } from './t3-oval-window';
import { T3, t3Part } from './t3-spec';
import { paintedInside } from './cab-interior';
import { ovalSunshade } from './cab-sunshade';

export function t3CabEnds(shadeReach?: number) {
  return [T3.frameRear, -1.8].map((x, i) =>
    t3Part(`cab-wall:${i}`, [
      ...paintedInside(wallBoxes(x, i === 0), i === 0 ? 'xMax' : 'xMin'),
      ...[-1, 1].flatMap((side) => [
        ...t3OvalWindow(x + 0.035, side * 0.75, 2.91),
        ...(i === 1
          ? ovalSunshade(
              x + 0.075,
              side * 0.75,
              2.91,
              T3.green,
              undefined,
              shadeReach,
            )
          : []),
      ]),
      ...t3CabGables(x),
      ...(i === 0 ? rearDetails(x) : []),
    ]),
  );
}
function wallBoxes(x: number, rear: boolean) {
  return [
    box(x, -1.23, 1.39, 0.07, 2.46, 1.07, T3.green),
    box(x, -1.23, 3.36, 0.07, 2.46, 0.08, T3.green),
    ...[-1, 1].map((side) =>
      box(x, side * 1.17 - 0.06, 2.46, 0.07, 0.12, 0.9, T3.green),
    ),
    ...center(x, rear),
  ];
}
function center(x: number, rear: boolean) {
  if (!rear) return [box(x, -0.39, 2.46, 0.07, 0.78, 0.9, T3.green)];
  return [
    box(x, -0.39, 2.46, 0.07, 0.12, 0.9, T3.green),
    box(x, 0.27, 2.46, 0.07, 0.12, 0.9, T3.green),
    box(x, -0.27, 3.25, 0.07, 0.54, 0.11, T3.green),
    tube(
      point(x - 0.018, -0.27, 2.46),
      point(x - 0.018, 0.27, 2.46),
      0.018,
      T3.greenLight,
    ),
  ];
}
function rearDetails(x: number) {
  return [
    tube(
      point(x - 0.019, -1.21, 2.11),
      point(x - 0.019, 1.21, 2.11),
      0.014,
      T3.greenLight,
    ),
    ...[-1, 1].flatMap((side) =>
      Array.from({ length: 8 }, (_, i) =>
        tube(
          point(x - 0.02, side * 1.18, 1.47 + i * 0.22),
          point(x - 0.04, side * 1.18, 1.47 + i * 0.22),
          0.012,
          T3.greenLight,
        ),
      ),
    ),
    ...[-1, 1].map((side) =>
      tube(
        point(x - 0.04, side * 1.13, 1.39),
        point(x - 0.04, side * 1.13, 2.01),
        0.023,
        T3.black,
      ),
    ),
  ];
}
