import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { roofDrainage } from './building-tiled-roof';
import {
  ENGINE_SHED,
  SHED_HALF_LENGTH as HX,
  SHED_HALF_WIDTH as HY,
  SHED_IRON,
  SHED_TIMBER,
  shedRidge,
  shedRoofProfile,
  shedTimber,
} from './engine-shed-layout';
import { shedPart } from './engine-shed-walls';

const LANTERN = { from: -11, to: 11, half: 0.85, height: 0.75 };
const roofZ = (y: number) => {
  const r = shedRoofProfile();
  return r.eave + r.rise * (1 - Math.abs(y) / r.halfDepth);
};

export function shedGables(): Part[] {
  return [-1, 1].map((end) =>
    shedPart(`roof-gable:${end}`, gableBoards(end * HX)),
  );
}

function gableBoards(x: number) {
  const { eave } = ENGINE_SHED,
    peak = shedRidge() - 0.08,
    out = Math.sign(x) * 0.02;
  return [
    surface(
      [point(x, -HY, eave), point(x, HY, eave), point(x, 0, peak)],
      SHED_TIMBER,
      'hutTimber',
    ),
    ...gableBattens(x + out - 0.02, eave, peak),
    shedTimber([
      x + out * 2 - 0.04,
      -HY - 0.05,
      eave - 0.06,
      0.08,
      HY * 2 + 0.1,
      0.16,
    ]),
    ...gableVent(x + out * 3, eave + (peak - eave) * 0.45),
  ];
}

function gableBattens(x: number, eave: number, peak: number) {
  return Array.from({ length: 31 }, (_, i) => -HY + 0.25 * (i + 1))
    .map((y) => ({ y, h: (peak - eave) * (1 - Math.abs(y) / HY) - 0.04 }))
    .filter(({ h }) => h > 0.08)
    .map(({ y, h }) => shedTimber([x, y - 0.03, eave, 0.04, 0.06, h]));
}

function gableVent(x: number, z: number) {
  return [
    box(x - 0.04, -0.45, z - 0.3, 0.08, 0.9, 0.6, 0x3d342b),
    ...[0, 1, 2, 3].map((i) =>
      box(
        x - 0.05,
        -0.42,
        z - 0.24 + i * 0.15,
        0.1,
        0.84,
        0.05,
        SHED_TIMBER,
        'hutTimber',
      ),
    ),
  ];
}

export function shedRoof(): Part[] {
  const r = shedRoofProfile();
  return [
    shedPart('roof', [...roofSheets(), ...roofBattens(), ...vergeBoards()]),
    shedPart('roof-drainage', roofDrainage(r)),
    shedPart('roof-lantern', lantern()),
    ...ENGINE_SHED.gates.flatMap((y, k) =>
      [-9, 9].map((x, i) => ({
        ...shedPart(`roof-smoke:${k}:${i}`, smokeStack()),
        origin: point(x, y, roofZ(y) - 0.3),
      })),
    ),
  ];
}

function roofSheets() {
  const r = shedRoofProfile(),
    top = r.eave + r.rise;
  return [-1, 1].flatMap((side) => [
    surface(
      [
        point(-r.halfLength, side * r.halfDepth, r.eave),
        point(r.halfLength, side * r.halfDepth, r.eave),
        point(r.halfLength, 0, top),
        point(-r.halfLength, 0, top),
      ],
      0x4f514a,
      'roofingFelt',
    ),
    surface(
      [
        point(-r.halfLength, side * r.halfDepth, r.eave - 0.08),
        point(r.halfLength, side * r.halfDepth, r.eave - 0.08),
        point(r.halfLength, side * r.halfDepth, r.eave),
        point(-r.halfLength, side * r.halfDepth, r.eave),
      ],
      0x5a4734,
      'hutTimber',
    ),
  ]);
}

