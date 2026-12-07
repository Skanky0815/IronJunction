import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';

const outline = [
  point(-0.45, 0, 1.6),
  point(0.45, 0, 1.6),
  point(0.45, 0, 2.15),
  point(0, 0, 2.4),
  point(-0.45, 0, 2.15),
];

export function crossingWarningParts(): Part[] {
  return [
    {
      id: 'warning:post',
      origin: point(),
      shapes: [
        box(-0.04, -0.07, 0, 0.08, 0.045, 2.12, 0x4c554c, 'platformIron'),
        box(-0.018, -0.14, 0, 0.036, 0.07, 2.12, 0x4c554c, 'platformIron'),
      ],
    },
    {
      id: 'warning:face',
      origin: point(),
      shapes: boardFaces(),
      anchors: {
        title: point(0, 0.024, 2.225),
        inscription: point(0, 0.024, 1.94),
      },
    },
  ];
}

function boardFaces(): Part['shapes'] {
  const front = outline.map((p) => ({ ...p, y: 0.012 }));
  const back = outline.map((p) => ({ ...p, y: -0.02 }));
  return [
    surface(front, 0x30372f),
    surface(back, 0x697266),
    surface(
      [
        point(-0.428, 0.014, 1.622),
        point(0.428, 0.014, 1.622),
        point(0.428, 0.014, 2.137),
        point(0, 0.014, 2.375),
        point(-0.428, 0.014, 2.137),
      ],
      0xf0edde,
    ),
    ...front.map((p, i) =>
      surface([p, front[(i + 1) % 5], back[(i + 1) % 5], back[i]], 0x4d554b),
    ),
  ];
}
