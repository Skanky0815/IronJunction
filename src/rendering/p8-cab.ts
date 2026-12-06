import { g81Cab } from './g81-cab';
import { g81CabLining } from './g81-tender-lining';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { p8Component } from './p8-components';
import { P8, p8Part } from './p8-spec';
function cabPoint(p: ReturnType<typeof point>) {
  const x =
    p.x >= -1.74
      ? p.x
      : p.x <= -2.3
        ? p.x + 0.36
        : -1.74 + ((p.x + 1.74) * 0.2) / 0.56;
  return point(
    -0.25 + ((x + 0.25) * 1.8) / 2.05 - P8.cabShortening,
    p.y,
    p.z + 0.2,
  );
}
export function p8Cab() {
  const parts = g81Cab().filter((p) => p.id !== 'g81:cab-lining');
  return [
    ...p8Component(parts, cabPoint),
    ...p8Component([p8Part('cab-lining', g81CabLining())], cabPoint),
    p8Part('cab-roof-vent', [
      box(
        -1.59 - P8.cabShortening / 2,
        -0.37,
        3.955,
        0.64,
        0.74,
        0.085,
        P8.black,
      ),
    ]),
    ...p8Component([p8Part('cab-steps', steps())], entrancePoint),
    ...p8Component([p8Part('cab-access', access())], entrancePoint),
    ...p8Component([p8Part('cab-controls', controls())], (p) =>
      point(p.x - P8.cabShortening, p.y, p.z),
    ),
  ];
}
function steps() {
  return [-1, 1].flatMap((s) => [
    ...[0.52, 0.85, 1.18].map((z) =>
      box(-2.18, s * 1.3 - 0.16, z, 0.45, 0.32, 0.045, P8.red),
    ),
    ...[-2.13, -1.79].map((x) =>
      tube(point(x, s * 1.3, 0.47), point(x, s * 1.3, 1.46), 0.022, P8.red),
    ),
  ]);
}
function access() {
  return [-1, 1].flatMap((s) => [
    tube(
      point(-2.07, s * 1.3, 1.48),
      point(-2.07, s * 1.3, 2.7),
      0.022,
      P8.green,
    ),
    tube(
      point(-1.74, s * 1.33, 2.51),
      point(-1.58, s * 1.33, 2.51),
      0.018,
      P8.greenLight,
    ),
    ...[1.87, 2.43].map((z) =>
      box(-2.045, s * 1.27 - 0.04, z, 0.065, 0.08, 0.07, P8.black),
    ),
    box(-2.035, s * 1.26 - 0.035, 1.48, 0.55, 0.07, 1.18, P8.green),
  ]);
}
function controls() {
  return [
    tube(point(-0.59, 0.54, 2.4), point(-0.59, 0.54, 2.72), 0.04, P8.brass),
    tube(point(-0.62, -0.44, 2.61), point(-0.62, -0.44, 2.83), 0.11, P8.black),
    box(-0.6, -0.35, 1.65, 0.07, 0.7, 0.39, P8.darkRed),
    ...[-1, 1].map((s) =>
      box(-1.56, s * 0.93 - 0.12, 1.94, 0.34, 0.24, 0.07, P8.black),
    ),
  ];
}

const entrancePoint = (p: ReturnType<typeof point>) => point(p.x, p.y, p.z);
