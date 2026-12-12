import { FISCHWAGEN as G } from '../shared/fischwagen-geometry';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

const IVORY = 0xe7e2ca;
const IRON = 0x7f7c68;
const THICK = 0.075;
const E = G.halfWidth;
const roofZ = (y: number) => G.eaves + G.rise * (1 - (y / 1.47) ** 2);
const roofY = Array.from({ length: 13 }, (_, i) => -1.47 + i * 0.245);

export function fischwagenSides(side: number) {
  const edges = [
    G.bodyRear,
    ...G.hatchX.flatMap((x) => [x - G.hatchWidth / 2, x + G.hatchWidth / 2]),
    G.bodyFront,
  ];
  const y = side * (E - THICK / 2) - THICK / 2;
  return [
    ...edges
      .slice(0, -1)
      .flatMap((x, i) => sidePanel(x, edges[i + 1], y, i % 2 !== 0)),
    ...[G.bodyRear, G.partition, 0.86, G.bodyFront - 0.05].map((x) =>
      box(x, side * E - 0.025, G.floor, 0.055, 0.05, G.eaves - G.floor, IRON),
    ),
    ...[G.floor, G.eaves - 0.075].map((z) =>
      box(
        G.bodyRear,
        side * E - 0.04,
        z,
        G.bodyFront - G.bodyRear,
        0.08,
        0.075,
        IVORY,
      ),
    ),
    ...machineryDoor(side),
    ...G.hatchX.flatMap((x) => hatchFrame(x, side)),
  ];
}

function sidePanel(x: number, end: number, y: number, opening: boolean) {
  const z = G.hatchFloor + G.hatchHeight;
  const wall = (bottom: number, top: number) =>
    box(x, y, bottom, end - x, THICK, top - bottom, IVORY, 'coachPaint');
  return opening
    ? [wall(G.floor, G.hatchFloor), wall(z, G.eaves)]
    : [wall(G.floor, G.eaves)];
}

function machineryDoor(side: number) {
  const y = side * (E + 0.032) - 0.022,
    x = -3.88;
  return [
    box(x - 0.05, y, G.floor + 0.05, 0.93, 0.044, 2.06, IRON),
    box(
      x,
      side * (E + 0.061) - 0.02,
      G.floor + 0.11,
      0.83,
      0.04,
      1.94,
      IVORY,
      'coachPaint',
    ),
    ...machineryWindow(x, side),
    box(x + 0.7, side * (E + 0.11) - 0.025, 2.14, 0.11, 0.05, 0.036, IRON),
    box(
      x - 0.06,
      side * 1.45 - 0.13,
      0.75,
      0.95,
      0.26,
      0.07,
      0x47443a,
      'timber',
    ),
  ];
}

function machineryWindow(x: number, side: number) {
  return [
    box(
      x + 0.15,
      side * (E + 0.088) - 0.014,
      2.46,
      0.53,
      0.028,
      0.54,
      0x404a4a,
    ),
    ...[0.19, 0.3, 0.41, 0.52, 0.63].map((dx) =>
      box(x + dx, side * (E + 0.106) - 0.012, 2.47, 0.026, 0.024, 0.52, IRON),
    ),
  ];
}

function hatchFrame(x: number, side: number) {
  const y = side * (E + 0.018) - 0.028;
  const a = x - G.hatchWidth / 2,
    b = G.hatchFloor,
    w = G.hatchWidth,
    h = G.hatchHeight;
  return [
    ...[b - 0.035, b + h].map((z) =>
      box(a - 0.045, y, z, w + 0.09, 0.056, 0.045, IRON),
    ),
    ...[a - 0.045, a + w].map((px) => box(px, y, b, 0.045, 0.056, h, IRON)),
  ];
}

export function fischwagenHatch(x: number, side: number, openSide: number) {
  const left = x - G.hatchWidth / 2,
    right = x + G.hatchWidth / 2;
  const top = G.hatchFloor + G.hatchHeight;
  const y = side * (E - 0.012);
  const tipped = side === openSide;
  const tipY = tipped ? y - side * G.hatchHeight : y;
  const tipZ = tipped ? top : G.hatchFloor;
  const points = [
    point(left, y, top),
    point(right, y, top),
    point(right, tipY, tipZ),
    point(left, tipY, tipZ),
  ];
  return [
    surface(points, IVORY, 'coachPaint'),
    surface([...points].reverse(), IVORY, 'coachPaint'),
    tube(points[2], points[3], 0.021, IRON),
  ];
}

export function fischwagenRoof() {
  const a = G.bodyRear - 0.085,
    b = G.bodyFront + 0.085;
  return [
    ...roofY.slice(0, -1).map((y, i) => {
      const t = roofY[i + 1];
      return surface(
        [
          point(a, y, roofZ(y)),
          point(b, y, roofZ(y)),
          point(b, t, roofZ(t)),
          point(a, t, roofZ(t)),
        ],
        IVORY,
        'coachRoof',
      );
    }),
    ...[-3.4, -0.75, 2.65].flatMap((x) => [
      tube(point(x, 0, roofZ(0)), point(x, 0, roofZ(0) + 0.13), 0.068, IRON),
      tube(
        point(x, 0, roofZ(0) + 0.13),
        point(x, 0, roofZ(0) + 0.16),
        0.115,
        IRON,
      ),
    ]),
  ];
}

export function fischwagenEnd(x: number, side: number) {
  const contour = [
    point(x, -E, G.eaves),
    point(x, E, G.eaves),
    ...roofY
      .filter((y) => Math.abs(y) < E)
      .reverse()
      .map((y) => point(x, y, roofZ(y))),
  ];
  return [
    box(
      x - 0.045,
      -E,
      G.floor,
      0.09,
      2 * E,
      G.eaves - G.floor,
      IVORY,
      'coachPaint',
    ),
    surface(side < 0 ? contour : [...contour].reverse(), IVORY, 'coachPaint'),
    ...[-1.11, 1.11].map((y) =>
      box(x + side * 0.05 - 0.025, y, G.floor, 0.05, 0.06, 2.19, IRON),
    ),
  ];
}
