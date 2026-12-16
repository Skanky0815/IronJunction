import { p8SmokeboxSaddle } from './p8-smokebox-saddle';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { P8, p8Part } from './p8-spec';

const CAB_DEPTH = 0.55;
export function p8Boiler(cabFront = P8.cabFront, saddle = p8SmokeboxSaddle()) {
  return [
    ...p8BoilerSection0(cabFront, saddle),
    p8Part('smokebox-door', door()),
    ...p8BoilerSection1(),
    ...p8BoilerSection2(),
    p8Part('firebox', firebox()),
    p8Part('sand-lid', [box(2.76, -0.36, 3.82, 0.68, 0.72, 0.04, P8.green)]),
  ];
}
function firebox() {
  return [
    box(
      P8.cabFront,
      -0.7,
      1.69,
      P8.axles[1] - P8.cabFront,
      1.4,
      P8.boilerZ - 1.69,
      P8.green,
    ),
    box(
      P8.cabFront - CAB_DEPTH,
      -0.7,
      P8.cabFloorZ,
      CAB_DEPTH,
      1.4,
      P8.boilerZ - P8.cabFloorZ,
      P8.black,
    ),
  ];
}
function p8BoilerSection0(
  cabFront: number,
  saddle: ReturnType<typeof p8SmokeboxSaddle>,
) {
  return [
    p8Part('boiler', [
      tube(
        point(cabFront, 0, P8.boilerZ),
        point(P8.smokeboxRear, 0, P8.boilerZ),
        P8.boilerRadius,
        P8.green,
      ),
      tube(
        point(cabFront - CAB_DEPTH, 0, P8.boilerZ),
        point(cabFront, 0, P8.boilerZ),
        P8.boilerRadius,
        P8.black,
      ),
    ]),
    p8Part('smokebox', [
      tube(
        point(P8.smokeboxRear, 0, P8.boilerZ),
        point(8.02, 0, P8.boilerZ),
        P8.boilerRadius,
        P8.black,
      ),
      ...saddle,
    ]),
  ];
}
function p8BoilerSection1() {
  return [
    p8Part('chimney', [
      tube(point(7.43, 0, 3.39), point(7.43, 0, 3.5), 0.28, P8.black),
      tube(point(7.43, 0, 3.5), point(7.43, 0, 4.12), 0.2, P8.black),
      tube(point(7.43, 0, 4.1), point(7.43, 0, 4.16), 0.235, P8.black),
    ]),
    p8Part('steam-dome', dome(4.75)),
    ...[3.1].map((x, i) =>
      p8Part(`sand-box:${i}`, [
        box(x - 0.31, -0.33, 3.39, 0.62, 0.66, 0.43, P8.green),
      ]),
    ),
    p8Part('boiler-bands', bands()),
  ];
}
function p8BoilerSection2() {
  return [
    p8Part(
      'boiler-handrails',
      [-1, 1].flatMap((s) => [
        tube(
          point(P8.cabFront - 0.02, s * 0.8, 3.15),
          point(7.8, s * 0.8, 3.15),
          0.023,
          P8.green,
        ),
      ]),
    ),
  ];
}
function door() {
  return [...doorSection0(), ...doorSection1(), ...doorSection2()];
}
function doorSection0() {
  return [
    tube(
      point(8.02, 0, P8.boilerZ),
      point(8.075, 0, P8.boilerZ),
      0.74,
      P8.black,
    ),
    tube(
      point(8.075, 0, P8.boilerZ),
      point(8.105, 0, P8.boilerZ),
      0.65,
      P8.black,
    ),
  ];
}
function doorSection1() {
  return [
    ...Array.from({ length: 24 }, (_, i) => {
      const a = (i * Math.PI) / 12;
      return tube(
        point(8.075, Math.cos(a) * 0.72, P8.boilerZ + Math.sin(a) * 0.72),
        point(8.1, Math.cos(a) * 0.72, P8.boilerZ + Math.sin(a) * 0.72),
        0.012,
        P8.black,
      );
    }),
    tube(
      point(8.11, 0, P8.boilerZ),
      point(8.19, 0, P8.boilerZ),
      0.05,
      P8.black,
    ),
  ];
}
function doorSection2() {
  return [
    tube(
      point(8.19, -0.14, P8.boilerZ),
      point(8.19, 0.14, P8.boilerZ),
      0.02,
      P8.steel,
    ),
    ...[2.32, 2.94].map((z) => box(8.1, 0.5, z, 0.05, 0.17, 0.045, P8.black)),
  ];
}
function dome(x: number) {
  return [
    tube(point(x, 0, 3.39), point(x, 0, 3.87), 0.36, P8.green),
    ...Array.from({ length: 6 }, (_, i) =>
      tube(
        point(x, 0, 3.87 + i * 0.025),
        point(x, 0, 3.895 + i * 0.025),
        0.36 * Math.sqrt(1 - (i / 6) ** 2),
        P8.green,
      ),
    ),
  ];
}
function bands() {
  return [0.15, 1.65, 3.6, 5.85, P8.smokeboxRear - 0.04].flatMap((x) => [
    tube(
      point(x, 0, P8.boilerZ),
      point(x + 0.035, 0, P8.boilerZ),
      P8.boilerRadius + 0.012,
      P8.lining,
    ),
    tube(
      point(x + 0.01, 0, P8.boilerZ),
      point(x + 0.024, 0, P8.boilerZ),
      P8.boilerRadius + 0.016,
      P8.lining,
    ),
    ...(x <= P8.axles[1] ? fireboxBands(x) : []),
  ]);
}
function fireboxBands(x: number) {
  const bottom = P8.deckZ + 0.07;
  const top = P8.boilerZ - Math.sqrt(P8.boilerRadius ** 2 - 0.7 ** 2) + 0.02;
  return [-1, 1].flatMap((s) => [
    box(x, s * 0.706 - 0.006, bottom, 0.035, 0.012, top - bottom, P8.lining),
    box(
      x + 0.01,
      s * 0.714 - 0.003,
      bottom,
      0.014,
      0.006,
      top - bottom,
      P8.lining,
    ),
  ]);
}
