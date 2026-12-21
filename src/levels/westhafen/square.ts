import { blocks, streets } from './town';
import type { SquarePlan, Fixture, Paving } from '../station-structures';
const point = (x: number, y: number, z: number) => ({ x, y, z });
const strip = (
  x: number,
  y: number,
  z: number,
  width: number,
  depth: number,
  height: number,
  color: number,
  material: Paving['material'],
): Paving => ({ x, y, z, width, depth, height, color, material });
const path = (x: number, y: number, w: number, d: number, z = 0.05) =>
  strip(x, y, 0.005, w, d, z - 0.005, 0xbfb099, 'platformStone');
const street = (x: number, y: number, w: number, d: number) =>
  strip(x, y, 0.005, w, d, 0.062, 0x948774, 'paving');

function gardenStreets() {
  return [
    path(525, -66, 75, 1.9),
    path(529.5, -77.6, 1.5, 11.6),
    path(591, -77.6, 1.5, 11.6),
    street(526, -66, 73, 1.52),
    path(529.5, -93.5, 63, 4, 0.043),
    path(529.5, -83.5, 63, 6, 0.041),
    path(592.5, -105.1, 9, 39.1, 0.032),
    street(594.2, -105.1, 5.6, 39.1),
    path(521, -44.5, 8, 29.3),
    street(522.3, -44.5, 5.4, 26.5),
    path(456, -22, 65, 6.8, 0.051),
    path(457.5, -29.4, 63, 1.8, 0.046),
    street(456, -20, 66.3, 4),
    path(529, -18.5, 69, 3.3, 0.051),
    strip(452, -15.2, 0.005, 146, 2.1, 0.044, 0xb59f7e, 'platformGravel'),
    ...[465, 488, 513].map((x) => path(x, -29.4, 1.5, 7.4)),
    ...[488.4, 519.4, 555.4, 587.4].map((x) => path(x, -13.1, 2.4, 6.4)),
  ];
}

const paving = (
  x: number,
  y: number,
  w: number,
  d: number,
  z: number,
  color: number,
  stone = false,
) =>
  strip(
    x,
    y,
    0.005,
    w,
    d,
    z - 0.005,
    color,
    stone ? 'platformStone' : 'paving',
  );

function roads() {
  return [
    paving(-198, -51.5, 738, 7, 0.05, 0xa89b89),
    paving(-198, -89.5, 798, 6, 0.05, 0x998e7c),
    ...streets.flatMap((x) => [
      paving(x - 4.5, -105.1, 9, 53.6, 0.032, 0xbfb5a4, true),
      paving(x - 2.8, -105.1, 5.6, 53.6, 0.046, 0x978c7a),
    ]),
    ...blocks.flatMap((x, i) => [
      ...[-31.5, 30].flatMap((dx) => [
        paving(x + dx, -105.1, 1.5, 11.6, 0.044, 0xc7b99f, true),
        paving(x + dx, -77.5, 1.5, 20, 0.044, 0xc7b99f, true),
        ...(i >= 2
          ? [paving(x + dx, -41, 1.5, 11.6, 0.044, 0xc7b99f, true)]
          : []),
      ]),
      paving(x - 31.5, -57.5, 63, 6, 0.041, 0xc7b99f, true),
      paving(x - 31.5, -83.5, 63, 6, 0.043, 0xc7b99f, true),
      paving(x - 31.5, -93.5, 63, 4, 0.043, 0xc7b99f, true),
      ...(i >= 2
        ? [paving(x - 31.5, -44.5, 63, 3.5, 0.041, 0xbfb29e, true)]
        : []),
    ]),
  ];
}

function square() {
  return [
    paving(-51, -44.5, 72, 5.5, 0.055, 0xb9ae9a, true),
    paving(-51, -33, 72, 12.5, 0.055, 0xb9ae9a, true),
    ...[-51, -24, 10].map((x, i) =>
      paving(x, -39, i === 1 ? 18 : 11, 6, 0.055, 0xb9ae9a, true),
    ),
    paving(-51, -32, 72, 6, 0.071, 0x978977),
    ...[-51, 15].map((x) => paving(x, -44.5, 6, 12.5, 0.071, 0x978977)),
    ...[-40, -6].flatMap((x) => [
      ...[x, x + 15.7].map((a) => paving(a, -39, 0.3, 6, 0.26, 0xaca18d, true)),
      ...[-39, -33.3].map((y) =>
        paving(x + 0.3, y, 15.4, 0.3, 0.26, 0xaca18d, true),
      ),
    ]),
    paving(-22, 12, 11, 20, 0.055, 0xb3a38b, true),
  ];
}

