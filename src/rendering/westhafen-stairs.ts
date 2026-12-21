import type { FootbridgePlan, HallPlan } from '../levels/station-structures';
import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { BED_TOP } from './track-style';
import { PLATFORM_HEIGHT } from './platform-deck';

const iron = 0x354c48,
  trim = 0xc6aa76,
  stone = 0xb3a38d;
const floor = BED_TOP + PLATFORM_HEIGHT;
const rise = (5.83 - floor) / 34;
const stairStart = -8;
const run = 17 * 0.31;
const sides = [-1, 1];
const beam = (
  x: number,
  y: number,
  z: number,
  dx: number,
  dz: number,
  r = 0.055,
) => tube(point(x, y, z), point(x + dx, y, z + dz), r, iron, 'platformIron');

function railing(
  x: number,
  y: number,
  z: number,
  length: number,
  fall: number,
  count: number,
) {
  return [
    beam(x, y, z + 1.05, length, -fall, 0.052),
    beam(x, y, z + 0.52, length, -fall, 0.032),
    ...Array.from({ length: count + 1 }, (_, i) =>
      beam(x + (length * i) / count, y, z - (fall * i) / count, 0, 1.05, 0.041),
    ),
  ];
}

function walkway() {
  return [
    box(-13, -1.23, 5.5, 5, 2.46, 0.33, iron, 'platformIron'),
    box(-13, -1.12, 5.78, 5, 2.24, 0.055, stone, 'platformStone'),
    ...sides.flatMap((s) => [
      beam(-12.6, s * 1.21, 5.54, 0, 2.97, 0.07),
      ...railing(-13, s * 1.14, 5.83, 5, 0, 4),
      ...Array.from({ length: 2 }, (_, i) =>
        beam(
          -13 + i * 2.5,
          s * 1.16,
          i % 2 ? 6.86 : 5.84,
          2.5,
          i % 2 ? -1.02 : 1.02,
        ),
      ),
      box(-13, s * 1.21 - 0.045, 5.74, 5, 0.09, 0.085, trim, 'stationPaint'),
    ]),
  ];
}

function flight(x: number, z: number) {
  return [
    ...Array.from({ length: 17 }, (_, i) =>
      step(x + i * 0.31, z - (i + 1) * rise),
    ).flat(),
    ...sides.flatMap((s) => [
      beam(x, 1.13 * s, z - 0.18, run, -17 * rise, 0.14),
      ...railing(x, 1.13 * s, z, run, 17 * rise, 5),
    ]),
  ];
}

function landing() {
  const x = stairStart + run,
    z = 5.83 - 17 * rise;
  return [
    box(x, -1.18, z - 0.22, 1.8, 2.36, 0.22, stone, 'platformStone'),
    ...sides.flatMap((s) => [
      ...railing(x, s * 1.13, z, 1.8, 0, 2),
      beam(x, s * 1.13, z - 0.19, 1.8, 0, 0.13),
      ...[
        [stairStart, 5.5],
        [x + 0.9, z - 0.22],
      ].flatMap(([a, h]) => [...column(a, s, h)]),
    ]),
  ];
}

export function stairParts({ spacing, labels }: HallPlan): Part[] {
  return sides.flatMap((side) =>
    stairs(labels[side < 0 ? 0 : 1], side * (spacing / 2 + 3.55)),
  );
}

function stairs(id: string, y: number): Part[] {
  return [
    { id: id + ':walk', origin: point(0, y), shapes: walkway() },
    {
      id: id + ':steps',
      origin: point(0, y),
      shapes: stepShapes(),
    },
  ];
}

function column(a: number, s: number, h: number) {
  return [
    box(a - 0.12, s - 0.12, floor, 0.24, 0.24, h - floor, iron, 'platformIron'),
    box(a - 0.23, s - 0.23, floor, 0.46, 0.46, 0.32, stone, 'platformStone'),
    beam(a, s, h - 0.91, 0.83, 0.91, 0.074),
    beam(a, s, h - 0.91, -0.83, 0.91, 0.074),
  ];
}

function step(x: number, z: number) {
  return [
    box(x, -1.12, z - rise, 0.31, 2.24, rise, stone, 'platformStone'),
    box(x + 0.25, -1.12, z - 0.032, 0.065, 2.24, 0.037, iron, 'platformIron'),
  ];
}

function girder(x: number, y: number, length: number) {
  const count = Math.ceil(length / 1.65),
    pitch = length / count;
  const rod = (a: number, b: number, z: number, h: number, r: number) =>
    tube(point(x, y + a, z), point(x, y + b, h), r, iron, 'platformIron');
  return [
    box(x - 0.08, y, 5.42, 0.16, length, 0.38, iron, 'platformIron'),
    box(x - 0.055, y, 6.84, 0.11, length, 0.09, trim, 'stationPaint'),
    rod(0, length, 6.31, 6.31, 0.035),
    ...Array.from({ length: count }, (_, i) => [
      rod(i * pitch, i * pitch, 5.75, 6.87, 0.05),
      rod(
        i * pitch,
        (i + 1) * pitch,
        i % 2 ? 6.83 : 5.84,
        i % 2 ? 5.84 : 6.83,
        0.043,
      ),
    ]).flat(),
    rod(length, length, 5.75, 6.87, 0.05),
  ];
}
function bridgeSpan(y: number, next: number) {
  const length = next - y;
  return [
    box(-1.25, y, 5.52, 2.5, length, 0.25, iron, 'platformIron'),
    box(-1.24, y, 5.77, 2.48, length, 0.06, stone, 'platformStone'),
    ...girder(-1.22, y, length),
    ...girder(1.22, y + 1.18, length - 2.36),
  ];
}
function bridgeLanding(id: string, y: number, end: number): Part {
  const origin = point(1.25 - stairStart, y);
  return {
    id: id + ':landing',
    origin,
    shapes: [
      ...sides.flatMap((s) => column(stairStart - 2.27, s, 5.53)),
      ...(end === 0
        ? []
        : [
            ...girder(stairStart - 2.47, Math.min(0, end * 1.18), 1.18),
            ...railing(stairStart - 2.5, end * 1.16, 5.83, 2.5, 0, 3),
            box(
              stairStart - 2.5,
              Math.min(0, end * 1.18),
              5.52,
              2.5,
              1.18,
              0.31,
              stone,
              'platformStone',
            ),
          ]),
    ],
  };
}
export function footbridgeParts({ landings }: FootbridgePlan): Part[] {
  const rows = [...landings].sort((a, b) => a.y - b.y);
  return rows.flatMap(({ id, y }, i) => {
    const next = rows[i + 1];
    return [
      bridgeLanding(id, y, i === 0 ? -1 : next ? 0 : 1),
      {
        id: id + ':steps',
        origin: point(1.25 - stairStart, y),
        shapes: stepShapes(),
      },
      ...(next
        ? [{ id: id + ':span', origin: point(), shapes: bridgeSpan(y, next.y) }]
        : []),
    ];
  });
}

function stepShapes() {
  return [
    ...flight(stairStart, 5.83),
    ...landing(),
    ...flight(stairStart + run + 1.8, 5.83 - rise * 17),
  ];
}
