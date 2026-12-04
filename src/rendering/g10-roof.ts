import { point } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { wagonPart } from './goods-wagon-primitives';

export const g10RoofZ = (y: number) => 3.34 + 0.3 * (1 - (y / 1.48) ** 2);
export function g10Roof(brakeCab: boolean) {
  return [
    wagonPart('roof', roofPanels(brakeCab)),
    wagonPart('roof-joints', roofJoints()),
    wagonPart(
      'gutters',
      [-1, 1].map((side) =>
        tube(
          point(-4.13, side * 1.48, 3.34),
          point(4.13, side * 1.48, 3.34),
          0.025,
          0x55584c,
        ),
      ),
    ),
  ];
}

function roofPanels(brakeCab: boolean) {
  return Array.from({ length: 20 }, (_, i) => {
    const y = -1.48 + i * 0.148,
      next = y + 0.148;
    const end = brakeCab && Math.abs(y + 0.074) < 0.74 ? 3.48 : 4.12;
    return surface(
      [
        point(-4.12, y, g10RoofZ(y)),
        point(end, y, g10RoofZ(y)),
        point(end, next, g10RoofZ(next)),
        point(-4.12, next, g10RoofZ(next)),
      ],
      0x68665c,
      'wagonRoof',
    );
  });
}

function roofJoints() {
  return [-3.1, -1.9, -0.7, 0.5, 1.7, 2.9].flatMap((x) =>
    Array.from({ length: 16 }, (_, i) => {
      const y = -1.48 + i * 0.185,
        next = y + 0.185;
      return tube(
        point(x, y, g10RoofZ(y) + 0.008),
        point(x, next, g10RoofZ(next) + 0.008),
        0.008,
        0x72776f,
      );
    }),
  );
}
