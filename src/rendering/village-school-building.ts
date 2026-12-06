import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { archDoor, face, onFace } from './village-church-openings';
import type { Face } from './village-church-openings';
import { ROOF_SLATE, tiledSlope } from './village-roof';

type Shape = Part['shapes'][number];
const PLASTER = 0xe4dcc8;
const RUSTIC = 0xb8ad97;
const GROOVE = 0x9a907c;
const CORNICE = 0xd8cfb8;
const SASH = 0xd8d2c2;
const PANE = 0x2f3a3c;

export const SCHOOL_BUILDING = {
  half: { x: 12, y: 5.5 },
  ground: 3.8,
  first: 7.2,
  eave: 10.4,
  ridge: 14.2,
  hipInset: 4,
  risalit: { half: 4, out: 0.6, top: 12.7 },
};
const S = SCHOOL_BUILDING;
const H = S.half;
const RISALIT_Y = H.y + S.risalit.out;
const FLOORS = [
  { sill: 1.1, height: 1.8, width: 1 },
  { sill: 4.6, height: 2.1, width: 1.05 },
  { sill: 8, height: 1.9, width: 1.05 },
];

const rect = (
  f: Face,
  along: number,
  z: number,
  [w, h]: number[],
  out: number,
  color: number,
) =>
  surface(
    [
      onFace(f, along - w / 2, z, out),
      onFace(f, along + w / 2, z, out),
      onFace(f, along + w / 2, z + h, out),
      onFace(f, along - w / 2, z + h, out),
    ],
    color,
  );

function schoolWindow(f: Face, along: number, floor: number): Shape[] {
  const { sill, height, width } = FLOORS[floor];
  return [
    rect(f, along, sill - 0.1, [width + 0.2, height + 0.2], 0.02, SASH),
    rect(f, along, sill, [width, height], 0.04, PANE),
    rect(f, along, sill, [0.07, height], 0.05, SASH),
    rect(f, along, sill + height * 0.68, [width, 0.07], 0.05, SASH),
    rect(f, along, sill - 0.16, [width + 0.3, 0.08], 0.08, CORNICE),
  ];
}

function body(): Shape[] {
  const r = S.risalit;
  return [
    box(-H.x, -H.y, 0, 2 * H.x, 2 * H.y, S.ground, RUSTIC, 'hutPlaster'),
    box(
      -H.x,
      -H.y,
      S.ground,
      2 * H.x,
      2 * H.y,
      S.eave - S.ground,
      PLASTER,
      'hutPlaster',
    ),
    box(-r.half, H.y, 0, 2 * r.half, r.out, S.ground, RUSTIC, 'hutPlaster'),
    box(
      -r.half,
      H.y,
      S.ground,
      2 * r.half,
      r.out,
      S.eave - S.ground,
      PLASTER,
      'hutPlaster',
    ),
  ];
}

function band(z: number, height: number, out: number): Shape[] {
  const r = S.risalit;
  return [
    box(
      -H.x - out,
      -H.y - out,
      z,
      2 * (H.x + out),
      2 * (H.y + out),
      height,
      CORNICE,
      'hutPlaster',
    ),
    box(
      -r.half - out,
      H.y,
      z,
      2 * (r.half + out),
      r.out + out,
      height,
      CORNICE,
      'hutPlaster',
    ),
  ];
}

function rustication(): Shape[] {
  const faces = [face(0, H.y, [1, 0], [0, 1]), face(0, -H.y, [-1, 0], [0, -1])],
    rows = [0.6, 1.2, 1.8, 2.4, 3.0];
  return rows.flatMap((z) => [
    ...faces.map((f) => rect(f, 0, z, [2 * H.x, 0.05], 0.01, GROOVE)),
    rect(
      face(0, RISALIT_Y, [1, 0], [0, 1]),
      0,
      z,
      [2 * S.risalit.half, 0.05],
      0.01,
      GROOVE,
    ),
    ...[-1, 1].map((s) =>
      rect(
        face(s * H.x, 0, [0, s], [s, 0]),
        0,
        z,
        [2 * H.y, 0.05],
        0.01,
        GROOVE,
      ),
    ),
  ]);
}

function pilasters(): Shape[] {
  return [-11.7, -7.9, 7.9, 11.7].map((x) =>
    box(
      x - 0.2,
      H.y,
      S.ground,
      0.4,
      0.08,
      S.eave - S.ground,
      CORNICE,
      'hutPlaster',
    ),
  );
}

