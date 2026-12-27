import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { lengthRevolve } from './g3-shapes';
import { G3 as c, g3Part } from './g3-spec';
import { line } from './s3-frame';
import { pump } from './s4-smokebox';

function shroud(s: number) {
  const curve = [
    [0.782, 2.32],
    [0.84, 2.19],
    [0.957, 2.04],
    [1.16, 1.86],
  ];
  const at = (i: number, x: number) => point(x, s * curve[i][0], curve[i][1]);
  const rear = 5.25,
    front = 6.17;
  const panel = (x: number) =>
    surface(
      [point(x, s * 0.65, 1.86), ...curve.map((_, i) => at(i, x))],
      c.green,
    );
  return [
    ...curve
      .slice(1)
      .map((_, i) =>
        surface(
          [at(i, rear), at(i, front), at(i + 1, front), at(i + 1, rear)],
          c.green,
        ),
      ),
    panel(rear),
    panel(front),
  ];
}

function side(s: number) {
  const y = s * 0.815;
  return g3Part('pipes:' + s, [
    ...shroud(s),
    ...pipes(y),
    ...line(
      [
        [-0.32, 2.15],
        [2.12, 2.15],
        [2.51, 2.13],
        [2.84, 2.04],
        [3.05, 1.91],
      ],
      s * 0.81,
      c.greenLight,
      0.044,
    ),
    ...[0.04, 1.35, 2.7, 3.98, 5.22, 6.34].map((x) =>
      tube(point(x, s * 0.49, 2.73), point(x, y, 2.78), 0.018, c.black),
    ),
    tube(point(5.2, y, 2.34), point(6.41, y, 2.34), 0.053, c.black),
    tube(
      point(5.96, s * 0.68, 2.52),
      point(5.96, s * 0.755, 2.52),
      0.056,
      c.black,
    ),
    tube(point(4.74, y, 2.16), point(4.74, s * 0.74, 2.16), 0.073, c.black),
  ]);
}
function smokeboxTop() {
  const profile: [number, number][] = [
    [5.82, 0],
    [5.83, 0.095],
    [5.85, 0.126],
    [5.89, 0.14],
    [6.38, 0.14],
    [6.43, 0.126],
    [6.46, 0.09],
    [6.47, 0],
  ];
  return g3Part('smokebox-top', [
    box(5.72, 0.32, 2.89, 0.87, 0.55, 0.035, c.black),
    ...lengthRevolve(0, 0.61, 3.06, profile, c.black),
    ...[5.89, 6.39].map((x) =>
      tube(point(x, 0.61, 3.18), point(x, 0.61, 3.29), 0.015, c.black),
    ),
    ...[5.86, 6.36].map((x) =>
      tube(point(x, 0.59, 2.73), point(x, 0.76, 2.9), 0.022, c.black),
    ),
  ]);
}
export function halleFittings() {
  return [
    side(1),
    side(-1),
    smokeboxTop(),
    { ...pump(), origin: point(0.39, 0, 0.14) },
  ];
}

function pipes(y: number) {
  return [
    ...line(
      [
        [-0.32, 2.78],
        [5.1, 2.78],
        [5.21, 2.83],
        [6.46, 2.83],
      ],
      y,
      c.black,
      0.021,
    ),
    ...line(
      [
        [-0.32, 2.66],
        [3.84, 2.66],
        [4.16, 2.58],
        [4.63, 2.58],
        [4.74, 2.49],
        [4.74, 2.16],
      ],
      y,
      c.black,
      0.023,
    ),
  ];
}
