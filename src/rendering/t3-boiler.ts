import { T3_CHIMNEY_OUTLET, T3_SAND_INLET } from '../shared/t3-geometry';
import { t3SmokeboxBase } from './t3-smokebox-base';
import { t3SmokeboxDoor } from './t3-smokebox-door';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T3, t3Part } from './t3-spec';

export function t3Boiler() {
  return [
    boiler(),
    smokebox(),
    t3Part('smokebox-door', t3SmokeboxDoor()),
    t3Part('chimney', chimney()),
    t3Part('steam-dome', dome(0.76, 0.32, 0.62)),
    t3Part('sand-box', dome(T3_SAND_INLET.x, 0.22, 0.33).slice(0, -1)),
    t3Part('safety-valve', valves()),
  ];
}
function chimney() {
  return [
    tube(point(2.46, 0, 2.65), point(2.46, 0, 2.84), 0.25, T3.black),
    ...Array.from({ length: 8 }, (_, i) =>
      tube(
        point(2.46, 0, 2.82 + i * 0.14),
        point(2.46, 0, 2.96 + i * 0.14),
        0.15 + i * 0.009,
        T3.black,
      ),
    ),
    tube(point(2.46, 0, 3.94), point(2.46, 0, 4.0), 0.231, T3.black),
    tube(point(2.46, 0, 4.001), T3_CHIMNEY_OUTLET, 0.18, T3.black),
  ];
}
function dome(x: number, radius: number, height: number) {
  return [
    tube(
      point(x, 0, 2.64),
      point(x, 0, 2.64 + height - 0.09),
      radius,
      T3.green,
    ),
    ...Array.from({ length: 4 }, (_, i) =>
      tube(
        point(x, 0, 2.64 + height - 0.09 + i * 0.025),
        point(x, 0, 2.665 + height - 0.09 + i * 0.025),
        radius * Math.sqrt(1 - (i / 4) ** 2),
        T3.green,
      ),
    ),
    tube(
      point(x, 0, 2.67 + height),
      point(x, 0, 2.76 + height),
      0.035,
      T3.black,
    ),
  ];
}
function valves() {
  return [
    ...[-1.27, -1.02].map((x) =>
      tube(point(x, 0, 2.68), point(x, 0, 3.19), 0.044, T3.brass),
    ),
    tube(point(-1.35, 0, 3.15), point(-0.94, 0, 3.15), 0.03, T3.brass),
    tube(point(1.68, 0, 2.73), point(1.68, 0, 3.09), 0.045, T3.black),
    tube(point(1.68, 0, 2.89), point(1.68, 0, 3.1), 0.135, T3.green),
  ];
}

function boiler() {
  return t3Part('boiler', [
    tube(
      point(-1.75, 0, T3.boilerZ),
      point(2.01, 0, T3.boilerZ),
      0.615,
      T3.green,
    ),
    ...[-1.28, -0.38, 0.67, 1.69].map((x) =>
      tube(
        point(x, 0, T3.boilerZ),
        point(x + 0.035, 0, T3.boilerZ),
        0.631,
        T3.greenLight,
      ),
    ),
    ...boilerHandrails(),
  ]);
}
function smokebox() {
  return t3Part('smokebox', [
    tube(point(1.98, 0, 2.12), point(2.95, 0, 2.12), 0.635, T3.black),
    ...t3SmokeboxBase(),
    ...[-1, 1].map((s) =>
      box(2.87, s * 0.46 - 0.035, 1.5, 0.16, 0.07, 0.16, T3.black),
    ),
  ]);
}

function boilerHandrails() {
  return [-1, 1].flatMap((side) => [
    tube(
      point(-1.33, side * 0.64, 2.47),
      point(1.88, side * 0.64, 2.47),
      0.022,
      T3.brass,
    ),
    ...[-1.2, -0.3, 0.65, 1.6].map((x) =>
      tube(
        point(x, side * 0.48, 2.45),
        point(x, side * 0.65, 2.47),
        0.028,
        T3.brass,
      ),
    ),
  ]);
}
