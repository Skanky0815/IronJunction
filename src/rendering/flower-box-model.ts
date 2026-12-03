import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, surface } from './platform-primitives';

export type FlowerColor = 'red' | 'pink' | 'mixed';
export function flowerBoxShapes(
  width = 1,
  origin = point(),
  color: FlowerColor = 'red',
): Part['shapes'] {
  const { x, y, z } = origin;
  return [
    box(x - width / 2, y, z, width, 0.22, 0.14, 0x79614b, 'platformWood'),
    box(
      x - width / 2 + 0.025,
      y + 0.025,
      z + 0.14,
      width - 0.05,
      0.17,
      0.012,
      0x423e2d,
    ),
    ...Array.from({ length: 5 }, (_, i) =>
      flowerCluster(
        point(x - width * 0.4 + i * width * 0.2, y + 0.12, z + 0.13),
        i,
        color,
      ),
    ).flat(),
  ];
}
function flowerCluster(p: Vec3, i: number, color: FlowerColor) {
  const c =
    color === 'pink' || (color === 'mixed' && i % 2) ? 0xdf7b8b : 0xcc3c44;
  const h = 0.2 + (i % 3) * 0.025;
  return [
    ...[-1, 1].map((side) =>
      surface(
        [
          point(p.x, p.y, p.z),
          point(p.x + side * 0.13, p.y + 0.03, p.z + 0.07),
          point(p.x + side * 0.08, p.y - 0.035, p.z + 0.15),
          point(p.x, p.y, p.z + 0.1),
        ],
        side < 0 ? 0x456637 : 0x62804b,
        'flower',
      ),
    ),
    ...[-0.06, 0.06].flatMap((dx) => {
      const head = point(p.x + dx, p.y + 0.07, p.z + h + (dx > 0 ? 0.04 : 0));
      return [flowerStem(p, head), blossom(head, c)];
    }),
  ];
}
function blossom(p: Vec3, color: number) {
  return surface(
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6,
        r = i % 2 ? 0.04 : 0.065;
      return point(p.x + Math.cos(a) * r, p.y, p.z + Math.sin(a) * r);
    }),
    color,
    'flower',
  );
}

export function flowerBoxPart(color: FlowerColor = 'red', width = 1): Part {
  return {
    id: 'flower-box',
    origin: point(),
    anchors: {
      sill: point(),
      center: point(0, 0.11, 0.07),
    },
    shapes: flowerBoxShapes(width, point(), color),
  };
}

function flowerStem(base: Vec3, head: Vec3) {
  return surface(
    [
      point(base.x - 0.006, head.y, base.z + 0.05),
      point(base.x + 0.006, head.y, base.z + 0.05),
      point(head.x + 0.006, head.y, head.z),
      point(head.x - 0.006, head.y, head.z),
    ],
    0x456637,
    'flower',
  );
}