function furniture(): Fixture[] {
  const lamps = [
    ...blocks.flatMap((x) =>
      [-24, 0, 24].map((dx) => point(x + dx, -52.3, 0.041)),
    ),
    ...[-42, -23, -7, 12].map((x) => point(x, -33.5, 0.055)),
    ...[-28, -2].map((x) => point(x, -22.3, 0.055)),
  ];
  return [
    ...lamps.map((origin, i) => ({
      kind: 'lamp' as const,
      origin,
      id: 'square-lamp' + i,
    })),
    ...[-36, -30, -2, 4].map((x) => ({
      kind: 'bench' as const,
      origin: point(x, -39.55, 0.055),
      yaw: Math.PI,
      id: 'bench' + x,
    })),
  ];
}

const people: SquarePlan['people'] = [
  ['countrywoman', 489.5, -11.2, 0.25, 0.055],
  ['child', 519.9, -14.5, 2.4, 0.055],
  ['worker', 551, -16.9, 0.7, 0.055],
  ['lady', 506, -42, 0.25, 0.055],
  ['traveller', 540, -65, 2.9, 0.055],
  ['lady', -12, -24, 0.8, 0.055],
  ['child', -11.2, -24.4, 1, 0.055],
  ['traveller', -18, -25, 2.6, 0.055],
  ['worker', -31, -24, 0, 0.055],
  ['countrywoman', -19, -35, 1.3, 0.055],
  ['traveller', -18, -36, 3.2, 0.055],
  ['lady', -9, -35, 2.4, 0.055],
  ['child', -9.75, -35.6, 1.9, 0.055],
  ['worker', -68, -40, 0.5, 0.055],
  ['traveller', -64, -39, 1.6, 0.055],
  ['lady', -103, -37, 1.8, 0.055],
  ['stationmaster', -21, -24, 1.1, 0.055],
  ['traveller', -22, -24, 0.3, 0.055],
  ['lady', -32, -52.8, 1.2, 0.055],
  ['worker', 44, -52.8, 2.1, 0.055],
  ['lady', 96, -23, 0.1, 0.055],
  ['worker', 172, -21.5, 2.6, 0.055],
  ['worker', -57, 17.5, 2.4, 0.055],
  ['traveller', -40, 16.7, 1.4, 0.055],
  ['worker', -31, 16, 0.2, 0.055],
  ['worker', -27, 24.3, 0.14, 0.055],
  ['lady', -33, -40, 1.5, 0.055],
  ['worker', 3, -39, 2, 0.055],
];
function boulevard() {
  return [
    ...gardenStreets(),
    paving(15, -22, 441, 10, 0.052, 0xbfb099, true),
    paving(15, -20, 441, 6, 0.067, 0x948774),
    paving(15, -27, 6, 7, 0.068, 0x948774),
    ...[21, 93, 165, 237, 309, 381, 453].flatMap((x) => [
      paving(x - 4, -44.5, 8, 22.5, 0.048, 0xc0b29c, true),
      paving(x - 2.7, -44.5, 5.4, 24.5, 0.066, 0x948774),
    ]),
    ...[57, 129, 201, 273, 345, 417].flatMap((x) => [
      paving(x - 32, -29.4, 64, 1.8, 0.046, 0xbcaf98, true),
      paving(x - 1.3, -27.6, 2.6, 5.6, 0.047, 0xbcaf98, true),
      paving(x - 31, -12, 62, 0.24, 0.15, 0xc8b89f, true),
    ]),
  ];
}

function marketPaving() {
  return [
    paving(-118.5, -44.5, 63, 18, 0.063, 0xa69680),
    paving(-118.5, -26.5, 63, 2, 0.07, 0xc4b49b, true),
    paving(-126, -44.5, 7.5, 24, 0.06, 0x908475),
    paving(-198, -44.5, 6, 24, 0.06, 0x908475),
    paving(-198, -23, 130, 5.6, 0.062, 0x908475),
    paving(-68, -22, 17, 2, 0.063, 0xc0ad95, true),
    paving(-61, -20, 2, 2, 0.065, 0xc0ad95, true),
    paving(-55.5, -44.5, 4.5, 18, 0.059, 0xbcb09e, true),
    ...[-112, -62].map((x) =>
      paving(x, -26.5, 3.8, 3.5, 0.068, 0xbeb39a, true),
    ),
    ...[-104, -72].map((x) => paving(x, -44.5, 2, 18, 0.07, 0xc2b59b, true)),
  ];
}

function gardenLamps(): Fixture[] {
  return [463, 482, 504, 518, 532, 554, 580, 596].map((x, i) => ({
    kind: 'lamp' as const,
    id: 'garden-lamp' + i,
    origin: point(x, -15.58, 0.052),
  }));
}

