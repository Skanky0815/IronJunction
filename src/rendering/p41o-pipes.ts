import { point as p } from './modular/assembly';
import { tube } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { line } from './s3-frame';
export function passengerPipes(s: number) {
  const y = s * 0.747;
  return g3Part('pipes:' + s, [
    ...handrail(y),
    ...[0.13, 1.31, 2.07, 3.45, 4.24, 5.26].map((x) =>
      tube(p(x, s * 0.48, 2.66), p(x, y, x > 4.3 ? 2.76 : 2.7), 0.017, c.black),
    ),
    ...line(
      [
        [-0.32, 2.44],
        [3.6, 2.44],
        [3.81, 2.25],
        [3.81, 1.54],
      ],
      s * 0.76,
      c.black,
      0.022,
    ),
    ...sandPipes(s),
  ]);
}
function sandPipes(s: number) {
  return [
    tube(p(2.62, s * 0.3, 3.07), p(2.62, s * 0.74, 2.66), 0.025, c.greenLight),
    ...line(
      [
        [2.62, 2.66],
        [2.62, 1.96],
        [2.86, 1.51],
      ],
      s * 0.74,
      c.greenLight,
      0.025,
    ),
    ...line(
      [
        [2.86, 1.51],
        [2.86, 0.52],
        [2.37, 0.09],
      ],
      s * 0.74,
      c.red,
      0.025,
    ),
  ];
}
function handrail(y: number) {
  return line(
    [
      [-0.32, 2.7],
      [4.28, 2.7],
      [4.42, 2.76],
      [5.36, 2.76],
    ],
    y,
    c.black,
    0.019,
  );
}
