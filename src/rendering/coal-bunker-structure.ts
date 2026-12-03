import { bansenDust, wallGrime, stageWear } from './coal-weathering';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { coalBox as box, coalTube as tube } from './coal-bunker-geometry';
type Shapes = Part['shapes'];
const WOOD = 0x827760,
  IRON = 0x50534f;
function wall(x: number, y: number, w: number, d: number): Shapes {
  const shapes: Shapes = [];
  for (let row = 0; row < 6; row++)
    shapes.push(box(x, y, 0.2 + row * 0.21, w, d, 0.19, WOOD, 'timber'));
  const length = Math.max(w, d),
    steps = Math.ceil(length / 1.6);
  for (let i = 0; i <= steps; i++) {
    const px = x + (w > d ? (i * length) / steps : 0),
      py = y + (d > w ? (i * length) / steps : 0);
    shapes.push(
      box(px - 0.055, py - 0.045, 0.16, 0.11, 0.29, 1.36, IRON, 'iron'),
      box(px - 0.09, py - 0.065, 1.49, 0.18, 0.33, 0.045, 0x697467, 'iron'),
    );
    for (let row = 0; row < 3; row++)
      shapes.push(
        tube(
          point(px, py - 0.055, 0.45 + row * 0.42),
          point(px, py - 0.085, 0.45 + row * 0.42),
          0.023,
          0xa09271,
        ),
      );
  }
  shapes.push(
    box(x - 0.03, y - 0.02, 1.48, w + 0.06, d + 0.04, 0.07, 0x877456, 'timber'),
  );
  shapes.push(...wallGrime(x, y, w, d));
  return shapes;
}
function coalDebris(): Shapes {
  return Array.from({ length: 42 }, (_, i) => {
    const seed = ((i * 43) % 97) / 97,
      size = 0.025 + (i % 5) * 0.012;
    return box(
      -7.8 + seed * 6.6,
      -1.7 + ((i * 17) % 47) / 47,
      0.18,
      size,
      size * 0.8,
      size * 0.5,
      0x30332c,
      'coal',
    );
  });
}
export const COAL_BANSEN: Part = {
  id: 'bansen',
  origin: point(),
  shapes: [
    {
      ...box(-8.3, -6.8, -0.025, 7.6, 6.2, 0.09, 0x8c8672, 'paving'),
      underlay: true,
    },
    { ...box(-8, -6.5, 0, 7, 5, 0.18, 0x8d8874, 'paving'), underlay: true },
    ...wall(-8, -6.5, 7, 0.2),
    ...wall(-8, -6.5, 0.2, 5),
    ...wall(-1.2, -6.5, 0.2, 5),
    ...wall(-4.6, -6.5, 0.18, 4),
    ...coalDebris(),
    ...bansenDust(),
  ],
};
function stairs(): Shapes {
  return Array.from({ length: 6 }, (_, i) => [
    box(0.85 + i * 0.3, -0.6, 0, 0.3, 1.2, 1.5 - i * 0.25, 0x8c826d, 'brick'),
    box(
      0.84 + i * 0.3,
      -0.62,
      1.47 - i * 0.25,
      0.32,
      1.24,
      0.045,
      0xa2997d,
      'stone',
    ),
  ]).flat();
}
function stageRails(): Shapes {
  const shapes: Shapes = [];
  for (const y of [-0.38, 0.38])
    shapes.push(box(-0.65, y - 0.025, 1.61, 1.3, 0.05, 0.012, IRON, 'iron'));
  for (const y of [-0.75, 0.75]) {
    shapes.push(
      tube(point(0.75, y, 2.4), point(2.65, y, 0.85), 0.025, IRON, 'iron'),
    );
    for (const i of [0, 2, 4, 5])
      shapes.push(
        tube(
          point(0.9 + i * 0.3, y, 1.5 - i * 0.25),
          point(0.9 + i * 0.3, y, 2.3 - i * 0.25),
          0.025,
          IRON,
          'iron',
        ),
      );
  }
  return shapes;
}
export const COAL_STAGE: Part = {
  id: 'loading-stage',
  origin: point(0, -4.2),
  shapes: [
    box(-0.75, -0.8, 0, 1.5, 1.6, 1.5, 0x997d64, 'brick'),
    box(-0.85, -0.9, 1.46, 1.7, 1.8, 0.07, 0xa49b85, 'stone'),
    ...Array.from({ length: 7 }, (_, i) =>
      box(-0.84 + i * 0.24, -0.88, 1.53, 0.225, 1.76, 0.09, WOOD, 'timber'),
    ),
    ...stairs(),
    ...stageRails(),
    ...stageWear(),
  ],
};
export const COAL_FOUNDATION: Part = {
  id: 'foundation',
  origin: point(),
  shapes: [
    box(-0.7, -0.7, 0, 1.4, 1.4, 0.2, 0x97917b, 'stone'),
    box(-0.45, -0.45, 0.2, 0.9, 0.9, 1.02, 0x8a6c58, 'brick'),
    box(-0.52, -0.52, 1.22, 1.04, 1.04, 0.08, 0xa59c82, 'stone'),
    box(-0.29, -0.29, 1.3, 0.58, 0.58, 0.06, IRON, 'iron'),
    ...Array.from({ length: 4 }, (_, i) =>
      box(
        i % 2 ? 0.2 : -0.25,
        i < 2 ? -0.25 : 0.2,
        1.36,
        0.05,
        0.05,
        0.045,
        0xa8a085,
      ),
    ),
  ],
};
