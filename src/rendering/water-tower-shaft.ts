import { box } from './platform-primitives';
import { buildingDoor } from './building-openings';
import { shedWindow } from './engine-shed-walls';
import {
  WATER_TOWER,
  TOWER_BRICK,
  TOWER_STONE,
  faceWidth,
} from './water-tower-layout';

const brick = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
) => box(x, y, z, w, d, h, TOWER_BRICK, 'hutBrick');

export function towerShaftFace(width: number, windows: boolean) {
  return [
    ...shaftWall(width),
    ...(windows
      ? [3.4, 7.3].flatMap((sill) => shedWindow(0.8, 1.7, sill))
      : []),
  ];
}

export function towerDoorFace(width: number) {
  return [
    ...shaftWall(width),
    ...buildingDoor().map((s) =>
      s.kind === 'box' ? { ...s, from: { ...s.from, z: s.from.z + 0.33 } } : s,
    ),
    ...shedWindow(0.8, 1.7, 7.3),
    ...doorSteps(),
  ];
}

function doorSteps() {
  return [0, 1, 2].map((i) =>
    box(
      -0.8,
      0,
      i * 0.233,
      1.6,
      0.96 - i * 0.32,
      0.233,
      TOWER_STONE,
      'platformStone',
    ),
  );
}

function shaftWall(width: number) {
  const { plinth, shaftTop } = WATER_TOWER,
    outer = width + 2 * 0.09 * Math.tan(Math.PI / 8);
  return [
    brick(-width / 2, -0.6, plinth, width, 0.6, shaftTop - plinth),
    box(-outer / 2, -0.6, 0, outer, 0.69, plinth, TOWER_STONE, 'platformStone'),
    box(
      -outer / 2,
      0.02,
      plinth - 0.06,
      outer,
      0.1,
      0.08,
      TOWER_STONE,
      'platformStone',
    ),
    ...[-1, 1].map((side) =>
      brick(
        side * (width / 2 - 0.32) - 0.16 + side * 0.16,
        0,
        plinth,
        0.32,
        0.07,
        shaftTop - plinth - 0.8,
      ),
    ),
    brick(-width / 2, 0, 5.1, width, 0.06, 0.22),
  ];
}

export function towerCornice(apothem: number) {
  const { shaftTop, housingApothem, housingBottom } = WATER_TOWER,
    steps = 4,
    reach = housingApothem - apothem;
  return Array.from({ length: steps }, (_, i) => {
    const out = (reach * (i + 1)) / steps,
      w = faceWidth(apothem + out),
      z = shaftTop - 0.9 + (i * (housingBottom - shaftTop + 0.9)) / steps;
    return brick(
      -w / 2,
      -0.6,
      z,
      w,
      0.6 + out,
      (housingBottom - shaftTop + 0.9) / steps,
    );
  });
}
