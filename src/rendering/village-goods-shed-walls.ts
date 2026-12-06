import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube } from './platform-primitives';

type Shape = Part['shapes'][number];
export type ShedFrame = {
  halfX: number;
  halfY: number;
  floor: number;
  eave: number;
};
type Bay = 'door' | 'window' | 'brace';

const TIMBER = 0x5b6166;
const DOOR = 0x5f7d5c;
const DOOR_BATTEN = 0x4b664a;
const SASH = 0xc9d2c2;
const PANE = 0x2f3a3c;
const BAY = 2.4;
const BAYS: Bay[] = [
  'window',
  'brace',
  'door',
  'brace',
  'window',
  'window',
  'brace',
  'door',
  'brace',
  'window',
];

const out = (f: ShedFrame, s: number, offset: number, depth: number) =>
  s > 0 ? f.halfY + offset : -f.halfY - offset - depth;

const timber = (
  f: ShedFrame,
  s: number,
  x: number,
  z: number,
  [w, h]: number[],
) => box(x, out(f, s, 0, 0.05), z, w, 0.05, h, TIMBER, 'platformWood');

function brace(f: ShedFrame, s: number, x: number, rising: boolean): Shape {
  const y = out(f, s, 0.025, 0),
    low = f.floor + 0.1,
    high = f.eave - 0.2;
  return tube(
    point(x + 0.1, y, rising ? low : high),
    point(x + BAY - 0.1, y, rising ? high : low),
    0.06,
    TIMBER,
    'platformWood',
  );
}

const WINDOW = { width: 0.9, height: 1.9, sill: 0.9 };

function muntins(f: ShedFrame, s: number, x: number, sill: number): Shape[] {
  const { width: w, height: h } = WINDOW,
    y = out(f, s, 0.03, 0.02);
  return [
    ...[-w / 6, w / 6].map((dx) =>
      box(x + dx - 0.02, y, sill, 0.04, 0.02, h, SASH),
    ),
    ...[1, 2, 3].map((i) =>
      box(x - w / 2, y, sill + (i * h) / 4 - 0.02, w, 0.02, 0.04, SASH),
    ),
  ];
}

function shedWindow(f: ShedFrame, s: number, x: number): Shape[] {
  const { width: w, height: h } = WINDOW,
    sill = f.floor + WINDOW.sill;
  return [
    box(
      x - w / 2 - 0.08,
      out(f, s, 0, 0.04),
      sill - 0.08,
      w + 0.16,
      0.04,
      h + 0.16,
      SASH,
    ),
    box(x - w / 2, out(f, s, 0.01, 0.03), sill, w, 0.03, h, PANE),
    ...muntins(f, s, x, sill),
  ];
}

function shedDoor(f: ShedFrame, s: number, x: number): Shape[] {
  const w = 2.1,
    h = 2.6,
    y = out(f, s, 0.01, 0.05);
  return [-1, 1].flatMap((side) => {
    const left = side < 0 ? x - w / 2 : x + 0.02;
    return [
      box(left, y, f.floor, w / 2 - 0.02, 0.05, h, DOOR, 'platformWood'),
      ...[0.35, 2.2].map((z) =>
        box(
          left,
          out(f, s, 0.06, 0.03),
          f.floor + z,
          w / 2 - 0.02,
          0.03,
          0.14,
          DOOR_BATTEN,
          'platformWood',
        ),
      ),
    ];
  });
}

function bay(f: ShedFrame, s: number, kind: Bay, x: number, i: number) {
  const centre = x + BAY / 2,
    rail = (z: number) => timber(f, s, x, z, [BAY, 0.14]);
  if (kind === 'door') return shedDoor(f, s, centre);
  if (kind === 'window')
    return [
      rail(f.floor + 0.72),
      rail(f.floor + 2.86),
      ...shedWindow(f, s, centre),
    ];
  return [rail(f.floor + 1.3), brace(f, s, x, (i + (s > 0 ? 0 : 1)) % 2 === 0)];
}

export function longWall(f: ShedFrame, s: number): Shape[] {
  const x0 = -f.halfX,
    h = f.eave - f.floor;
  return [
    timber(f, s, x0, f.floor, [2 * f.halfX, 0.16]),
    timber(f, s, x0, f.eave - 0.16, [2 * f.halfX, 0.16]),
    ...Array.from({ length: BAYS.length + 1 }, (_, i) =>
      timber(f, s, x0 + i * BAY - 0.08, f.floor, [0.16, h]),
    ),
    ...BAYS.flatMap((kind, i) => bay(f, s, kind, x0 + i * BAY, i)),
  ];
}

export function gableWall(f: ShedFrame, s: number): Shape[] {
  const x = s * f.halfX - (s < 0 ? 0.05 : 0),
    h = f.eave - f.floor,
    post = (y: number) =>
      box(x, y - 0.08, f.floor, 0.05, 0.16, h, TIMBER, 'platformWood');
  return [
    ...[-f.halfY, -f.halfY / 2, 0, f.halfY / 2, f.halfY - 0.16].map(post),
    ...[f.floor, f.floor + 1.3, f.eave - 0.16].map((z) =>
      box(x, -f.halfY, z, 0.05, 2 * f.halfY, 0.16, TIMBER, 'platformWood'),
    ),
  ];
}

export const SHED_DOORS = BAYS.flatMap((kind, i) =>
  kind === 'door' ? [i * BAY + BAY / 2] : [],
);
