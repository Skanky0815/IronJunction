import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
export function surfaceHeater() {
  const at = (x: number) => p(x, 0, 3.54);
  return t11Part('surface-heater', [
    tube(at(0.57), at(1.81), 0.215, c.black),
    ...[0.55, 0.72, 1.58, 1.77].map((x) =>
      tube(at(x), at(x + 0.052), 0.231, c.black),
    ),
    ...[0.725, 1.585].map((x) =>
      box(x, -0.145, 3.19, 0.05, 0.29, 0.21, c.black),
    ),
    ...[-1, 1].flatMap((s) => {
      const path = [
        at(s > 0 ? 0.56 : 1.82),
        p(s > 0 ? 0.51 : 1.86, s * 0.335, 3.43),
        p(s > 0 ? 0.51 : 1.86, s * 0.62, 3.02),
        p(s > 0 ? -0.75 : 2.96, s * 0.64, 2.95),
        p(s > 0 ? -0.75 : 2.96, s * 0.63, 2.72),
      ];
      return path.slice(1).map((b, i) => tube(path[i], b, 0.034, c.black));
    }),
  ]);
}
export function lentzValves(y: number) {
  return [
    tube(p(3.66, y, 1.245), p(4.55, y, 1.245), 0.105, c.black),
    ...[3.85, 4.04, 4.24, 4.43].flatMap((x) => [
      tube(p(x, y, 1.28), p(x, y, 1.68), 0.086, c.green),
      tube(p(x, y, 1.66), p(x, y, 1.71), 0.097, c.black),
    ]),
    box(3.74, y - 0.124, 1.71, 0.8, 0.248, 0.067, c.black),
  ];
}
