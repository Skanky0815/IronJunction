import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
import { hutRoofParts } from './platform-hut-roof';
import { hutOpenings } from './platform-hut-windows';
import { hutRainwater } from './platform-hut-trim';

const ROOT: Part = {
  id: 'hut',
  origin: point(),
  shapes: [],
  anchors: {
    door: point(0.9, 1.3, 0.18),
    roof: point(0, 0, 3.5),
  },
};

export function hutParts(): Part[] {
  return [
    ROOT,
    {
      id: 'hut-foundation',
      parent: 'hut',
      origin: point(),
      shapes: [box(-1.8, -1.3, 0, 3.6, 2.6, 0.18, 0xa39a84, 'platformStone')],
    },
    {
      id: 'hut-walls',
      parent: 'hut',
      origin: point(),
      shapes: [
        box(-1.7, -1.2, 0.18, 3.4, 2.4, 2.45, 0xf3f0e7, 'hutPlaster'),
        box(-1.72, -1.22, 0.18, 3.44, 2.44, 0.48, 0xa2694d, 'hutBrick'),
      ],
    },
    ...hutOpenings(),
    ...hutRoofParts(),
    hutRainwater(),
  ];
}
