import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
const METAL = 0x657063;
export function hutRainwater(): Part {
  return {
    id: 'hut-gutters',
    parent: 'hut',
    origin: point(),
    shapes: [
      ...[-1.48, 1.48].map((y) =>
        tube(
          point(-1.93, y, 2.62),
          point(1.93, y, 2.62),
          0.035,
          METAL,
          'platformIron',
        ),
      ),
      ...[-1, 1].flatMap(downpipe),
    ],
  };
}
function downpipe(side: number) {
  return [
    tube(
      point(side * 1.72, 1.48, 2.62),
      point(side * 1.72, 1.32, 2.35),
      0.03,
      METAL,
      'platformIron',
    ),
    tube(
      point(side * 1.72, 1.32, 2.35),
      point(side * 1.72, 1.32, 0.12),
      0.03,
      METAL,
      'platformIron',
    ),
    ...[0.6, 1.6].map((z) =>
      box(
        side * 1.72 - 0.045,
        1.27,
        z,
        0.09,
        0.1,
        0.035,
        METAL,
        'platformIron',
      ),
    ),
  ];
}