function roofBattens() {
  const r = shedRoofProfile(),
    count = Math.round((r.halfLength * 2) / 0.95);
  return [-1, 1].flatMap((side) =>
    Array.from({ length: count + 1 }, (_, i) => {
      const x = -r.halfLength + 0.05 + (i * (r.halfLength * 2 - 0.1)) / count;
      return tube(
        point(x, side * (r.halfDepth - 0.02), r.eave + 0.03),
        point(x, side * 0.06, r.eave + r.rise + 0.02),
        0.025,
        0x3d3f3a,
        'roofingFelt',
      );
    }),
  );
}

function vergeBoards() {
  const r = shedRoofProfile();
  return [-1, 1].flatMap((end) =>
    [-1, 1].map((side) =>
      surface(
        [
          point(end * (r.halfLength + 0.01), side * r.halfDepth, r.eave - 0.2),
          point(end * (r.halfLength + 0.01), 0, r.eave + r.rise - 0.2),
          point(end * (r.halfLength + 0.01), 0, r.eave + r.rise + 0.03),
          point(end * (r.halfLength + 0.01), side * r.halfDepth, r.eave + 0.03),
        ],
        0x5a4734,
        'hutTimber',
      ),
    ),
  );
}

function lantern() {
  const { from, to, half, height } = LANTERN,
    base = roofZ(half) - 0.05,
    top = shedRidge() + height;
  const end = (x: number) =>
    surface(
      [
        point(x, -half, base),
        point(x, half, base),
        point(x, half, top),
        point(x, -half, top),
      ],
      SHED_TIMBER,
      'hutTimber',
    );
  return [
    ...[-1, 1].flatMap((side) => lanternSide(side * half, base, top)),
    end(from),
    end(to),
    ...[-1, 1].map((side) => lanternCap(side, top)),
  ];
}

function lanternCap(side: number, top: number) {
  const { from, to, half } = LANTERN;
  return surface(
    [
      point(from - 0.2, side * (half + 0.3), top - 0.05),
      point(to + 0.2, side * (half + 0.3), top - 0.05),
      point(to + 0.2, 0, top + 0.45),
      point(from - 0.2, 0, top + 0.45),
    ],
    0x4f514a,
    'roofingFelt',
  );
}

function lanternSide(y: number, base: number, top: number) {
  const { from, to } = LANTERN,
    slats = Math.floor((top - base - 0.1) / 0.14);
  return [
    surface(
      [
        point(from, y, base),
        point(to, y, base),
        point(to, y, top),
        point(from, y, top),
      ],
      0x2f2a25,
    ),
    ...Array.from({ length: slats }, (_, i) =>
      louvre(point(from, y, base + 0.1 + i * 0.14), to - from, Math.sign(y)),
    ),
    ...Array.from({ length: 12 }, (_, i) =>
      box(
        from + (i * (to - from)) / 11 - 0.05,
        y - 0.05,
        base,
        0.1,
        0.1,
        top - base,
        SHED_TIMBER,
        'hutTimber',
      ),
    ),
  ];
}

function louvre(p: Vec3, length: number, side: number) {
  return surface(
    [
      point(p.x, p.y + side * 0.06, p.z),
      point(p.x + length, p.y + side * 0.06, p.z),
      point(p.x + length, p.y - side * 0.02, p.z + 0.12),
      point(p.x, p.y - side * 0.02, p.z + 0.12),
    ],
    SHED_TIMBER,
    'hutTimber',
  );
}

function smokeStack() {
  return [
    tube(point(0, 0, 0), point(0, 0, 2.6), 0.34, SHED_IRON, 'platformIron'),
    tube(point(0, 0, 0), point(0, 0, 0.35), 0.48, SHED_IRON, 'platformIron'),
    tube(point(0, 0, 2.6), point(0, 0, 2.7), 0.62, 0x353b35, 'platformIron'),
    tube(point(0, 0, 2.7), point(0, 0, 3.0), 0.3, 0x353b35, 'platformIron'),
    ...[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a) =>
      tube(
        point(Math.cos(a) * 0.32, Math.sin(a) * 0.32, 2.3),
        point(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 2.66),
        0.02,
        SHED_IRON,
      ),
    ),
  ];
}
