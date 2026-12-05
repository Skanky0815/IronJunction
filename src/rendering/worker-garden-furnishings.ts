import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

export function workerShed(id = 'shed', parent = 'garden'): Part[] {
  return [
    {
      id,
      parent,
      origin: point(),
      anchors: {
        entrance: point(0, 1.02),
        west: point(-1.1),
        east: point(1.1),
      },
      shapes: shedBody(),
    },
    { id: `${id}:roof`, parent: id, origin: point(), shapes: shedRoof() },
  ];
}
function shedBody() {
  return [
    box(-1.1, -0.9, 0.05, 2.2, 1.8, 1.9, 0x74634c, 'platformWeatheredWood'),
    box(-0.43, 0.905, 0.07, 0.86, 0.045, 1.74, 0x655842, 'platformWood'),
    ...[-1, 1].map((s) =>
      box(
        s * 0.46 - 0.035,
        0.92,
        0.04,
        0.07,
        0.07,
        1.82,
        0x81705a,
        'platformWood',
      ),
    ),
    ...[0.35, 1.35].map((z) =>
      box(-0.4, 0.955, z, 0.8, 0.035, 0.075, 0x8b7b62, 'platformWood'),
    ),
    box(0.26, 0.994, 0.89, 0.045, 0.028, 0.1, 0x41433a),
  ];
}
function shedRoof() {
  return [
    surface(
      [
        point(-1.24, -1.05, 2.28),
        point(1.24, -1.05, 2.28),
        point(1.24, 1.08, 1.98),
        point(-1.24, 1.08, 1.98),
      ],
      0x525751,
      'roofingFelt',
    ),
    ...[-1.24, 1.24].map((x) =>
      surface(
        [
          point(x, -1.05, 1.93),
          point(x, 1.08, 1.93),
          point(x, 1.08, 1.98),
          point(x, -1.05, 2.28),
        ],
        0x75654f,
        'platformWeatheredWood',
      ),
    ),
    ...[-0.3, 0.4].map((y) =>
      box(-1.24, y, 2.132 - y * 0.141, 2.48, 0.025, 0.012, 0x414942),
    ),
  ];
}
export function workerLaundry(id = 'laundry', parent = 'garden'): Part {
  return {
    id,
    parent,
    origin: point(),
    anchors: { start: point(-1.8, 0, 1.9), end: point(1.8, 0, 1.9) },
    shapes: [
      ...[-1.8, 1.8].map((x) =>
        tube(point(x), point(x, 0, 1.96), 0.045, 0x8b7c61, 'platformWood'),
      ),
      tube(point(-1.8, 0, 1.9), point(0, 0, 1.83), 0.007, 0xa59c7d),
      tube(point(0, 0, 1.83), point(1.8, 0, 1.9), 0.007, 0xa59c7d),
      ...[-1.05, -0.05, 0.85].flatMap((x, i) => hangingLinen(x, i)),
    ],
  };
}
function hangingLinen(x: number, i: number) {
  const z = 1.84 + Math.abs(x) * 0.035,
    width = i === 1 ? 0.45 : 0.7,
    bottom = i === 1 ? 1.2 : 0.85;
  return [
    surface(
      [
        point(x - width / 2, 0, z),
        point(x + width / 2, 0, z),
        point(x + width / 2 - 0.03, 0.1, bottom),
        point(x - width / 2 + 0.015, 0.04, bottom + 0.04),
      ],
      i === 1 ? 0xc3bb9d : 0xeee8d7,
    ),
    ...[-1, 1].map((s) =>
      box(
        x + s * (width / 2 - 0.06),
        -0.025,
        z - 0.045,
        0.025,
        0.05,
        0.085,
        0xb8a37b,
      ),
    ),
  ];
}
export function workerBarrel(id = 'barrel', parent = 'garden'): Part {
  return {
    id,
    parent,
    origin: point(),
    anchors: { water: point(0, 0, 0.75) },
    shapes: [
      tube(
        point(0, 0, 0.03),
        point(0, 0, 0.77),
        0.29,
        0x746046,
        'platformWood',
      ),
      tube(point(0, 0, 0.779), point(0, 0, 0.785), 0.24, 0x434d42),
      ...[0.16, 0.63].map((z) =>
        tube(point(0, 0, z), point(0, 0, z + 0.035), 0.295, 0x4f5248),
      ),
    ],
  };
}
