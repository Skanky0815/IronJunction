import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';

export function workerVegetableBed(
  id = 'bed',
  parent = 'garden',
  x = 0,
  y = 0,
  leaf = true,
): Part {
  return {
    id,
    parent,
    origin: point(x, y),
    anchors: { center: point(0, 0, 0.07) },
    shapes: [
      {
        ...box(-0.58, -1.15, 0.018, 1.16, 2.3, 0.055, 0x65513a),
        underlay: true,
      },
      ...bedBorder(),
      ...Array.from({ length: 5 }, (_, i) => cropRow(i, leaf)).flat(),
    ],
  };
}
function bedBorder() {
  return [
    ...[-1, 1].map((s) =>
      box(
        s * 0.6 - 0.025,
        -1.2,
        0.02,
        0.05,
        2.4,
        0.09,
        0x8c7c63,
        'platformWeatheredWood',
      ),
    ),
    ...[-1, 1].map((s) =>
      box(
        -0.625,
        s * 1.175 - 0.025,
        0.02,
        1.25,
        0.05,
        0.09,
        0x8c7c63,
        'platformWeatheredWood',
      ),
    ),
  ];
}
function cropRow(i: number, leaf: boolean) {
  const y = -0.88 + i * 0.43;
  return [-0.32, 0.32].flatMap((x) =>
    leaf ? cabbage(x, y, i) : carrotLeaves(x, y),
  );
}
function cabbage(x: number, y: number, i: number) {
  return Array.from({ length: 6 }, (_, j) => {
    const a = (j * Math.PI) / 3,
      z = 0.14 + (i % 2) * 0.025;
    return surface(
      [
        point(x, y, z + 0.08),
        point(x + Math.cos(a) * 0.22, y + Math.sin(a) * 0.22, z),
        point(
          x + Math.cos(a + 0.6) * 0.19,
          y + Math.sin(a + 0.6) * 0.19,
          z + 0.055,
        ),
        point(
          x + Math.cos(a + 0.9) * 0.08,
          y + Math.sin(a + 0.9) * 0.08,
          z + 0.12,
        ),
      ],
      j % 2 ? 0x7a8c58 : 0x607a49,
    );
  });
}
function carrotLeaves(x: number, y: number) {
  return Array.from({ length: 5 }, (_, i) => {
    const a = i * 1.25;
    return surface(
      [
        point(x - 0.015, y, 0.07),
        point(x + 0.015, y, 0.07),
        point(x + Math.cos(a) * 0.12, y + Math.sin(a) * 0.12, 0.36),
      ],
      i % 2 ? 0x648047 : 0x4d713d,
    );
  });
}
