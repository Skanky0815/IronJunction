import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';

const IRON = 0x34483e;
const WOOD = 0x71664a;
export const BENCH_SEAT_HEIGHT = 0.475;

export function benchPart(): Part {
  return {
    id: 'bench',
    origin: point(),
    anchors: {
      seat: point(0, 0, BENCH_SEAT_HEIGHT),
      ...Object.fromEntries(
        [-1, 0, 1].map((i) => [
          `seat:${i}`,
          point(i * 0.62, 0, BENCH_SEAT_HEIGHT),
        ]),
      ),
    },
    shapes: [
      ...[-0.72, 0.72].flatMap(benchFrame),
      ...Array.from({ length: 4 }, (_, i) =>
        box(-1, -0.24 + i * 0.13, 0.43, 2, 0.105, 0.045, WOOD, 'platformWood'),
      ),
      ...[0.62, 0.78].map((z) =>
        box(-1, -0.3, z, 2, 0.045, 0.12, WOOD, 'platformWood'),
      ),
    ],
  };
}

function benchFrame(x: number) {
  return [
    tube(point(x, -0.21), point(x, -0.27, 0.9), 0.025, IRON, 'platformIron'),
    tube(point(x, 0.23), point(x, 0.19, 0.46), 0.025, IRON, 'platformIron'),
    tube(
      point(x, -0.24, 0.4),
      point(x, 0.24, 0.4),
      0.027,
      IRON,
      'platformIron',
    ),
    tube(
      point(x, -0.26, 0.66),
      point(x, 0.2, 0.66),
      0.022,
      IRON,
      'platformIron',
    ),
  ];
}

export function lampPart(lit: boolean): Part {
  return {
    id: 'lamp',
    origin: point(),
    anchors: { light: point(0, 0, 3.5) },
    shapes: [
      box(-0.2, -0.2, 0, 0.4, 0.4, 0.15, 0x8d8c7c, 'platformStone'),
      tube(point(), point(0, 0, 3.17), 0.055, IRON, 'platformIron'),
      tube(point(0, 0, 0.15), point(0, 0, 0.7), 0.09, IRON, 'platformIron'),
      box(-0.19, -0.19, 3.17, 0.38, 0.38, 0.07, IRON, 'platformIron'),
      box(
        -0.15,
        -0.15,
        3.24,
        0.3,
        0.3,
        0.48,
        lit ? 0xffdfa0 : 0x97aaa4,
        'litGlass',
      ),
      ...lampCollars(),
      ...lampFrame(),
      ...lampRoof(),
    ],
  };
}

function lampFrame() {
  return [-0.17, 0.17].flatMap((x) =>
    [-0.17, 0.17].map((y) =>
      tube(point(x, y, 3.22), point(x, y, 3.74), 0.017, IRON, 'platformIron'),
    ),
  );
}

function lampRoof() {
  const peak = point(0, 0, 3.94);
  const rim = [
    point(-0.26, -0.26, 3.74),
    point(0.26, -0.26, 3.74),
    point(0.26, 0.26, 3.74),
    point(-0.26, 0.26, 3.74),
  ];
  return rim.map((p, i) =>
    surface([p, rim[(i + 1) % 4], peak], IRON, 'platformIron'),
  );
}

function lampCollars() {
  return [0.18, 0.65, 3.08].map((z) =>
    tube(point(0, 0, z), point(0, 0, z + 0.08), 0.095, IRON, 'platformIron'),
  );
}
