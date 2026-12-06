import { p8Component } from './p8-components';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { P8, p8Part } from './p8-spec';
export function p8Equipment() {
  return [
    p8Part('front-apron', apron()),
    ...p8Component(
      [p8Part('right-air-pump', pump(P8.axles[1] + P8.radius, 1))],
      (p) => point(p.x, p.y, p.z - 0.485),
    ),
    p8Part('left-feed-pump', pump(P8.axles[1], -1)),
    p8Part('reservoirs', reservoirs()),
    p8Part('under-running-board-tank', redTank()),
    p8Part('pipework', pipes()),
    p8Part('handrail-supports', supports()),
    p8Part('valves-whistle', valves()),
    p8Part('cab-roof-rivets', roofRivets()),
    p8Part('boiler-plates', plaques()),
  ];
}
function apron() {
  return [
    box(8.12 + P8.frontExtension, -1.35, 1.18, 0.025, 2.7, 0.41, P8.black),
    box(
      7.87 + P8.frontExtension,
      -1.35,
      1.18,
      P8.front + 0.08 - (7.87 + P8.frontExtension),
      2.7,
      0.025,
      P8.black,
    ),
    box(7.87 + P8.frontExtension, -1.25, 1.59, 0.27, 2.5, 0.025, P8.black),
    box(7.87 + P8.frontExtension, -1.25, 1.61, 0.025, 2.5, 0.2, P8.black),
    ...[-1, 1].map((s) =>
      box(
        P8.smokeboxRear,
        s * 1.2 - 0.13,
        1.785,
        7.89 + P8.frontExtension - P8.smokeboxRear,
        0.26,
        0.025,
        P8.black,
      ),
    ),
    ...frontSteps(),
  ];
}
function frontSteps() {
  return [-1, 1].flatMap((s) => [
    box(
      8.33 + P8.frontExtension,
      s * 1.28 - 0.16,
      0.58,
      0.33,
      0.32,
      0.035,
      P8.red,
    ),
    tube(
      point(8.5 + P8.frontExtension, s * 1.25, 0.58),
      point(8.5 + P8.frontExtension, s * 1.25, 1.12),
      0.022,
      P8.red,
    ),
    tube(
      point(8.31 + P8.frontExtension, s * 1.13, 1.22),
      point(8.31 + P8.frontExtension, s * 1.13, 1.91),
      0.022,
      P8.green,
    ),
  ]);
}
function pump(x: number, s: number) {
  return [
    tube(point(x, s * 0.94, 1.82), point(x, s * 0.94, 2.19), 0.13, P8.black),
    tube(point(x, s * 0.94, 2.25), point(x, s * 0.94, 2.68), 0.16, P8.black),
    tube(point(x, s * 0.94, 2.15), point(x, s * 0.94, 2.3), 0.045, P8.steel),
    ...[1.82, 2.19, 2.25, 2.68].map((z) =>
      tube(point(x, s * 0.94, z), point(x, s * 0.94, z + 0.04), 0.17, P8.black),
    ),
    tube(
      point(x, s * 0.94, 2.71),
      point(x - 0.15, s * 0.87, 3.02),
      0.026,
      P8.black,
    ),
  ];
}
function reservoirs() {
  const front = P8.smokeboxRear - 0.18,
    rear = front - 2.1;
  return [
    tube(point(rear, -0.99, 2.04), point(front, -0.99, 2.04), 0.16, P8.green),
    ...[rear + 0.22, front - 0.25].map((x) =>
      tube(
        point(x, -0.99, 2.04),
        point(x + 0.05, -0.99, 2.04),
        0.174,
        P8.black,
      ),
    ),
    ...[-1, 1].map((s) =>
      tube(
        point(-1.6, s * 0.85, 0.96),
        point(-0.65, s * 0.85, 0.96),
        0.18,
        P8.red,
      ),
    ),
  ];
}
function pipes() {
  return [-1, 1].flatMap((s) => [
    ...sandPipe(3.1, s),
    tube(
      point(-0.21, s * 0.91, 2.53),
      point(5.1, s * 0.91, 2.53),
      0.029,
      P8.green,
    ),
    tube(
      point(5.1, s * 0.91, 2.53),
      point(5.45, s * 0.86, 2.8),
      0.029,
      P8.green,
    ),
  ]);
}
function sandPipe(x: number, s: number) {
  return [
    tube(
      point(x, s * 0.34, 3.6),
      point(x + 0.12, s * 0.87, 2.65),
      0.022,
      P8.green,
    ),
    tube(
      point(x + 0.12, s * 0.87, 2.65),
      point(x + 0.3, s * 0.87, 1.84),
      0.022,
      P8.green,
    ),
    tube(
      point(x + 0.3, s * 0.87, 1.84),
      point(x + 0.47, s * 0.72, 0.55),
      0.019,
      P8.green,
    ),
  ];
}
function supports() {
  return [-1, 1].flatMap((s) =>
    [P8.cabFront + 0.12, 0.2, 1.8, 3.8, 5.7, 7.6].map((x) =>
      tube(point(x, s * 0.71, 3.12), point(x, s * 0.8, 3.15), 0.024, P8.green),
    ),
  );
}
function valves() {
  return [
    ...[-0.04, 0.14].flatMap((x) => [
      tube(point(x, 0.14, 3.5), point(x, 0.14, 4), 0.037, P8.brass),
      tube(point(x, 0.14, 3.97), point(x + 0.1, 0.14, 3.97), 0.045, P8.brass),
    ]),
    tube(point(-0.1, -0.36, 3.48), point(-0.1, -0.36, 3.75), 0.065, P8.green),
  ];
}
function roofRivets() {
  return [-1, 1].flatMap((s) =>
    Array.from({ length: 17 }, (_, i) =>
      tube(
        point(-2.51 + i * 0.12, s * 1.25, 3.733),
        point(-2.51 + i * 0.12, s * 1.25, 3.75),
        0.012,
        P8.black,
      ),
    ),
  );
}
function plaques() {
  return [-1, 1].flatMap((s) => [
    box(7.03, s * 0.815 - 0.008, 2.79, 0.54, 0.016, 0.23, P8.brass),
    box(7.055, s * 0.83 - 0.008, 2.812, 0.49, 0.016, 0.185, P8.black),
    box(-1.28, s * 1.31 - 0.008, 1.95, 0.35, 0.016, 0.13, P8.black),
  ]);
}

function redTank() {
  return [
    tube(point(0.05, 1.04, 1.43), point(0.75, 1.04, 1.43), 0.18, P8.red),
    ...[0.15, 0.61].flatMap((x) => [
      tube(
        point(x, 1.04, 1.43),
        point(x + 0.04, 1.04, 1.43),
        0.193,
        P8.darkRed,
      ),
      box(x, 0.98, 1.6, 0.05, 0.12, 0.14, P8.red),
    ]),
  ];
}
