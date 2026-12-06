import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
import { workerOpening } from './worker-house-openings';
import { ESTATE, ESTATE_ENTRANCES, estateWalls } from './worker-estate-layout';
import type { EstateOpening } from './worker-estate-layout';
import { estateShutters, estateWindowSurround } from './worker-estate-shutters';
import { estateEntrance, rearStairs } from './worker-estate-entrance';

export function estateShell(
  walls = estateWalls(),
  entrances = ESTATE_ENTRANCES,
): Part[] {
  return walls.flatMap((wall) => {
    const id = `house:estate:${wall.id}`;
    return [
      {
        id,
        parent: 'house',
        origin: wall.origin,
        yaw: wall.yaw,
        shapes: [
          ...wallGrid(wall.width, wall.openings),
          ...cornice(wall.width),
        ],
      },
      ...wall.openings
        .filter((o) => !o.door || wall.id !== 'front')
        .flatMap((o, i) => estateOpening(id, i, o)),
      ...(wall.id === 'front'
        ? entrances.flatMap((x) => estateEntrance(id, x))
        : []),
      ...(wall.id === 'back'
        ? wall.openings.filter((o) => o.door).map((o) => rearStairs(id, o))
        : []),
    ];
  });
}
function wallGrid(width: number, holes: EstateOpening[]) {
  const levels = [
    ...new Set([
      0,
      ESTATE.base,
      ESTATE.eave,
      ...holes.flatMap((o) => [o.z, o.z + o.height]),
    ]),
  ].sort((a, b) => a - b);
  return levels.slice(1).flatMap((z, i) => wallRow(width, levels[i], z, holes));
}
function wallRow(
  width: number,
  low: number,
  z: number,
  holes: EstateOpening[],
) {
  const mid = (z + low) / 2;
  const edges = [
    -width / 2,
    ...holes
      .filter((o) => mid > o.z && mid < o.z + o.height)
      .sort((a, b) => a.x - b.x)
      .flatMap((o) => [o.x - o.width / 2, o.x + o.width / 2]),
    width / 2,
  ];
  return pairs(edges).map(([left, right]) =>
    wallBox(left, right, low, z, mid < ESTATE.base),
  );
}
const pairs = (edges: number[]) =>
  Array.from({ length: edges.length / 2 }, (_, k) => [
    edges[k * 2],
    edges[k * 2 + 1],
  ]).filter(([left, right]) => right - left > 1e-6);
const wallBox = (
  left: number,
  right: number,
  low: number,
  z: number,
  brick: boolean,
) =>
  box(
    left,
    -0.26,
    low,
    right - left,
    0.26,
    z - low,
    brick ? 0x9f6047 : 0xf0e8d2,
    brick ? 'hutBrick' : 'hutPlaster',
  );
function estateOpening(parent: string, i: number, o: EstateOpening): Part[] {
  const opening = workerOpening(parent, String(i), o, {
    flowers: o.flowers ?? false,
  });
  return [
    opening,
    {
      id: `${parent}:dress:${i}`,
      parent: opening.id,
      origin: point(),
      shapes: [
        ...estateWindowSurround(o.width, o.height),
        ...(o.shutters ? estateShutters(o.width, o.height) : []),
      ],
    },
  ];
}
function cornice(width: number) {
  const strip = (z: number, extra: number, d: number, h: number) =>
    box(
      -width / 2 - extra,
      -0.02,
      z,
      width + extra * 2,
      d,
      h,
      0xe9e0ca,
      'hutPlaster',
    );
  return [
    strip(ESTATE.eave - 0.18, 0.04, 0.15, 0.12),
    strip(ESTATE.eave - 0.06, 0.07, 0.23, 0.1),
    box(
      -width / 2,
      0.005,
      ESTATE.base - 0.04,
      width,
      0.07,
      0.06,
      0xb78265,
      'hutBrick',
    ),
  ];
}
