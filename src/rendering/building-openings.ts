import type { MaterialKind } from './modular/assembly';
import { point } from './modular/assembly';
import { box, frontFace } from './platform-primitives';

const PAINT = 0xe7e2ce;
export function buildingWindow(
  width: number,
  height: number,
  sill: number,
  glass: MaterialKind = 'windowGlass',
) {
  return [
    ...windowRecess(width, height, sill, glass),
    ...windowFrame(width, height, sill),
    ...windowMasonry(width, height, sill),
  ];
}

function windowRecess(
  width: number,
  height: number,
  sill: number,
  glass: MaterialKind,
) {
  return [
    box(
      -width / 2 - 0.1,
      0,
      sill - 0.08,
      width + 0.2,
      0.02,
      height + 0.17,
      0x4c4237,
    ),
    box(-width / 2, 0.025, sill, width, 0.018, height, 0x526f6c, glass),
    windowReflection(width, height, sill, glass),
  ];
}

function windowReflection(
  width: number,
  height: number,
  sill: number,
  glass: MaterialKind,
) {
  const pane = { x: -width / 2 + 0.04, w: width / 2 - 0.1, h: height * 0.58 };
  return {
    ...frontFace(pane.x, 0.05, sill + 0.06, pane.w, 0.008, pane.h, 0x73918a),
    material: glass,
    glowAt: point(0, 0.043, sill + height / 2),
  };
}

const frameBar = (x: number, z: number, w: number, h: number) =>
  box(x, 0.075, z, w, 0.07, h, PAINT, 'stationPaint');

function windowFrame(width: number, height: number, sill: number) {
  return [
    ...[-width / 2 - 0.04, width / 2 - 0.04].map((x) =>
      frameBar(x, sill - 0.03, 0.08, height + 0.06),
    ),
    ...[sill - 0.04, sill + height - 0.04].map((z) =>
      frameBar(-width / 2, z, width, 0.08),
    ),
    frameBar(-0.027, sill, 0.054, height),
    frameBar(-width / 2, sill + height * 0.68, width, 0.045),
  ];
}

function windowMasonry(width: number, height: number, sill: number) {
  return [
    box(
      -width / 2 - 0.15,
      -0.02,
      sill - 0.14,
      width + 0.3,
      0.29,
      0.09,
      0xb9ad92,
      'platformStone',
    ),
    box(
      -width / 2 - 0.15,
      0.01,
      sill + height + 0.07,
      width + 0.3,
      0.1,
      0.15,
      0xa97758,
      'hutBrick',
    ),
  ];
}

export function buildingDoor() {
  return [
    box(-0.54, 0, 0.37, 1.08, 0.025, 2.2, 0x393e33),
    box(-0.45, 0.03, 0.4, 0.9, 0.07, 2.08, 0x3e5547, 'platformGreenWood'),
    ...[-0.53, 0.45].map((x) =>
      box(x, 0.025, 0.39, 0.08, 0.13, 2.19, PAINT, 'stationPaint'),
    ),
    box(-0.53, 0.025, 2.5, 1.06, 0.13, 0.08, PAINT, 'stationPaint'),
    box(-0.34, 0.105, 1.48, 0.68, 0.015, 0.79, 0x68837a),
    box(-0.023, 0.125, 1.48, 0.046, 0.04, 0.79, PAINT, 'stationPaint'),
    box(-0.34, 0.125, 1.99, 0.68, 0.04, 0.04, PAINT, 'stationPaint'),
    ...[0.57, 0.99].map((z) =>
      box(-0.33, 0.105, z, 0.66, 0.025, 0.32, 0x334a3d, 'platformGreenWood'),
    ),
    box(0.28, 0.16, 1.3, 0.14, 0.035, 0.025, 0xb6a77a),
    box(-0.63, -0.03, 0.3, 1.26, 0.32, 0.1, 0xa99d84, 'platformStone'),
  ];
}

export function buildingNameBoard(width: number, z: number, height = 0.34) {
  return [
    box(
      -width / 2 - 0.035,
      0,
      z - 0.025,
      width + 0.07,
      0.07,
      height + 0.05,
      0x4b5148,
    ),
    box(-width / 2, 0.075, z, width, 0.015, height, 0xf0edde),
    ...[-1, 1].map((side) =>
      box(
        side * (width / 2 - 0.07),
        0.094,
        z + 0.15,
        0.025,
        0.006,
        0.025,
        0x777768,
      ),
    ),
  ];
}
