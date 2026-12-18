import { point, type Part, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { QUAY_LEVEL, WATER_LEVEL } from './harbour-quay-model';

const brick = 0x984f35,
  iron = 0x354947,
  trim = 0xd4bd94;
const sides = [-1, 1];
const part = (id: string, shapes: Part['shapes']): Part => ({
  id: 'mill:' + id,
  origin: point(),
  shapes,
});
const beam = (a: Vec3, b: Vec3, r = 0.1) => tube(a, b, r, iron, 'platformIron');
const band = (z: number, h: number, w: number) =>
  box(-w, -w, z, 2 * w, 2 * w, h, trim, 'platformStone');

function windows(s: number) {
  return [-4, 0, 4].flatMap((x) =>
    [2, 6, 10, 14, 18.3]
      .filter((z) => s > 0 || x !== 0 || z !== 10)
      .flatMap((z) => [
        box(x - 0.8, 6 * s - 0.04, z, 1.6, 0.08, 2.1, 0x354549, 'windowGlass'),
        box(x - 0.055, 6 * s - 0.09, z, 0.11, 0.18, 2.1, iron, 'platformIron'),
        box(
          x - 0.95,
          6 * s - 0.16,
          z - 0.13,
          1.9,
          0.32,
          0.14,
          trim,
          'platformStone',
        ),
        ...(z < 14 ? [] : endPane(x, s, z)),
      ]),
  );
}

function endPane(x: number, s: number, z: number) {
  return [
    box(6 * s - 0.04, x - 0.8, z, 0.08, 1.6, 2.1, 0x354549, 'windowGlass'),
    box(
      6 * s - 0.16,
      x - 0.95,
      z - 0.13,
      0.32,
      1.9,
      0.14,
      trim,
      'platformStone',
    ),
  ];
}

function tower() {
  const rim = (i: number) =>
    point(i === 0 || i === 3 ? -6.5 : 6.5, i < 2 ? -6.5 : 6.5, 21.5);
  return part('tower', [
    box(-6, -6, 0, 12, 12, 21.35, brick, 'brick'),
    band(0, 0.86, 6.16),
    band(17.3, 0.32, 6.21),
    band(21, 0.5, 6.35),
    ...sides.flatMap((s) => [
      ...windows(s),
      ...[-5.7, -2, 2, 5.7].map((x) =>
        box(x - 0.21, s * 6 - 0.22, 0.86, 0.42, 0.44, 16.44, brick, 'brick'),
      ),
    ]),
    ...[0, 1, 2, 3].map((i) =>
      surface(
        [rim(i), rim((i + 1) % 4), point(0, 0, 26)],
        0x596566,
        'stationSlate',
      ),
    ),
    box(-1.28, -1.28, 24.95, 2.56, 2.56, 1.62, iron, 'platformIron'),
    box(-1.5, -1.5, 26.57, 3, 3, 0.18, 0x4a5353, 'stationSlate'),
    beam(point(0, 0, 26.7), point(0, 0, 29), 0.065),
  ]);
}

function truss(s: number) {
  const p = (i: number, z: number) => point(s * 1.25, -6 - 3 * i, z);
  return [
    ...[11, 13.4].map((z) => beam(p(0, z), p(5, z), 0.145)),
    ...[0, 1, 2, 3, 4].flatMap((i) => [
      beam(p(i, 11), p(i, 13.4)),
      beam(p(i, i % 2 ? 13.4 : 11), p(i + 1, i % 2 ? 11 : 13.4), 0.085),
    ]),
    beam(p(5, 11), p(5, 13.4)),
    beam(p(4, 11), point(s * 1.25, -17, 0), 0.19),
    beam(point(s * 1.25, -17, 6), p(3, 11), 0.13),
    box(s * 1.25 - 0.44, -17.44, 0, 0.88, 0.88, 0.84, trim, 'platformStone'),
  ];
}

function conveyor() {
  return part('bridge', [
    ...sides.flatMap(truss),
    box(-1.24, -21, 11, 2.48, 15, 0.19, iron, 'platformIron'),
    box(-0.74, -21, 11.19, 1.48, 15, 0.84, 0x967652, 'platformWeatheredWood'),
    box(-1.48, -21.2, 13.43, 2.96, 15.2, 0.17, 0x586365, 'roofingFelt'),
    box(-1.2, -21.5, 9.52, 2.4, 2.5, 1.48, 0x856548, 'platformWood'),
    beam(point(0, -20.4, 9.52), point(0, -24.5, 2.5), 0.54),
    beam(point(0, -24.5, 2.5), point(0, -24.5, -0.47), 0.42),
    ...sides.map((s) =>
      beam(point(s * 1.15, -21, 13.4), point(0, -24.5, 2.5), 0.045),
    ),
  ]);
}

export const millParts = () => [tower(), conveyor()];

export function landingParts() {
  const z = QUAY_LEVEL - WATER_LEVEL + 0.4;
  return [
    part('landing', [
      box(-10, -0.18, 0, 20, 0.85, z, 0x938676, 'platformStone'),
      box(-10, -0.23, z, 20, 0.95, 0.15, trim, 'platformStone'),
      ...sides.flatMap((s) => [
        beam(point(5 * s, 0.3, z + 0.15), point(5 * s, 0.3, z + 0.58), 0.16),
        beam(point(5 * s, 0.3, z + 0.58), point(5 * s, 0.3, z + 0.68), 0.24),
      ]),
    ]),
  ];
}
