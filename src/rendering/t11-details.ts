import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';

export function t11Details() {
  return [
    ...[-1, 1].map((s) => t11Part(`steam-pipes:${s}`, pipes(s))),
    t11Part('air-pump', pump(), point(0, 0, -0.06)),
    smokeboxSideBox(),
    ...[-1, 1].map((s) =>
      t11Part(`number-plate:${s}`, [
        box(-0.02, s * 1.265 - 0.012, 2.2, 0.65, 0.024, 0.29, T11.brass),
        box(0.01, s * 1.281 - 0.009, 2.225, 0.59, 0.018, 0.24, T11.black),
        box(
          T11.cabFront - 0.74,
          s * 1.268 - 0.01,
          1.84,
          0.44,
          0.02,
          0.32,
          T11.black,
        ),
      ]),
    ),
  ];
}
function pipes(side: number) {
  return [
    ...cylinderSupply(side),
    ...[1.05, 1.16, 1.27].map((yy) =>
      tube(
        point(T11.cabFront - 0.02, side * yy, T11.tankBottomZ - 0.055),
        point(T11.tankLowerStepX, side * yy, T11.tankBottomZ - 0.055),
        0.025,
        T11.green,
      ),
    ),
    ...sandPipes(side),
    ...[-1.85, -0.43, 1.1, 2.99].map((x) =>
      tube(
        point(x, side * 0.59, 2.91 + T11.boilerLift),
        point(x, side * 0.69, 2.98 + T11.boilerLift),
        0.022,
        T11.green,
      ),
    ),
  ];
}
function pump() {
  const x = 4.02,
    y = 0.94;
  return [
    box(x - 0.1, 0.53, 1.845, 0.2, 0.41, 0.07, T11.black),
    tube(point(x, y, 1.92), point(x, y, 2.43), 0.145, T11.black),
    tube(point(x, y, 2.55), point(x, y, 3.07), 0.11, T11.black),
    tube(point(x, y, 2.43), point(x, y, 2.55), 0.035, T11.black),
    ...[1.92, 2.39].map((z) =>
      tube(point(x, y, z), point(x, y, z + 0.045), 0.16, T11.black),
    ),
    ...[2.55, 3.03].map((z) =>
      tube(point(x, y, z), point(x, y, z + 0.045), 0.125, T11.black),
    ),
    tube(point(x, y, 3.1), point(x - 0.23, y, 3.1), 0.024, T11.black),
    tube(point(x - 0.23, y, 3.1), point(x - 0.23, 0.5, 3.08), 0.024, T11.black),
  ];
}

function sandPipes(side: number) {
  return T11.axles
    .slice(1)
    .map((x) =>
      tube(
        point(-0.06 + T11.sandBoxShiftX, side * 0.34, 3.54 + T11.boilerLift),
        point(x + 0.13, side * 0.78, 1.05),
        0.018,
        T11.green,
      ),
    );
}

function cylinderSupply(side: number) {
  const path = [
    point(3.43, side * 0.48, 1.5),
    point(3.43, side * 1.12, 1.5),
    point(2.84, side * 1.12, 1.5),
  ];
  return [
    ...path.slice(1).map((p, i) => tube(path[i], p, 0.065, T11.red)),
    tube(
      point(2.84, side * 1.12, 1.5),
      point(2.91, side * 1.12, 1.5),
      0.1,
      T11.darkRed,
    ),
  ];
}

function smokeboxSideBox() {
  const z = T11.deckZ + 0.09;
  return t11Part('smokebox-side-box:left', [
    box(3.3, -1.12, z, 0.94, 0.35, 0.24, T11.black),
    box(3.29, -1.13, z + 0.24, 0.96, 0.37, 0.025, T11.black),
  ]);
}
