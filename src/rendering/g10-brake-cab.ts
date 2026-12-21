import { brakeCabGlass, brakeCabInterior } from './brake-cab-interior';
import { g10CabAccess } from './g10-cab-access';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { wagonPart } from './goods-wagon-primitives';

export function g10BrakeCab(separateDoors = false) {
  return [
    ...cabParts(separateDoors).map((p) => ({
      ...p,
      origin: point(p.origin.x + 0.15, p.origin.y, p.origin.z),
    })),
    ...g10CabAccess(),
  ];
}

function cabParts(separateDoors: boolean) {
  return [
    wagonPart('brake-cab', [
      box(3.05, -0.68, 2.1, 1.12, 1.36, 0.12, 0x4d4837, 'timber'),
      ...(separateDoors ? [] : [-1, 1].flatMap(cabSide)),
      ...[3.08, 4.12].flatMap((x) => cabEnd(x)),
      ...[3.07, 4.19].map(cabGable),
    ]),
    wagonPart('brake-cab-roof', cabRoof()),
    brakeCabInterior('g10:brake-cab-interior', 'g10', point(3.6, 0, 2.22)),
  ];
}
export function cabSide(side: number) {
  const y = side * 0.66 - 0.04;
  return [
    box(3.08, y, 2.22, 1.08, 0.08, 1.23, 0x86523e, 'wagonCabWood'),
    box(3.08, y, 4.02, 1.08, 0.08, 0.12, 0x86523e, 'wagonCabWood'),
    ...[3.08, 3.91].map((x) =>
      box(x, y, 3.45, 0.25, 0.08, 0.57, 0x86523e, 'wagonCabWood'),
    ),
    ...brakeCabGlass(point(3.33, side * 0.66, 3.46), 0.58, 0.55, 'y'),
    ...doorDetails(side),
    ...[3.29, 3.88].map((x) =>
      box(x, y + side * 0.04, 3.42, 0.04, 0.04, 0.64, 0x4b4734),
    ),
  ];
}
function cabEnd(x: number) {
  const frame = x > 4 ? x + 0.055 : x - 0.025;
  return [
    box(x, -0.66, 2.22, 0.06, 1.32, 1.13, 0x86523e, 'wagonCabWood'),
    box(x, -0.66, 3.94, 0.06, 1.32, 0.2, 0x86523e, 'wagonCabWood'),
    ...[-0.66, 0.28].map((y) =>
      box(x, y, 3.35, 0.06, 0.38, 0.59, 0x86523e, 'wagonCabWood'),
    ),
    ...brakeCabGlass(point(x + 0.03, -0.26, 3.38), 0.52, 0.53, 'x'),
    ...[-0.29, 0.26].map((y) =>
      box(frame, y, 3.35, 0.045, 0.035, 0.59, 0x734937),
    ),
    ...[3.35, 3.91].map((z) =>
      box(frame, -0.29, z, 0.045, 0.585, 0.035, 0x734937),
    ),
  ];
}
function doorDetails(side: number) {
  const y = side * 0.715;
  return [
    ...[3.18, 4.02].map((x) =>
      box(x, y - 0.015, 2.24, 0.035, 0.03, 1.87, 0x704232, 'wagonCabWood'),
    ),
    ...Array.from({ length: 7 }, (_, i) =>
      tube(
        point(3.21 + i * 0.11, y, 2.26),
        point(3.21 + i * 0.11, y, 3.4),
        0.005,
        0x684330,
      ),
    ),
    tube(
      point(3.95, y + side * 0.025, 3.04),
      point(3.95, y + side * 0.025, 3.22),
      0.014,
      0x3e4638,
    ),
  ];
}
const roofZ = (y: number) => 4.14 + 0.21 * (1 - (y / 0.79) ** 2);
function cabRoof() {
  return Array.from({ length: 16 }, (_, i) => {
    const y = -0.79 + (i * 1.58) / 16,
      next = y + 1.58 / 16;
    return surface(
      [
        point(2.98, y, roofZ(y)),
        point(4.24, y, roofZ(y)),
        point(4.24, next, roofZ(next)),
        point(2.98, next, roofZ(next)),
      ],
      0x89938f,
      'wagonRoof',
    );
  });
}
function cabGable(x: number) {
  return surface(
    [
      point(x, -0.66, 4.1),
      point(x, 0.66, 4.1),
      ...Array.from({ length: 13 }, (_, i) => {
        const y = 0.66 - (i * 1.32) / 12;
        return point(x, y, roofZ(y));
      }),
    ],
    0x734936,
    'wagonCabWood',
  );
}
