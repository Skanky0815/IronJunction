import { townBalconies } from './town-house-balcony';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { townWall } from './town-house-walls';
import {
  townHeight,
  townLevel,
  townStreetPaint,
  TOWN_PALETTES,
  type TownOptions,
} from './town-house-layout';
export function townBay(o: TownOptions): Part[] {
  o = townStreetPaint(o);
  if (o.bay === 'none') return [];
  if (o.bay.startsWith('balcony')) return townBalconies(o);
  const z = townLevel(1),
    h = townHeight(o) - z - 0.3,
    polygon = o.bay === 'polygon';
  const outline = bayOutline(polygon);
  return [
    bayRoot(o, outline, z, h),
    ...outline.slice(1).flatMap((p, i) => bayWall(o, outline[i], p, i, h)),
    ...bayBrackets(o),
  ];
}
function bayWall(
  o: TownOptions,
  a: number[],
  b: number[],
  index: number,
  h: number,
): Part[] {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    width = Math.hypot(dx, dy);
  const openings =
    width > 0.7
      ? Array.from({ length: Number(o.floors) - 1 }, (_, i) => ({
          x: 0,
          z: 0.8 + i * 3.15,
          width: Math.min(1.05, width - 0.28),
          height: 1.65,
        }))
      : [];
  const parts = townWall('face:' + index, width, h, openings, o, 'town:bay');
  parts[0].origin = point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  parts[0].yaw = Math.atan2(dy, dx);
  return parts;
}

const bayOutline = (polygon: boolean) =>
  polygon
    ? [
        [-1.3, 0],
        [-1.3, 0.5],
        [-0.85, 1.15],
        [0.85, 1.15],
        [1.3, 0.5],
        [1.3, 0],
      ]
    : [
        [-1.25, 0],
        [-1.25, 1.1],
        [1.25, 1.1],
        [1.25, 0],
      ];

function bayBrackets(o: TownOptions): Part[] {
  return [-1, 1].map((s) => ({
    id: 'town:bay:bracket:' + s,
    parent: 'town:bay',
    origin: point(s * 0.8, 0, -0.65),
    shapes: [
      box(
        -0.14,
        0,
        0,
        0.28,
        0.3,
        0.65,
        TOWN_PALETTES[o.palette].trim,
        'platformStone',
      ),
      surface(
        [point(-0.14, 0, 0), point(-0.14, 1, 0.65), point(-0.14, 0, 0.65)],
        TOWN_PALETTES[o.palette].trim,
        'platformStone',
      ),
    ],
  }));
}

function bayRoot(
  o: TownOptions,
  outline: number[][],
  z: number,
  h: number,
): Part {
  return {
    id: 'town:bay',
    parent: 'town',
    origin: point(0, 4.2, z),
    shapes: [
      surface(
        outline.map(([x, y]) => point(x, y, -0.1)),
        TOWN_PALETTES[o.palette].trim,
        'platformStone',
      ),
      surface(
        outline.map(([x, y]) => point(x * 1.05, y * 1.05, h + 0.12)),
        0x56655f,
        'stationSlate',
      ),
    ],
    anchors: { front: point(0, 1.15, h / 2) },
  };
}
