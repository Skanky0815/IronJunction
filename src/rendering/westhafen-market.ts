import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { flowerBoxShapes } from './flower-box-model';
import { placedStationPerson } from './station-people-model';
import type { StationPerson } from './station-people-spec';

const cream = 0xf0dfb8,
  green = 0x304f43,
  wood = 0x885738,
  brass = 0xb88a48;
const pair = [-1, 1];
const part = (
  id: string,
  shapes: Part['shapes'],
  x = 0,
  y = 0,
  yaw = 0,
): Part => ({ id, origin: point(x, y), yaw, shapes });
const post = (x: number, y: number, h: number) =>
  box(x - 0.05, y - 0.05, 0, 0.1, 0.1, h, wood, 'timber');

function canopy(color: number) {
  return Array.from({ length: 10 }, (_, i) =>
    pair.flatMap((side) => {
      return stripe(color, i, side);
    }),
  ).flat();
}

function stripe(color: number, i: number, side: number) {
  const x = -2 + i * 0.4,
    y = side * 1.52;
  const shade = i % 2 ? cream : color;
  return [
    surface(
      [
        point(x, 0, 3),
        point(x + 0.4, 0, 3),
        point(x + 0.4, y, 2.32),
        point(x, y, 2.32),
      ],
      shade,
      'stationPaint',
    ),
    surface(
      [
        point(x, y, 2.32),
        point(x + 0.4, y, 2.32),
        point(x + 0.4, y, 2.12),
        point(x + 0.2, y, 2.04),
        point(x, y, 2.12),
      ],
      shade,
      'stationPaint',
    ),
  ];
}

function produce(x: number, color: number) {
  return [
    box(x - 0.46, 0.22, 0.85, 0.92, 0.72, 0.19, 0xad8152, 'platformWood'),
    box(x - 0.42, 0.25, 1.04, 0.84, 0.64, 0.04, 0x513627, 'platformWood'),
    ...Array.from({ length: 12 }, (_, i) => {
      const a = x - 0.31 + (i % 4) * 0.205,
        b = 0.36 + Math.floor(i / 4) * 0.21;
      return tube(
        point(a, b, 1.07),
        point(a, b, 1.16 + (i % 3) * 0.024),
        0.096,
        color,
        'flower',
      );
    }),
  ];
}

function stand(color: number, fruit: number[]) {
  return [
    ...canopy(color),
    ...pair.flatMap((s) => [post(s * 1.72, 0, 3), post(s * 1.62, 0.84, 2.6)]),
    box(-1.77, 0.12, 0.76, 3.54, 0.9, 0.09, wood, 'platformWood'),
    box(-1.64, 0.86, 0.06, 3.28, 0.09, 0.7, 0x996c40, 'platformWeatheredWood'),
    ...fruit.flatMap((c, i) => produce((i - 1) * 1.07, c)),
  ];
}

function crowd(
  id: string,
  kind: StationPerson,
  x: number,
  y: number,
  yaw: number,
): Part[] {
  return placedStationPerson(kind, point(x, y), yaw, false).map((p) => ({
    id: id + p.id,
    origin: p.position,
    yaw: p.angle,
    shapes: p.shapes,
  }));
}

const colors = [0xa44736, 0x476550, 0x50687b, 0xae793b];
const fruit = [0x9a3924, 0x879a45, 0xd39838, 0x698044];
export function marketParts(): Part[] {
  return [-1, 1].flatMap((s) =>
    [-10, -3.3, 3.3, 10].flatMap((x, i) => {
      return stallSet(x, i, s);
    }),
  );
}

function stallSet(x: number, i: number, s: number) {
  const key = s + ':' + i,
    k = i + (s > 0 ? 1 : 0);
  const goods = [0, 1, 2].map((j) => fruit[(k + j) % 4]);
  const angle = s > 0 ? Math.PI : 0;
  return [
    part('stall' + key, stand(colors[k % 4], goods), x, s * 3.35, angle),
    ...crowd(
      'vendor' + key,
      i % 2 ? 'worker' : 'countrywoman',
      x + 0.6,
      s * 3.8,
      angle,
    ),
    ...crowd(
      'buyer' + key,
      i % 2 ? 'lady' : 'traveller',
      x - 0.75,
      s * (1.55 + (i % 2) * 0.25),
      s < 0 ? Math.PI + 0.2 : -0.35,
    ),
  ];
}

