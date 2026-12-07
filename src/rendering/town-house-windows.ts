import { windowArchFrame, windowArchCorners } from './town-house-window-arch';
import { cellarShapes } from './town-house-cellar';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, frontFace, surface } from './platform-primitives';
import {
  TOWN_PALETTES,
  TOWN_DOOR_COLORS,
  type TownOptions,
} from './town-house-layout';
export type TownOpening = {
  x: number;
  z: number;
  width: number;
  height: number;
  door?: boolean;
  doubleDoor?: boolean;
  cellar?: boolean;
};
export function townWindow(
  parent: string,
  id: string,
  o: TownOpening,
  spec: TownOptions,
): Part {
  return {
    id: parent + ':' + id,
    parent,
    origin: point(o.x, 0, o.z),
    anchors: { opening: point(0, 0, o.height / 2) },
    shapes: o.cellar
      ? cellarShapes(o.width, o.height, spec.cellar === 'coal')
      : o.door
        ? [
            ...doorShapes(o.width, o.height, spec, o.doubleDoor ?? false),
            ...(o.doubleDoor ? doubleDoorDetails(o.height) : []),
          ]
        : windowShapes(o.width, o.height, spec),
  };
}
function windowShapes(w: number, h: number, o: TownOptions): Part['shapes'] {
  return [
    ...glazing(w, h),
    ...frame(w, h, o.windows === 'arch'),
    ...surround(w, h, o),
  ];
}
function glazing(w: number, h: number): Part['shapes'] {
  return [
    box(-w / 2, -0.13, 0, w, 0.025, h, 0x3e5554, 'windowGlass'),
    ...[-1, 1].map((s) =>
      frontFace(
        s < 0 ? -w / 2 + 0.07 : w / 2 - 0.23,
        -0.09,
        0.09,
        0.16,
        0.001,
        h - 0.18,
        0xc9c9b8,
      ),
    ),
    frontFace(-0.027, -0.065, 0.04, 0.054, 0.001, h - 0.08, 0xe4dfcd),
    frontFace(-w / 2, -0.06, h * 0.7, w, 0.001, 0.05, 0xe4dfcd),
  ];
}
const frameBox = (x: number, z: number, w: number, h: number) =>
  box(x, -0.12, z, w, 0.18, h, 0xe4dfcd, 'stationPaint');
function frame(w: number, h: number, arched: boolean) {
  return [
    ...[-1, 1].map((s) =>
      frameBox((s * w) / 2 - 0.05, -0.04, 0.1, h + 0.08 - (arched ? 0.19 : 0)),
    ),
    ...(arched ? [0] : [0, h]).map((z) =>
      frameBox(-w / 2 - 0.05, z - 0.045, w + 0.1, 0.09),
    ),
    ...(arched ? windowArchFrame(w, h) : []),
  ];
}
const stoneBox = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  c: number,
) => box(x, y, z, w, d, h, c, 'platformStone');
function surround(w: number, h: number, o: TownOptions): Part['shapes'] {
  const c = TOWN_PALETTES[o.palette].trim;
  return [
    stoneBox(-w / 2 - 0.16, -0.05, -0.13, w + 0.32, 0.34, 0.12, c),
    ...[-1, 1].map((s) =>
      stoneBox(
        s * (w / 2 + 0.08) - 0.045,
        0.005,
        -0.02,
        0.09,
        0.09,
        h + 0.13,
        c,
      ),
    ),
    ...(o.windows === 'arch'
      ? [
          ...arch(w, h, c),
          ...windowArchCorners(w, h, TOWN_PALETTES[o.palette].wall),
        ]
      : [stoneBox(-w / 2 - 0.13, 0, h + 0.04, w + 0.26, 0.12, 0.12, c)]),
    ...(o.decor === 'ornate'
      ? pediment(w, h + (o.windows === 'arch' ? 0.34 : 0.2), c)
      : []),
  ];
}
function arch(w: number, h: number, c: number): Part['shapes'] {
  return Array.from({ length: 8 }, (_, i) => {
    const x = -w / 2 + (w * i) / 8,
      nx = x + w / 8;
    const z = (u: number) =>
      h - 0.19 + 0.19 * Math.sin(Math.PI * (u / w + 0.5));
    return surface(
      [
        point(x, 0.14, z(x)),
        point(nx, 0.14, z(nx)),
        point(nx, 0.14, z(nx) + 0.17),
        point(x, 0.14, z(x) + 0.17),
      ],
      c,
      'platformStone',
    );
  });
}
function pediment(w: number, h: number, c: number): Part['shapes'] {
  return [
    box(-w / 2 - 0.2, 0.01, h, w + 0.4, 0.22, 0.08, c, 'platformStone'),
    surface(
      [
        point(-w / 2 - 0.13, 0.18, h + 0.08),
        point(w / 2 + 0.13, 0.18, h + 0.08),
        point(0, 0.18, h + 0.36),
      ],
      c,
      'townPlaster',
    ),
  ];
}
function doorShapes(
  w: number,
  h: number,
  o: TownOptions,
  double: boolean,
): Part['shapes'] {
  const c = TOWN_PALETTES[o.palette].trim;
  return [
    box(-w / 2, -0.14, 0, w, 0.1, h, TOWN_DOOR_COLORS[o.doorColor], 'townDoor'),
    ...[-1, 1].map((s) =>
      stoneBox(
        (s * w) / 2 - (s > 0 ? 0 : 0.09),
        -0.1,
        0,
        0.09,
        0.23,
        h + 0.12,
        c,
      ),
    ),
    stoneBox(-w / 2 - 0.09, -0.1, h, w + 0.18, 0.23, 0.15, c),
    ...doorInfill(w, h, o, double),
  ];
}
function doorInfill(
  w: number,
  h: number,
  o: TownOptions,
  double: boolean,
): Part['shapes'] {
  return [
    ...[-1, 1].map((s) =>
      frontFace(
        s < 0 ? -w / 2 + 0.14 : 0.1,
        -0.025,
        0.3,
        w / 2 - 0.24,
        0.001,
        1.15,
        TOWN_DOOR_COLORS[o.doorColor],
        'townDoor',
      ),
    ),
    transom(w, h),
    ...(!double ? [box(0.1, 0.01, 1.1, 0.025, 0.07, 0.2, 0xa39a78)] : []),
  ];
}

const transom = (w: number, h: number) =>
  frontFace(
    -w / 2 + 0.12,
    -0.025,
    h - 0.7,
    w - 0.24,
    0.001,
    0.52,
    0x8a9a8b,
    'windowGlass',
  );

function doubleDoorDetails(height: number): Part['shapes'] {
  return [
    frontFace(-0.027, -0.005, 0.02, 0.054, 0.001, height - 0.7, 0x242f2a),
    ...[-1, 1].map((s) =>
      box(s * 0.09 - 0.012, 0.02, 1.03, 0.024, 0.06, 0.22, 0xb9ac85),
    ),
  ];
}