function avenue(): Fixture[] {
  return [
    ...gardenLamps(),
    ...[-117, -106, -68, -57].map((x) => ({
      kind: 'lamp' as const,
      id: 'market-lamp' + x,
      origin: point(x, -42, 0.063),
    })),
    ...[57, 129, 201, 273, 345, 417].flatMap((x) => [
      ...[-25, 0, 25].map((d) => ({
        kind: 'lamp' as const,
        id: 'avenue-lamp' + (x + d),
        origin: point(x + d, -13, 0.052),
      })),
      ...[-13, 13].map((d) => ({
        kind: 'bench' as const,
        id: 'park-bench' + (x + d),
        origin: point(x + d, -12.7, 0.052),
        yaw: Math.PI,
      })),
    ]),
    ...[-108, -93, -80, -64].map((x) => ({
      kind: 'bench' as const,
      id: 'market-bench' + x,
      origin: point(x, -25.5, 0.07),
      yaw: Math.PI,
    })),
  ];
}

function postalWalk() {
  const stone = 0xd6c6ab;
  return [
    paving(-34.8, 22.94, 12.8, 2.4, 0.079, stone, true),
    paving(-34.8, 32.45, 7.8, 1.3, 0.079, stone, true),
    paving(-29.5, 25.34, 2.5, 7.11, 0.079, stone, true),
    paving(-24.4, 18.2, 2.4, 4.74, 0.079, stone, true),
    ...[22.94, 25.22].map((y) =>
      paving(-29.5, y, 7.5, 0.12, 0.093, 0x94846d, true),
    ),
    ...[-29.5, -27.12].map((x) =>
      paving(x, 25.34, 0.12, 7.11, 0.093, 0x94846d, true),
    ),
  ];
}
function postYard() {
  return [
    ...postalWalk(),
    paving(-76, 14.4, 54, 18, 0.055, 0x928572),
    paving(-94, 17, 18, 14, 0.054, 0xab9a80, true),
    paving(-77, 15, 55, 3.2, 0.068, 0xb4a38c, true),
    paving(-116, 26, 22, 2.2, 0.063, 0xc2b190, true),
    ...[-113, -105, -98].map((x) =>
      paving(x, 24, 1.4, 6, 0.066, 0xb7aa94, true),
    ),

    strip(-118, 34, 0, 95, 0.12, 0.19, 0xa59376, 'platformStone'),
    ...[0.48, 1.03].map((z) =>
      strip(-118, 34, z, 95, 0.09, 0.08, 0x395148, 'platformIron'),
    ),
    ...Array.from({ length: 39 }, (_, i) =>
      strip(-118 + i * 2.5, 34, 0.15, 0.1, 0.12, 1, 0x395148, 'platformIron'),
    ),
  ];
}

function cleaningWalk() {
  const iron = 0x35463d;
  const shapes = [
    paving(-10, 31, 420, 3.8, 0.43, 0xcbbca3, true),
    paving(410, 33.66, 183.5, 1.14, 0.43, 0xcbbca3, true),
    paving(-10, 31, 420, 0.15, 0.46, 0xd1bb93, true),
    paving(-10, 34.8, 609, 0.16, 0.48, 0xb3a38b, true),
    ...[0.94, 1.48].map((z) =>
      strip(-10, 34.83, z, 609, 0.07, 0.07, iron, 'platformIron'),
    ),
    ...Array.from({ length: 204 }, (_, i) =>
      strip(-10 + i * 3, 34.81, 0.46, 0.1, 0.11, 1.08, iron, 'platformIron'),
    ),
    ...walkSteps(),
  ];
  return {
    shapes,
    lights: Array.from({ length: 20 }, (_, i) => ({
      kind: 'lamp' as const,
      id: 'walk-light:' + i,
      origin: point(4 + i * 30, 34.74, 0.43),
    })),
  };
}

function walkSteps() {
  return [
    ...[0, 1].map((i) =>
      strip(
        -9,
        31 + 0.32 * i,
        0.43,
        2,
        0.32,
        0.185 - i * 0.09,
        0xb3a38b,
        'platformStone',
      ),
    ),
    ...[0, 1].map((i) =>
      paving(-10.64 + i * 0.32, 31, 0.32, 1, 0.18 + i * 0.12, 0xb3a38b, true),
    ),
  ];
}

const walk = cleaningWalk();
export const forecourt: SquarePlan = {
  surfaces: [
    ...roads(),
    ...boulevard(),
    ...marketPaving(),
    ...square(),
    ...postYard(),
    ...walk.shapes,
  ],
  fixtures: [...furniture(), ...avenue(), ...walk.lights],
  people,
};
