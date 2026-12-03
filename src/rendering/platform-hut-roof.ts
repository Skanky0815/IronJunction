import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
export function hutRoofParts(): Part[] {
  return [
    {
      id: 'hut-roof',
      parent: 'hut',
      origin: point(),
      anchors: {
        ridge: point(0, 0, 3.5),
        eave: point(0, 1.5, 2.63),
      },
      shapes: roofCladding(),
    },
    chimney(),
  ];
}
function chimney(): Part {
  return {
    id: 'hut-chimney',
    parent: 'hut',
    origin: point(),
    anchors: { outlet: point(1.05, -0.54, 4.14) },
    shapes: [
      box(0.9, -0.7, 3, 0.3, 0.32, 1.1, 0xa2694d, 'hutBrick'),
      box(0.86, -0.74, 4.06, 0.38, 0.4, 0.08, 0xa39a84, 'platformStone'),
      box(0.95, -0.65, 4.14, 0.2, 0.22, 0.002, 0x363830),
    ],
  };
}

function roofCladding() {
  return [
    feltSheet(-1.5, 0),
    feltSheet(0, 1.5),
    ...[-0.75, 0.75].map((y) => feltSheet(y - 0.012, y + 0.012, 0.008, true)),
    feltSheet(-0.12, 0, 0.014),
    feltSheet(0, 0.12, 0.014),
    ...[-1.7, 1.7].map((x) =>
      surface(
        [point(x, -1.2, 2.63), point(x, 1.2, 2.63), point(x, 0, 3.5)],
        0xf3f0e7,
        'hutPlaster',
      ),
    ),
    ...[-1.46, 1.46].map((y) =>
      box(
        -1.95,
        y - 0.04,
        2.55,
        3.9,
        0.08,
        0.08,
        0x36554a,
        'platformGreenWood',
      ),
    ),
  ];
}
function feltSheet(from: number, to: number, lift = 0, seam = false) {
  const p = (x: number, y: number) =>
    point(x, y, 3.5 - Math.abs(y) * 0.58 + lift);
  return surface(
    [p(-1.95, from), p(1.95, from), p(1.95, to), p(-1.95, to)],
    seam ? 0x333832 : 0x484b49,
    seam ? undefined : 'roofingFelt',
  );
}
