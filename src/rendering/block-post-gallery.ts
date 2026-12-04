import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube } from './platform-primitives';

export function blockPostGallery(): Part[] {
  return [frontGallery(), doorGallery()];
}

function frontGallery(): Part {
  return {
    id: 'block-post:gallery-front',
    parent: 'block-post',
    origin: point(),
    anchors: {
      floor: point(-1.55, 2.42, 3.04),
      handrail: point(-1.55, 2.42, 3.9),
    },
    shapes: [
      box(-2.52, 1.8, 2.97, 1.87, 0.68, 0.07, 0x767a6a, 'platformIron'),
      ...rail(point(-2.48, 2.45, 3.04), point(-0.65, 2.45, 3.04)),
      ...rail(point(-0.65, 1.82, 3.04), point(-0.65, 2.45, 3.04)),
      ...[-1.3, -0.8].map((x) =>
        tube(
          point(x, 1.82, 2.35),
          point(x, 2.45, 2.96),
          0.035,
          0x3e4b40,
          'platformIron',
        ),
      ),
    ],
  };
}

function doorGallery(): Part {
  return {
    id: 'block-post:gallery-left',
    parent: 'block-post',
    origin: point(),
    anchors: { doorway: point(-2.1, 0, 3.04), corner: point(-2.2, 2.1, 3.04) },
    shapes: sideGallery(),
  };
}

function sideGallery() {
  return [
    box(-2.52, -0.7, 2.97, 0.62, 2.5, 0.07, 0x767a6a, 'platformIron'),
    ...rail(point(-2.48, -0.7, 3.04), point(-2.48, 2.45, 3.04)),
    ...[-0.4, 1.25].map((y) =>
      tube(
        point(-1.92, y, 2.35),
        point(-2.45, y, 2.96),
        0.035,
        0x3e4b40,
        'platformIron',
      ),
    ),
    ...rail(point(-1.92, -0.7, 3.04), point(-2.48, -0.7, 3.04)),
  ];
}

function rail(a: ReturnType<typeof point>, b: ReturnType<typeof point>) {
  const at = (t: number, z: number) =>
    point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + z);
  const count = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 0.65);
  return [
    ...[0.4, 0.86].map((z) =>
      tube(at(0, z), at(1, z), 0.022, 0x455448, 'platformIron'),
    ),
    ...Array.from({ length: count + 1 }, (_, i) =>
      tube(
        at(i / count, 0),
        at(i / count, 0.86),
        0.024,
        0x455448,
        'platformIron',
      ),
    ),
  ];
}
