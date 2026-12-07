import { point } from './modular/assembly';
import type { MaterialKind, Part } from './modular/assembly';
import { box, surface } from './platform-primitives';

const TIMBER = 0x433d32;
const face = (
  x: number,
  z: number,
  w: number,
  h: number,
  color = TIMBER,
  y = 0.012,
  material?: MaterialKind,
) =>
  surface(
    [
      point(x, y, z),
      point(x + w, y, z),
      point(x + w, y, z + h),
      point(x, y, z + h),
    ],
    color,
    material,
  );
const beam = (x: number, z: number, end: number, top: number) =>
  surface(
    [
      point(x - 0.065, 0.018, z),
      point(x + 0.065, 0.018, z),
      point(end + 0.065, 0.018, top),
      point(end - 0.065, 0.018, top),
    ],
    TIMBER,
    'hutTimber',
  );

export function keeperFacades(): Part[] {
  return [
    ...[-1, 1].map((side) =>
      facade(
        `side:${side}`,
        point(0, side * 1.756),
        side < 0 ? Math.PI : 0,
        sideWall(),
      ),
    ),
    ...[-1, 1].map((side) =>
      facade(
        `gable:${side}`,
        point(side * 2.006, 0),
        (-side * Math.PI) / 2,
        endWall(side < 0),
      ),
    ),
  ];
}

function facade(
  id: string,
  origin: Part['origin'],
  yaw: number,
  shapes: Part['shapes'],
): Part {
  return { id: `keeper:${id}`, origin, yaw, shapes };
}

function sideWall(): Part['shapes'] {
  return [
    ...[0.2, 0.91, 1.79, 2.68].map((z) => face(-2, z, 4, 0.12)),
    ...[-1.94, -0.73, 0.73, 1.82].map((x) => face(x, 0.18, 0.12, 2.62)),
    beam(-1.78, 0.3, -1.25, 2.69),
    beam(1.25, 0.3, 1.78, 2.69),
    ...windowShapes(),
  ];
}

function endWall(door: boolean): Part['shapes'] {
  return [
    ...[0.2, 0.91, 1.79, 2.68].map((z) => face(-1.75, z, 3.5, 0.12)),
    ...[-1.75, -0.57, 0.45, 1.63].map((x) => face(x, 0.18, 0.12, 2.62)),
    ...[-1, 1].flatMap((side) => [
      beam(side * 1.5, 0.3, side * 1.05, 1.78),
      beam(side * 1.05, 1.9, side * 1.5, 2.68),
    ]),
    face(-0.06, 2.8, 0.12, 1.02),
    beam(-1.75, 2.8, 0, 3.85),
    beam(1.75, 2.8, 0, 3.85),
    ...(door ? doorShapes() : []),
  ];
}

function windowShapes(): Part['shapes'] {
  return [
    face(-0.54, 1.01, 1.08, 1.42, 0x252f2c, 0.022),
    face(-0.46, 1.1, 0.92, 1.24, 0x59726d, 0.025, 'litGlass'),
    ...[-0.52, 0.46].map((x) =>
      box(x, 0.028, 1.04, 0.06, 0.055, 1.35, 0xe1dfcf, 'stationPaint'),
    ),
    ...[1.04, 2.33].map((z) =>
      box(-0.52, 0.028, z, 1.04, 0.055, 0.06, 0xe1dfcf, 'stationPaint'),
    ),
    face(-0.015, 1.1, 0.03, 1.23, 0xe1dfcf, 0.086),
    face(-0.46, 1.92, 0.92, 0.03, 0xe1dfcf, 0.086),
    box(-0.59, 0.025, 0.97, 1.18, 0.15, 0.06, 0x716756, 'platformStone'),
  ];
}

function doorShapes(): Part['shapes'] {
  return [
    box(-0.46, 0.02, 0.19, 0.92, 0.055, 2.1, 0x66503b, 'hutTimber'),
    face(-0.35, 1.42, 0.7, 0.72, 0x63756d, 0.08, 'litGlass'),
    face(-0.015, 1.42, 0.03, 0.72, TIMBER, 0.09),
    face(-0.35, 1.9, 0.7, 0.03, TIMBER, 0.09),
    ...[-0.26, 0, 0.26].map((x) => face(x, 0.27, 0.012, 1.1, 0x443d32, 0.08)),
    face(0.27, 1.17, 0.1, 0.025, 0xb9ac85, 0.09),
  ];
}
