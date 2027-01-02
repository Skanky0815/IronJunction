import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

export const brick = 0x984730;
const zinc = 0xb1b1a6;
const timber = 0x533d32;
const overhang = 0.66;
const sides = [-1, 1];

type House = {
  halfWidth: number;
  halfDepth: number;
  eave: number;
  rise: number;
  chimneyX: number;
  porch?: number;
};

export function depotPart(
  id: string,
  shapes: Part['shapes'],
  origin = point(),
  yaw = 0,
): Part {
  return { id: 'depot-office:' + id, origin, yaw, shapes };
}

function foundation(x: number, y: number) {
  const w = 2 * x,
    d = 2 * y;
  return [
    box(
      -x - 0.42,
      -y - 0.42,
      -0.02,
      w + 0.84,
      d + 1.9,
      0.06,
      0x948b7c,
      'paving',
    ),
    box(
      -x - 0.06,
      -y - 0.06,
      0.04,
      w + 0.12,
      d + 0.12,
      0.23,
      0x887968,
      'platformStone',
    ),
  ];
}

function walls({ halfWidth: x, halfDepth: y, eave: h, rise }: House) {
  const w = 2 * x,
    d = 2 * y;
  const gable = (u: number) =>
    surface(
      [point(u, -y, h), point(u, y, h), point(u, 0, h + rise)],
      brick,
      'hutBrick',
    );
  return [
    ...foundation(x, y),
    box(-x, -y, 0.27, w, d, h - 0.27, brick, 'hutBrick'),
    box(
      -x - 0.07,
      -y - 0.07,
      h - 0.33,
      w + 0.14,
      d + 0.14,
      0.13,
      brick,
      'hutBrick',
    ),
    gable(x),
    gable(-x),
  ];
}

function gableTruss(
  { halfWidth, halfDepth: y, eave: h, rise }: House,
  s: number,
) {
  const x = s * (halfWidth + 0.43);
  const a = point(x, 0, h + rise - 0.11);
  const beam = (t: number) =>
    point(x, t * (y + 0.57), h - 0.11 - (rise * 0.57) / y);
  const brace = (t: number) => point(x, t * y * 0.57, h - 0.25);
  return [
    tube(beam(-1), beam(1), 0.075, timber, 'hutTimber'),
    tube(a, point(x, 0, h - 0.29), 0.073, timber, 'hutTimber'),
    ...sides.flatMap((t) => [
      tube(beam(t), a, 0.083, timber, 'hutTimber'),
      tube(brace(t), a, 0.06, timber, 'hutTimber'),
      box(
        Math.min(x, s * halfWidth) - 0.07,
        t * y - 0.08,
        h - 0.28,
        0.57,
        0.16,
        0.17,
        timber,
        'hutTimber',
      ),
    ]),
  ];
}

function roofSlope({ halfWidth, halfDepth, eave, rise }: House, s: number) {
  const x = halfWidth + overhang,
    y = s * (halfDepth + overhang);
  const h = eave - (rise * overhang) / halfDepth,
    z = eave + rise;
  const top = (u: number, dz = 0) => point(u, 0, z + dz);
  const edge = (u: number, dz = 0) => point(u, y, h + dz);
  return [
    surface([top(-x), top(x), edge(x), edge(-x)], 0x586062, 'stationSlate'),
    surface(
      [edge(-x), edge(x), edge(x, -0.09), edge(-x, -0.09)],
      timber,
      'hutTimber',
    ),
    ...sides.map((t) =>
      surface(
        [top(t * x), edge(t * x), edge(t * x, -0.12), top(t * x, -0.12)],
        timber,
        'hutTimber',
      ),
    ),
    ...roofSeams(x, y, h, z),
  ];
}

function roofSeams(x: number, y: number, h: number, z: number) {
  const n = Math.round((2 * x) / 1.02);
  return Array.from({ length: n - 1 }, (_, i) => {
    const u = x * ((2 * (i + 1)) / n - 1);
    const a = point(u, 0, z + 0.012),
      b = point(u, y, h + 0.012);
    return surface(
      [a, b, { ...b, x: u + 0.027 }, { ...a, x: u + 0.027 }],
      0x485052,
    );
  });
}

function drainage(house: House, s: number) {
  const { halfWidth: x, halfDepth: y, eave, rise, porch } = house;
  const z = eave - (rise * overhang) / y - 0.075;
  const edge = (u: number) => point(u, s * (y + overhang), z);
  const gutter = (a: number, b: number) =>
    tube(edge(a), edge(b), 0.073, zinc, 'stationPaint');
  const start = -x - overhang,
    end = x + overhang;
  return [
    ...(s > 0 && porch !== undefined
      ? [gutter(start, porch - 1.6), gutter(porch + 1.6, end)]
      : [gutter(start, end)]),
    ...sides.flatMap((t) => {
      const u = t * (x - 0.13);
      const pipe = (h: number) => point(u, s * (y + 0.11), h);
      return [
        tube(edge(u), pipe(z - 0.46), 0.054, zinc, 'stationPaint'),
        tube(pipe(z - 0.46), pipe(0.75), 0.054, zinc, 'stationPaint'),
        tube(pipe(0.76), pipe(0.1), 0.074, 0x403f38, 'platformIron'),
      ];
    }),
  ];
}

function chimney({ chimneyX, eave, rise }: House) {
  return depotPart(
    'chimney',
    [
      box(-0.26, -0.27, -0.42, 0.52, 0.54, 1.56, brick, 'hutBrick'),
      box(-0.3, -0.31, 0.94, 0.6, 0.62, 0.09, brick, 'hutBrick'),
      box(-0.34, -0.35, 1.12, 0.68, 0.7, 0.11, brick, 'hutBrick'),
      box(-0.18, -0.19, 1.23, 0.36, 0.38, 0.01, 0x342c28),
    ],
    point(chimneyX, -0.55, eave + rise),
  );
}

export function depotShell(house: House) {
  return [
    depotPart('masonry', walls(house)),
    depotPart(
      'roof',
      sides.flatMap((s) => [
        ...gableTruss(house, s),
        ...roofSlope(house, s),
        ...drainage(house, s),
      ]),
    ),
    chimney(house),
  ];
}
