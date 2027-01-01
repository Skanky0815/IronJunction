import { S102 as g } from '../shared/s3-geometry';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G3 as c } from './g3-spec';
import { cabSupport } from './s10-details';

export function tenSaddle(family: string, front: number) {
  if (family !== 's102')
    return box(front - 2.43, -0.5, 1.26, 0.94, 1, 1.1, c.black);
  return box(g.cylinder.x - 0.44, -0.52, 1.74, 1.26, 1.04, 0.56, c.black);
}

export function drillingFrame(s: number) {
  const y = s * 0.55;
  const guard = g.front - 0.27;
  return [
    ...cabSupport(s),
    box(-2.08, s * 0.82 - 0.31, 1.31, 0.18, 0.62, 0.15, c.red),
    box(-2.07, y - 0.06, 1.14, 8.94, 0.12, 0.36, c.red),
    box(6.87, y - 0.06, 1.06, 2.15, 0.12, 0.19, c.red),
    box(9.02, y - 0.06, 1.06, g.front - 9.02, 0.12, 0.11, c.red),
    box(guard, s * 0.76 - 0.045, 0.11, 0.085, 0.09, 1, c.red),
    box(guard, s * 0.65 - 0.14, 1.035, 0.085, 0.28, 0.085, c.red),
    ...g.drivers.map((x) =>
      box(x - 0.18, y - 0.09, 0.8, 0.36, 0.18, 0.38, c.darkRed),
    ),
    ...g.drivers
      .slice(1)
      .flatMap((x, i) => deckBracket(s, (x + g.drivers[i]) / 2)),
    ...bogie(s),
    box(6.96, s * 0.71 - 0.27, 1.24, 0.69, 0.54, 0.58, c.black),
    box(5.08, s * 0.93 - 0.41, 1.58, 0.2, 0.82, 0.1, c.red),
    box(5.08, y - 0.06, 1.48, 0.2, 0.12, 0.11, c.red),
  ];
}

function deckBracket(s: number, x: number) {
  const y = s * 0.57;
  return [
    box(x - 0.09, y - 0.055, 1.49, 0.18, 0.11, 0.51, c.red),
    box(x - 0.09, s * 0.85 - 0.32, 1.95, 0.18, 0.64, 0.05, c.red),
    tube(p(x, y, 1.5), p(x, s * 1.1, 1.96), 0.041, c.red),
  ];
}

function bogie(s: number) {
  const [a, b] = g.leading,
    y = s * 0.51;
  return [
    box(a - 0.32, y - 0.07, 0.61, b - a + 0.64, 0.14, 0.21, c.red),
    ...g.leading.map((x) =>
      box(x - 0.17, y - 0.1, 0.38, 0.34, 0.2, 0.27, c.darkRed),
    ),
    box((a + b) / 2 - 0.19, y - 0.08, 0.8, 0.38, 0.16, 0.26, c.darkRed),
  ];
}
