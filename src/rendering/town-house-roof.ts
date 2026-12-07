import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { buildingRoofPoint } from './building-roof-layout';
import type { BuildingRoofProfile } from './building-roof-layout';
import { roofDrainage } from './building-tiled-roof';
import {
  townPart,
  townRoofRise,
  townHeight,
  townWidth,
  TOWN_PALETTES,
  type TownOptions,
} from './town-house-layout';
export function townRoof(o: TownOptions): Part[] {
  const r: BuildingRoofProfile = {
    halfLength: townWidth(o) / 2 + (o.form === 'row' ? 0 : 0.3),
    halfDepth: 4.5,
    eave: townHeight(o) + 0.02,
    rise: townRoofRise(o, 1),
    hip: o.roof === 'hip' || (o.roof === 'flat' && o.form !== 'row'),
    hipRun: 2.6,
    yaw: 0,
  };
  return [
    townPart('roof', roofPlanes(o, r)),
    townPart('roof-ends', roofEnds(o, r)),
    townPart('roof-caps', roofCaps(o, r)),
    townPart('rainwater', roofDrainage(r)),
    townPart('chimneys', chimneys(r)),
    ...dormers(o, r),
  ];
}
function roofPoint(
  o: TownOptions,
  r: BuildingRoofProfile,
  end: boolean,
  side: number,
  u: number,
  v: number,
) {
  const p = buildingRoofPoint(r, end, side, u, v);
  p.z = r.eave + townRoofRise(o, v);
  return p;
}
function roofPlanes(o: TownOptions, r: BuildingRoofProfile): Part['shapes'] {
  return (r.hip ? [false, true] : [false]).flatMap((end) =>
    [-1, 1].flatMap((side) =>
      Array.from({ length: 10 }, (_, row) => {
        const low = row / 10,
          high = (row + 1) / 10;
        const p = [
          [0, low],
          [1, low],
          [1, high],
          [0, high],
        ].map(([u, v]) => roofPoint(o, r, end, side, u, v));
        const edge = p.slice(0, 2).map((v) => point(v.x, v.y, v.z - 0.035));
        return [
          surface(
            p,
            o.roof === 'mansard' || o.roof === 'flat' ? 0x626e70 : 0xa97755,
            o.roof === 'flat' && row >= 3
              ? 'roofingFelt'
              : o.roof === 'mansard' || o.roof === 'flat'
                ? 'stationSlate'
                : 'hutRoof',
          ),
          surface([edge[0], edge[1], p[1], p[0]], 0x4e514a),
        ];
      }).flat(),
    ),
  );
}
function roofEnds(o: TownOptions, r: BuildingRoofProfile): Part['shapes'] {
  if (r.hip) return [];
  return [-1, 1].map((side) => {
    const x = (side * townWidth(o)) / 2;
    const points = [
      point(x, -4.2, r.eave - 0.2),
      ...Array.from({ length: 21 }, (_, i) => {
        const y = -4.2 + i * 0.42;
        return point(
          x,
          y,
          roofPoint(o, r, false, 1, 0.5, 1 - Math.abs(y) / r.halfDepth).z -
            0.04,
        );
      }),
      point(x, 4.2, r.eave - 0.2),
    ];
    return surface(
      points,
      TOWN_PALETTES[o.palette].wall,
      o.palette === 'brick' ? 'hutBrick' : 'townPlaster',
    );
  });
}
function roofCaps(o: TownOptions, r: BuildingRoofProfile): Part['shapes'] {
  if (o.roof === 'flat') return [];
  const x = r.halfLength - (r.hip ? 2.6 : 0),
    peak = r.eave + r.rise;
  return [
    tube(
      point(-x, 0, peak),
      point(x, 0, peak),
      0.08,
      o.roof === 'mansard' ? 0x5d6868 : 0x9b6849,
      o.roof === 'mansard' ? 'stationSlate' : 'hutRoof',
    ),
  ];
}
function chimneys(r: BuildingRoofProfile): Part['shapes'] {
  return [-1, 1].flatMap((s) => chimney(s * 2.9, r.eave + r.rise));
}
function chimney(x: number, z: number): Part['shapes'] {
  return [
    box(x - 0.3, -0.5, z - 0.55, 0.6, 0.6, 1.2, 0x92644c, 'hutBrick'),
    box(x - 0.35, -0.55, z + 0.65, 0.7, 0.7, 0.1, 0xa99c86, 'platformStone'),
    surface(
      [
        point(x - 0.22, -0.42, z + 0.752),
        point(x + 0.22, -0.42, z + 0.752),
        point(x + 0.22, 0.02, z + 0.752),
        point(x - 0.22, 0.02, z + 0.752),
      ],
      0x373d36,
    ),
  ];
}
function dormers(o: TownOptions, r: BuildingRoofProfile): Part[] {
  if (o.roof !== 'mansard' || o.roofDetail !== 'none') return [];
  return [-2.9, 2.9].map((x) => ({
    id: 'town:dormer:' + x,
    parent: 'town',
    origin: point(x, 4.0, r.eave + 0.9),
    shapes: dormerShapes(o),
    anchors: { window: point(0, 0.1, 0.65) },
  }));
}
function dormerShapes(o: TownOptions): Part['shapes'] {
  const c = TOWN_PALETTES[o.palette].trim;
  const p = (x: number, y: number, z: number): Vec3 => point(x, y, z);
  return [
    box(-0.65, -1.05, 0, 1.3, 1.05, 1.3, c, 'townPlaster'),
    box(-0.45, 0.01, 0.2, 0.9, 0.03, 0.95, 0x617a77),
    box(-0.025, 0.05, 0.2, 0.05, 0.04, 0.95, 0xe7dfcc),
    ...[-1, 1].map((s) =>
      surface(
        [
          p(s * 0.75, 0.15, 1.32),
          p(s * 0.75, -1.1, 1.32),
          p(0, -1.1, 1.8),
          p(0, 0.15, 1.8),
        ],
        0x687373,
        'stationSlate',
      ),
    ),
    surface(
      [p(-0.65, 0.01, 1.3), p(0.65, 0.01, 1.3), p(0, 0.01, 1.75)],
      c,
      'townPlaster',
    ),
  ];
}
