import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, surface } from './platform-primitives';

export function stationPorch(parent: string, origin: Vec3): Part[] {
  return [
    porchRoot(parent, origin),
    {
      id: 'station-porch:wall',
      parent: 'station-porch',
      origin: point(),
      shapes: porchFrame(),
    },
    {
      id: 'station-porch:opening:front',
      parent: 'station-porch',
      origin: point(0, FRONT - 0.04),
      shapes: porchGlazing(2, true),
    },
    ...[-1, 1].map((side) => ({
      id: `station-porch:opening:${side}`,
      parent: 'station-porch',
      origin: point(side * 0.9, (BACK + FRONT - 0.06) / 2),
      yaw: (-side * Math.PI) / 2,
      shapes: porchGlazing(0.74, side === -1, side === -1 ? 1 : 2),
    })),
    {
      id: 'station-porch:roof',
      parent: 'station-porch',
      origin: point(),
      shapes: porchRoof(),
    },
  ];
}
function porchRoot(parent: string, origin: Vec3): Part {
  return {
    id: 'station-porch',
    parent,
    origin,
    shapes: [],
    anchors: {
      attachment: point(0, 0, 0.38),
      entrance: point(0, 0.75, 0.38),
      roof: point(0, 0.4, 3.37),
    },
  };
}

const BACK = -0.06,
  FRONT = BACK + 0.8,
  WOOD = 0x827b6e;
function porchFrame() {
  return [
    box(-1, BACK, 0.34, 2, 0.8, 0.04, WOOD, 'platformWeatheredWood'),
    ...[-1, 0.92].flatMap((x) =>
      [BACK, FRONT - 0.08].map((y) =>
        box(x, y, 0, 0.08, 0.08, 3.15, WOOD, 'platformWeatheredWood'),
      ),
    ),
    ...porchHeader(),
  ];
}
function porchHeader() {
  const beam = (x: number, y: number, w: number, d: number) =>
    box(x, y, 2.7, w, d, 0.45, WOOD, 'platformWeatheredWood');
  return [
    beam(-1, FRONT - 0.06, 2, 0.06),
    beam(-1, BACK, 0.06, 0.8),
    beam(0.94, BACK, 0.06, 0.8),
    porchLunette(),
  ];
}
function porchLunette() {
  const y = FRONT - 0.03,
    xs = Array.from({ length: 13 }, (_, i) => -1 + i / 6);
  return surface(
    [
      point(1, y, 3.15),
      point(-1, y, 3.15),
      ...xs.map((x) => point(x, y, porchRoofHeight(x))),
    ],
    WOOD,
    'platformWeatheredWood',
  );
}
function porchGlazing(width: number, door: boolean, columns = 4) {
  return [
    box(-width / 2, 0, 1.05, width, 0.035, 1.65, 0xa8c1b9, 'stationPaint'),
    box(-width / 2, 0.04, 0, width, 0.02, 1.05, WOOD, 'platformWeatheredWood'),
    ...Array.from({ length: columns + 1 }, (_, i) =>
      porchStile(-width / 2 + 0.025 + (i * (width - 0.05)) / columns),
    ),
    ...[1.05, 2.0, 2.7].map((z) =>
      box(-width / 2, 0.065, z, width, 0.035, 0.05, 0xe9dfbf, 'stationPaint'),
    ),
    ...(door ? porchDoor() : []),
  ];
}
function porchStile(x: number) {
  return box(
    x - 0.025,
    0.065,
    1.05,
    0.05,
    0.035,
    1.7,
    0xe9dfbf,
    'stationPaint',
  );
}
function porchDoor() {
  return [box(0.08, 0.14, 1.35, 0.08, 0.015, 0.025, 0xb9a46c)];
}
const porchRoofHeight = (x: number) => 3.15 + 0.22 * (1 - (x / 1.16) ** 2);
function porchRoof() {
  return Array.from({ length: 12 }, (_, i) => {
    const a = -1.16 + (i * 2.32) / 12,
      b = -1.16 + ((i + 1) * 2.32) / 12;
    return [porchRoofSheet(a, b), porchRoofFascia(a, b)];
  }).flat();
}
function porchRoofSheet(a: number, b: number) {
  const z = porchRoofHeight;
  return surface(
    [
      point(a, -0.15, z(a)),
      point(b, -0.15, z(b)),
      point(b, 1, z(b)),
      point(a, 1, z(a)),
    ],
    0x4c5654,
    'stationSlate',
  );
}
function porchRoofFascia(a: number, b: number) {
  const z = porchRoofHeight;
  return surface(
    [
      point(a, 1.01, z(a) - 0.13),
      point(b, 1.01, z(b) - 0.13),
      point(b, 1.01, z(b)),
      point(a, 1.01, z(a)),
    ],
    0xe4d6ae,
    'stationPaint',
  );
}