function pavilionRoof() {
  return [
    box(-2.16, -1.7, 2.95, 4.32, 3.4, 0.15, green, 'platformGreenWood'),
    ...pair.flatMap((s) => [
      ...roofPanels(s),
      tube(
        point(s * 0.47, 0, 4.2),
        point(s * 0.47, 0, 4.57),
        0.085,
        brass,
        'platformIron',
      ),
    ]),
    tube(
      point(-0.62, 0, 4.22),
      point(0.62, 0, 4.22),
      0.085,
      green,
      'platformIron',
    ),
  ];
}

function newsFace() {
  return [
    box(-1.74, 1.24, 0.96, 3.48, 0.37, 0.11, wood, 'platformWood'),
    box(-1.67, 1.23, 2.34, 3.34, 0.08, 0.51, cream, 'stationPaint'),
    ...[-1.59, -0.84, 0.84, 1.59].map((x) =>
      box(x - 0.065, 1.2, 0.12, 0.13, 0.15, 2.85, green, 'platformGreenWood'),
    ),
    ...Array.from({ length: 6 }, (_, i) =>
      box(
        -1.45 + i * 0.5,
        1.29,
        1.07,
        0.42,
        0.29,
        0.12 + 0.04 * (i % 3),
        i % 2 ? 0xe5d6b3 : 0xcebc9c,
        'stationPaint',
      ),
    ),
    ...pair.flatMap((s) =>
      flowerBoxShapes(1, point(s * 0.84, 1.32, 0.42), 'mixed'),
    ),
  ];
}

export function kioskParts(): Part[] {
  return [
    part('bookstall', [
      box(-1.82, -1.37, 0, 3.64, 2.74, 0.19, 0xb6a68e, 'platformStone'),
      box(-1.65, -1.25, 0.19, 3.3, 2.5, 0.78, green, 'platformGreenWood'),
      box(-1.61, -1.22, 0.97, 3.22, 2.44, 1.36, 0x455557, 'windowGlass'),
      box(-1.67, -1.26, 2.33, 3.34, 2.52, 0.62, green, 'platformGreenWood'),
      ...pavilionRoof(),
    ]),
    part('papers', newsFace()),
    part('books', newsFace(), 0, 0, Math.PI),
    ...crowd('reader', 'traveller', 0.67, 2.15, 3.1),
    ...crowd('reader2', 'lady', -0.65, 2.3, 3.45),
  ];
}

export function fountainParts(): Part[] {
  const ring = (r: number, z: number, h: number, c: number) =>
    tube(point(0, 0, z), point(0, 0, z + h), r, c, 'platformStone');
  return [
    part('fountain', [
      ring(2.55, 0, 0.13, 0xa6957c),
      ring(2.24, 0.13, 0.47, 0x95836d),
      ring(2.34, 0.6, 0.14, 0xd3c3a4),
      tube(point(0, 0, 0.74), point(0, 0, 0.76), 2.06, 0x53817e, 'windowGlass'),
      ring(0.69, 0.76, 0.26, 0xd5c4a4),
      ring(0.38, 1.02, 1.05, 0x9b896f),
      ring(0.54, 2.07, 0.16, 0xd1bb93),
      tube(point(0, 0, 2.23), point(0, 0, 2.44), 1.04, green, 'platformIron'),
      tube(point(0, 0, 2.44), point(0, 0, 3.05), 0.13, green, 'platformIron'),
      ...Array.from({ length: 8 }, (_, i) => {
        const at = (d: number, z: number) =>
          point(
            Math.cos((i * Math.PI) / 4) * d,
            Math.sin((i * Math.PI) / 4) * d,
            z,
          );
        return [
          tube(at(0.87, 2.44), at(1.23, 2.31), 0.035, 0xabcecb),
          tube(at(1.23, 2.31), at(1.5, 1.74), 0.033, 0x80afa9),
          tube(at(1.5, 1.74), at(1.7, 0.76), 0.03, 0xa4c6bf),
        ];
      }).flat(),
    ]),
  ];
}

function roofPanels(s: number) {
  return [
    surface(
      [
        point(-2.16, 1.7 * s, 3.1),
        point(2.16, 1.7 * s, 3.1),
        point(0.58, 0, 4.23),
        point(-0.58, 0, 4.23),
      ],
      0x515e60,
      'stationSlate',
    ),
    surface(
      [
        point(2.16 * s, -1.7, 3.1),
        point(2.16 * s, 1.7, 3.1),
        point(0.58 * s, 0, 4.23),
      ],
      0x455657,
      'stationSlate',
    ),
  ];
}
