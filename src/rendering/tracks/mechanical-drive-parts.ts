import type { Part } from '../modular/assembly';
import { point } from '../modular/assembly';
import { box, surface, tube } from '../platform-primitives';

export function driveFoundation(): Part[] {
  return [-1, 1].map((side) => ({
    id: `drive-bearing:${side}`,
    origin: point(side * 0.31),
    shapes: [
      box(
        -0.09,
        -0.18,
        -0.08,
        0.18,
        1,
        0.09,
        0x81796a,
        'platformWeatheredWood',
      ),
      box(-0.07, -0.14, 0.012, 0.14, 0.91, 0.022, 0x3e463d),
      ...[-0.09, 0.71].map((y) =>
        tube(point(0, y, 0.03), point(0, y, 0.052), 0.025, 0x878777),
      ),
    ],
  }));
}

export function driveHousing(open: boolean): Part[] {
  const parts: Part[] = [
    {
      id: 'drive-bedplate',
      origin: point(),
      shapes: [
        box(-0.34, 0.04, 0.017, 0.68, 0.64, 0.025, 0x414a3f),
        ...[-1, 1].map((s) =>
          box(-0.075, 0.18 + s * 0.12, 0.025, 0.15, 0.045, 0.065, 0x666c5a),
        ),
      ],
    },
  ];
  if (!open)
    parts.push({
      id: 'drive-protective-hood',
      origin: point(),
      shapes: hoodShapes(),
    });
  return parts;
}

function hoodShapes(): Part['shapes'] {
  const top = rim.map(([x, y]) =>
    point(x * 0.94, 0.33 + (y - 0.33) * 0.94, 0.2),
  );
  return [
    ...rim.map(([x, y], i) => {
      const j = (i + 1) % rim.length;
      return surface(
        [
          point(x, y, 0.035),
          point(rim[j][0], rim[j][1], 0.035),
          top[j],
          top[i],
        ],
        0x58604f,
      );
    }),
    surface(top, 0x636b59),
    box(-0.32, 0.315, 0.201, 0.62, 0.016, 0.008, 0x3b4438),
    ...[-0.18, 0.17].map((x) =>
      box(x, 0.3, 0.206, 0.08, 0.045, 0.018, 0x828573),
    ),
    tube(point(-0.1, 0.49, 0.207), point(0.04, 0.49, 0.207), 0.012, 0x353e33),
  ];
}

const rim = [
  [-0.31, -0.01],
  [0.25, -0.01],
  [0.34, 0.08],
  [0.34, 0.59],
  [0.25, 0.68],
  [-0.31, 0.68],
  [-0.37, 0.59],
  [-0.37, 0.08],
];
