import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';

type Shape = Part['shapes'][number];
import { box, surface, tube } from './platform-primitives';

const IRON = 0x34483e;
const GRANITE = 0x8f8b82;
const SANDSTONE = 0xb3a58a;
const BRONZE = 0x5a4a2c;
const WATER = 0x4d6461;

function ring(z: number, radius: number, count = 12) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return point(Math.cos(a) * radius, Math.sin(a) * radius, z);
  });
}

function cone(base: Vec3[], peak: Vec3, color: number): Shape[] {
  return base.map((p, i) =>
    surface([p, base[(i + 1) % base.length], peak], color, 'platformIron'),
  );
}

function frustum(bottom: Vec3[], top: Vec3[], color: number): Shape[] {
  return bottom.map((p, i) => {
    const j = (i + 1) % bottom.length;
    return surface([p, bottom[j], top[j], top[i]], color, 'platformStone');
  });
}

const square = (z: number, half: number) => [
  point(-half, -half, z),
  point(half, -half, z),
  point(half, half, z),
  point(-half, half, z),
];

const iron = (from: Vec3, to: Vec3, radius: number) =>
  tube(from, to, radius, IRON, 'platformIron');

function pumpColumn(): Shape[] {
  return [
    iron(point(0, 0, 0.14), point(0, 0, 1.32), 0.1),
    iron(point(0, 0, 0.14), point(0, 0, 0.3), 0.14),
    iron(point(0, 0, 1.25), point(0, 0, 1.36), 0.13),
    ...cone(ring(1.36, 0.13, 8), point(0, 0, 1.5), IRON),
    iron(point(0, 0.06, 0.9), point(0, 0.42, 0.86), 0.035),
    iron(point(0, -0.04, 1.3), point(0, -0.62, 1.05), 0.025),
    iron(point(0, -0.62, 1.05), point(0, -0.72, 0.98), 0.04),
  ];
}

export function pumpPart(parent: string): Part {
  return {
    id: 'pump',
    parent,
    origin: point(),
    anchors: { spout: point(0, 0.42, 0.88) },
    shapes: [
      box(-0.5, -0.5, 0, 1, 1, 0.14, SANDSTONE, 'platformStone'),
      ...pumpColumn(),
      ...trough(),
    ],
  };
}

function trough(): Shape[] {
  return [
    box(-0.42, 0.28, 0, 0.84, 0.06, 0.38, SANDSTONE, 'platformStone'),
    box(-0.42, 0.78, 0, 0.84, 0.06, 0.38, SANDSTONE, 'platformStone'),
    box(-0.42, 0.34, 0, 0.06, 0.44, 0.38, SANDSTONE, 'platformStone'),
    box(0.36, 0.34, 0, 0.06, 0.44, 0.38, SANDSTONE, 'platformStone'),
    box(-0.36, 0.34, 0, 0.72, 0.44, 0.3, WATER),
  ];
}

const POSTERS = [
  [0.32, 0.86, 0xcfc5a8],
  [0.86, 1.42, 0xab774a],
  [1.42, 1.98, 0xc2b287],
  [1.98, 2.52, 0x864534],
] as const;

export function advertColumnPart(parent: string): Part {
  return {
    id: 'advert-column',
    parent,
    origin: point(),
    anchors: { top: point(0, 0, 3.3) },
    shapes: [
      tube(point(), point(0, 0, 0.32), 0.66, GRANITE, 'platformStone'),
      ...POSTERS.map(([from, to, color]) =>
        tube(point(0, 0, from), point(0, 0, to), 0.56, color),
      ),
      tube(point(0, 0, 2.52), point(0, 0, 2.62), 0.6, IRON, 'platformIron'),
      tube(point(0, 0, 2.62), point(0, 0, 2.74), 0.68, IRON, 'platformIron'),
      ...cone(ring(2.74, 0.66, 12), point(0, 0, 3.18), IRON),
      tube(point(0, 0, 3.12), point(0, 0, 3.32), 0.05, IRON, 'platformIron'),
    ],
  };
}

export function memorialPart(parent: string): Part {
  return {
    id: 'memorial',
    parent,
    origin: point(),
    anchors: { plaque: point(0, 0.56, 1.25), top: point(0, 0, 5.25) },
    shapes: [
      box(-1.2, -1.2, 0, 2.4, 2.4, 0.22, GRANITE, 'platformStone'),
      box(-0.9, -0.9, 0.22, 1.8, 1.8, 0.28, GRANITE, 'platformStone'),
      box(-0.55, -0.55, 0.5, 1.1, 1.1, 1.35, GRANITE, 'platformStone'),
      box(-0.65, -0.65, 1.85, 1.3, 1.3, 0.16, GRANITE, 'platformStone'),
      ...frustum(square(2.01, 0.42), square(4.7, 0.24), GRANITE),
      ...cone(square(4.7, 0.24), point(0, 0, 5.05), GRANITE),
      box(-0.32, 0.55, 0.85, 0.64, 0.03, 0.5, BRONZE),
      box(-0.18, 0.55, 2.6, 0.36, 0.03, 0.36, BRONZE),
      ...memorialFence(),
    ],
  };
}

function memorialFence(): Shape[] {
  const half = 1.65,
    corners = square(0, half);
  return [
    ...corners.map((p) =>
      box(
        p.x - 0.07,
        p.y - 0.07,
        0,
        0.14,
        0.14,
        0.62,
        GRANITE,
        'platformStone',
      ),
    ),
    ...corners.map((p, i) => {
      const q = corners[(i + 1) % 4];
      return tube(
        point(p.x, p.y, 0.5),
        point(q.x, q.y, 0.5),
        0.018,
        IRON,
        'platformIron',
      );
    }),
  ];
}
