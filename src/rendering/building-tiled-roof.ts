import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { buildingRoofPoint, buildingRoofHeight } from './building-roof-layout';
import type { BuildingRoofProfile } from './building-roof-layout';

export function tiledRoofSheets(r: BuildingRoofProfile) {
  return (r.hip ? [false, true] : [false]).flatMap((end) =>
    [-1, 1].flatMap((side) =>
      Array.from({ length: 10 }, (_, row) =>
        tileCourse(r, end, side, row),
      ).flat(),
    ),
  );
}

function tileCourse(
  r: BuildingRoofProfile,
  end: boolean,
  side: number,
  row: number,
) {
  const from = row / 10;
  const width =
    2 *
    (end
      ? r.halfDepth * (1 - from)
      : r.halfLength - (r.hip ? (r.hipRun ?? r.halfDepth) * from : 0));
  const count = Math.max(1, Math.ceil(width / 0.28));
  return Array.from({ length: count }, (_, tile) =>
    roofTile(r, end, side, row, tile, count),
  ).flat();
}

function roofTile(
  r: BuildingRoofProfile,
  end: boolean,
  side: number,
  row: number,
  tile: number,
  count: number,
) {
  const from = row / 10,
    to = (row + 1) / 10;
  const corners = [
    [tile / count, from],
    [(tile + 1) / count, from],
    [(tile + 1) / count, to],
    [tile / count, to],
  ];
  const points = corners.map(([u, v]) => buildingRoofPoint(r, end, side, u, v));
  if (end && row === 9) points.splice(3, 1);
  const edge = points.slice(0, 2).map((p) => point(p.x, p.y, p.z - 0.03));
  return [
    { ...surface(points, 0x9f674c, 'hutRoof'), detail: 0 as const },
    surface([edge[0], edge[1], points[1], points[0]], 0x684d3e),
    tileJoint(points[0], points.at(-1)!),
  ];
}

function tileJoint(a: Vec3, b: Vec3) {
  return surface(
    [
      a,
      b,
      point(b.x + 0.006, b.y, b.z + 0.003),
      point(a.x + 0.006, a.y, a.z + 0.003),
    ],
    0x795b46,
  );
}

export function tiledRoofCaps(r: BuildingRoofProfile) {
  const peak = r.hip ? r.halfLength - (r.hipRun ?? r.halfDepth) : r.halfLength;
  const apex = (x: number) => point(x, 0, r.eave + r.rise + 0.025);
  const count = Math.ceil((peak * 2) / 0.28);
  return [
    ...Array.from({ length: count }, (_, i) =>
      tube(
        apex(-peak + i * ((2 * peak) / count)),
        apex(-peak + (i + 1) * ((2 * peak) / count) - 0.01),
        0.075,
        0xb17a55,
        'hutRoof',
      ),
    ),
    ...[-1, 1].flatMap((end) =>
      [-1, 1].map((side) =>
        tube(
          point(end * r.halfLength, side * r.halfDepth, r.eave + 0.025),
          apex(end * peak),
          r.hip ? 0.06 : 0.035,
          0xac7452,
          r.hip ? 'hutRoof' : 'hutTimber',
        ),
      ),
    ),
  ];
}

export function tiledRoofChimney(r: BuildingRoofProfile) {
  const top = r.eave + r.rise + 0.65;
  const corners = [
    [-0.21, -0.22],
    [0.21, -0.22],
    [0.21, 0.22],
    [-0.21, 0.22],
  ];
  const bottom = (x: number, y: number) =>
    point(x, y, buildingRoofHeight(r, x - 0.45, y - 0.55) + 0.025);
  return [
    ...corners.map(([x, y], i) => {
      const [nx, ny] = corners[(i + 1) % 4];
      return surface(
        [
          bottom(x, y),
          bottom(nx, ny),
          point(nx, ny, top - 0.1),
          point(x, y, top - 0.1),
        ],
        0xa16b50,
        'hutBrick',
      );
    }),
    box(-0.26, -0.27, top - 0.1, 0.52, 0.54, 0.1, 0xb6aa92, 'platformStone'),
    box(-0.14, -0.15, top + 0.003, 0.28, 0.3, 0.008, 0x30372f),
  ];
}

export function roofDrainage(r: BuildingRoofProfile) {
  const x = r.drainX ?? r.halfLength - 0.4;
  return [-1, 1].flatMap((side) => [
    tube(
      point(-r.halfLength, side * r.halfDepth, r.eave - 0.04),
      point(r.halfLength, side * r.halfDepth, r.eave - 0.04),
      0.045,
      0x68746c,
      'platformIron',
    ),
    tube(
      point(x, side * r.halfDepth, r.eave - 0.04),
      point(x, side * (r.halfDepth - 0.23), r.eave - 0.3),
      0.035,
      0x68746c,
      'platformIron',
    ),
    tube(
      point(x, side * (r.halfDepth - 0.23), r.eave - 0.3),
      point(x, side * (r.halfDepth - 0.23), 0.15),
      0.035,
      0x68746c,
      'platformIron',
    ),
  ]);
}