const PAIRS = [-10.4, -9, -6.5, -5.1, 5.1, 6.5, 9, 10.4];

function facadeWindows(): Shape[] {
  const front = face(0, H.y, [1, 0], [0, 1]),
    back = face(0, -H.y, [-1, 0], [0, -1]),
    risalit = face(0, RISALIT_Y, [1, 0], [0, 1]);
  return [0, 1, 2].flatMap((floor) => [
    ...PAIRS.flatMap((x) => [
      ...schoolWindow(front, x, floor),
      ...schoolWindow(back, -x, floor),
    ]),
    ...[-2.3, 0, 2.3]
      .filter((x) => floor > 0 || x !== 0)
      .flatMap((x) => [
        ...schoolWindow(risalit, x, floor),
        ...schoolWindow(back, x, floor),
      ]),
    ...[-1, 1].flatMap((s) =>
      [-3, 0, 3].flatMap((y) =>
        schoolWindow(face(s * H.x, 0, [0, s], [s, 0]), y, floor),
      ),
    ),
  ]);
}

export const SCHOOL_BACK_DOOR = { width: 1.4, height: 2.6, step: 0.16 };

function backDoor(): Shape[] {
  const { width, height, step } = SCHOOL_BACK_DOOR,
    back = face(0, -H.y, [-1, 0], [0, -1]);
  return [
    box(-1.2, -H.y - 1, 0, 2.4, 1, step, 0xb5a180, 'platformStone'),
    ...archDoor(back, 0, [width, height]),
    box(
      -1.3,
      -H.y - 1.1,
      height + 0.55,
      2.6,
      1.1,
      0.12,
      0x5d4532,
      'platformWood',
    ),
  ];
}

function mainRoof(): Shape[] {
  const ex = H.x + 0.35,
    ey = H.y + 0.35,
    rx = H.x - S.hipInset,
    eave = (x: number, y: number) => point(x, y, S.eave + 0.2),
    top = (x: number) => point(x, 0, S.ridge);
  return [
    ...tiledSlope(
      [eave(-ex, ey), eave(ex, ey)],
      [top(-rx), top(rx)],
      12,
      ROOF_SLATE,
    ),
    ...tiledSlope(
      [eave(ex, -ey), eave(-ex, -ey)],
      [top(rx), top(-rx)],
      12,
      ROOF_SLATE,
    ),
    ...[-1, 1].flatMap((s) =>
      tiledSlope(
        [eave(s * ex, -ey), eave(s * ex, ey)],
        [top(s * rx), top(s * rx)],
        8,
        ROOF_SLATE,
      ),
    ),
  ];
}

function pediment(): Shape[] {
  const r = S.risalit,
    w = r.half + 0.35,
    base = S.eave + 0.2,
    eave = (s: number, y: number) => point(s * w, y, base),
    top = (y: number) => point(0, y, r.top + 0.2);
  return [
    surface(
      [
        point(-r.half, RISALIT_Y, base),
        point(r.half, RISALIT_Y, base),
        point(0, RISALIT_Y, r.top),
      ],
      PLASTER,
      'hutPlaster',
    ),
    ...[-1, 1].flatMap((s) =>
      tiledSlope(
        [eave(s, RISALIT_Y + 0.35), eave(s, 1.5)],
        [top(RISALIT_Y + 0.35), top(1.5)],
        6,
        ROOF_SLATE,
      ),
    ),
  ];
}

function chimneys(): Shape[] {
  return [-6, 6].flatMap((x) =>
    [-2.4, 2.4].map((y) =>
      box(x - 0.35, y - 0.3, S.eave + 1.5, 0.7, 0.6, 3.6, 0xa2654b, 'hutBrick'),
    ),
  );
}

export function schoolBuildingShapes(): Shape[] {
  return [
    ...body(),
    ...rustication(),
    ...band(S.ground, 0.35, 0.15),
    ...band(S.first + 0.1, 0.18, 0.08),
    ...band(S.eave - 0.2, 0.45, 0.3),
    ...pilasters(),
    ...facadeWindows(),
    ...archDoor(face(0, RISALIT_Y, [1, 0], [0, 1]), 0, [1.6, 2.9]),
    ...backDoor(),
    ...mainRoof(),
    ...pediment(),
    ...chimneys(),
  ];
}
