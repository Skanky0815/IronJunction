import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
import { estateMesh } from './worker-estate-mesh';
import { estateShell } from './worker-estate-shell';
import { estateRoof } from './worker-estate-roof';
import { estateDormers } from './worker-estate-dormers';
import {
  ESTATE as H,
  ESTATE_BAYS,
  estateOpenings,
  estateWall,
  estateWindow,
} from './worker-estate-layout';
import type { EstateOpening } from './worker-estate-layout';

export const INN_SIGN = {
  text: 'GASTHOF ZUM BAHNHOF',
  z: 3.62,
  height: 0.5,
  width: 9.6,
};

const parlour = (x: number): EstateOpening => ({
  x,
  z: 1.3,
  width: 1.5,
  height: 2.0,
  flowers: true,
});

function innFront(): EstateOpening[] {
  return [
    ...[-7.6, -5, -2.4, 2.4, 5, 7.6].map(parlour),
    { x: 0, z: H.base, width: 1.2, height: 2.8, door: true },
    ...ESTATE_BAYS.map((x) => estateWindow(x, 4.65)),
    ...[-6.65, 6.65].map((x) => ({ x, z: 0.22, width: 0.8, height: 0.36 })),
  ];
}

function innWalls() {
  const side = [-2.2, 2.2].flatMap((x) => [
    estateWindow(x, 1.45),
    estateWindow(x, 4.65),
  ]);
  return [
    estateWall('front', H.width, 0, H.depth / 2, 0, innFront()),
    estateWall(
      'back',
      H.width,
      0,
      -H.depth / 2,
      Math.PI,
      estateOpenings(false),
    ),
    estateWall('east', H.depth, H.width / 2, 0, -Math.PI / 2, side),
    estateWall('west', H.depth, -H.width / 2, 0, Math.PI / 2, side),
  ];
}

function innSignShapes(): Part['shapes'] {
  const { z, height, width } = INN_SIGN,
    trim = (bottom: number) =>
      box(-width / 2 - 0.06, 0, bottom, width + 0.12, 0.05, 0.06, 0xd9c79a);
  return [
    box(
      -width / 2,
      0,
      z - height / 2,
      width,
      0.07,
      height,
      0x6b2f24,
      'stationPaint',
    ),
    trim(z - height / 2 - 0.06),
    trim(z + height / 2),
  ];
}

function innSign(): Part {
  return {
    id: 'house:inn-sign',
    parent: 'house',
    origin: point(0, H.depth / 2),
    anchors: { lettering: point(0, 0.09, INN_SIGN.z) },
    shapes: innSignShapes(),
  };
}

export function villageInnParts(): Part[] {
  return estateMesh([
    {
      id: 'house',
      origin: point(),
      shapes: [],
      anchors: {
        west: point(-H.width / 2),
        east: point(H.width / 2),
        ridge: point(0, 0, H.eave + H.rise),
      },
    },
    ...estateShell(innWalls(), [0]),
    ...estateRoof(),
    ...estateDormers(),
    innSign(),
  ]);
}
