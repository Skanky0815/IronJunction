import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { citySand } from '../shared/t11-geometry';
import { line } from './coupled-motion';
import { t11SmokeboxDoor } from './t11-smokebox-door';
const g = cityLayouts.t51;
const z = 2.19;
const axis = (x: number) => p(x, 0, z);
function stack() {
  const at = (h: number) => p(g.chimney, 0, h);
  return t11Part('chimney', [
    tube(at(2.74), at(2.88), 0.29, c.black),
    tube(at(2.88), at(3.21), 0.183, c.black),
    tube(at(3.17), at(3.215), 0.21, c.black),
    ...Array.from({ length: 10 }, (_, i) =>
      tube(
        at(3.21 + i * 0.089),
        at(3.3 + i * 0.089),
        0.183 + i * 0.006,
        c.black,
      ),
    ),
    tube(at(4.09), at(g.height), 0.258, c.black),
  ]);
}
function fittings() {
  const at = (h: number) => p(2.1, 0, h);
  const x = citySand.t51.x;
  return [
    stack(),
    t11Part('steam-dome', [
      tube(at(2.69), at(3.38), 0.39, c.green),
      ...[0.388, 0.37, 0.325, 0.25].map((r, i) =>
        tube(at(3.38 + i * 0.04), at(3.42 + i * 0.04), r, c.green),
      ),
    ]),
    t11Part('sand-box', [box(x - 0.295, -0.3, 2.7, 0.59, 0.6, 0.44, c.green)]),
    t11Part(
      'safety-valves',
      [-1.85, -1.7].flatMap((a) => [
        tube(p(a, 0, 2.73), p(a, 0, 3.32), 0.041, c.black),
        tube(p(a, 0, 3.29), p(a, 0, 3.35), 0.065, c.brass),
      ]),
    ),
  ];
}
function pipes(s: number) {
  const at = (x: number, y: number, h: number) => p(x, s * y, h);
  return t11Part('steam-pipes:' + s, [
    ...supply(s),
    ...[0.48, 1.62].flatMap((x) =>
      line(
        [at(1.05, 0.29, 2.93), at(1.05, 0.66, 2.5), at(x, 0.81, 1.41)],
        c.green,
        0.021,
      ),
    ),
    ...line(
      [
        at(-2.1, 0.56, 2.75),
        at(2.11, 0.56, 2.75),
        at(2.2, 0.56, 2.66),
        at(2.2, 0.56, 2.29),
      ],
      c.green,
      0.021,
    ),
    ...[-1.57, -0.62, 0.45, 1.72].map((x) =>
      tube(at(x, 0.33, 2.67), at(x, 0.56, 2.75), 0.019, c.green),
    ),
  ]);
}
export function berlinBoiler() {
  return [
    ...fittings(),
    ...[-1, 1].map(pipes),
    t11Part('boiler', [
      tube(axis(-2.26), axis(2.09), 0.605, c.green),
      ...[-1.3, -0.24, 0.75, 2.04].map((x) =>
        tube(axis(x), axis(x + 0.041), 0.619, c.greenLight),
      ),
    ]),
    t11Part('smokebox', [
      tube(axis(2.09), axis(3.96), 0.63, c.black),
      box(2.44, -0.45, 1.39, 1.46, 0.9, 0.42, c.black),
      tube(axis(3.92), axis(3.98), 0.65, c.black),
    ]),
    t11Part('smokebox-door', t11SmokeboxDoor(), p(-0.52, 0, z - c.boilerZ)),
    t11Part('air-pump', [
      tube(p(3.56, 0.75, 1.41), p(3.56, 0.75, 2.02), 0.126, c.black),
      tube(p(3.56, 0.75, 1.61), p(3.56, 0.75, 1.94), 0.159, c.black),
      tube(p(3.56, 0.75, 1.98), p(3.56, 0.51, 1.98), 0.044, c.black),
    ]),
  ];
}
function supply(s: number) {
  const at = (x: number, y: number, h: number) => p(x, s * y, h);
  return [0, 0.21].flatMap((dx) =>
    line(
      [
        at(3.07 + dx, 0.55, 2.23),
        at(3.02 + dx, 0.74, 2.11),
        at(2.87 + dx, 0.87, 2.01),
        at(2.33 + dx, 1.08, 1.71),
        at(2.24 + dx, 1.12, 1.55),
        at(2.24 + dx, 1.12, 1.4),
      ],
      c.black,
      0.062,
    ),
  );
}
