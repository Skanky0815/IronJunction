import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { townWall } from './town-house-walls';
import {
  townHeight,
  townLevel,
  townWidth,
  TOWN_PALETTES,
  type TownOptions,
} from './town-house-layout';
const ring = (radius: number, z: number) =>
  Array.from({ length: 8 }, (_, i) =>
    point(
      Math.cos((i * Math.PI) / 4) * radius,
      Math.sin((i * Math.PI) / 4) * radius,
      z,
    ),
  );
export function townTower(o: TownOptions): Part[] {
  if (o.tower === 'none') return [];
  return [
    {
      id: 'town:tower',
      parent: 'town',
      origin: point(townWidth(o) / 2 - 0.9, 3.3, townLevel(1)),
      shapes: [],
      anchors: { tip: point(0, 0, towerLift(o) + 7.35) },
    },
    ...ring(1.25, 0).flatMap((a, i, all) =>
      turretWall(o, a, all[(i + 1) % 8], i),
    ),
    {
      id: 'town:tower:cap',
      parent: 'town:tower',
      origin: point(),
      shapes: [
        ...towerCap(o),
        tube(
          point(0, 0, towerLift(o) + 6.95),
          point(0, 0, towerLift(o) + 7.35),
          0.025,
          0x4c5852,
          'platformIron',
        ),
      ],
    },
  ];
}
function turretWall(
  o: TownOptions,
  a: ReturnType<typeof point>,
  b: ReturnType<typeof point>,
  i: number,
): Part[] {
  const width = Math.hypot(b.x - a.x, b.y - a.y);
  const parts = townWall(
    'wall:' + i,
    width,
    towerLift(o) + 3.95,
    towerWindows(o),
    { ...o, decor: 'plain' },
    'town:tower',
  );
  parts[0].origin = point((a.x + b.x) / 2, (a.y + b.y) / 2);
  parts[0].yaw = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI;
  parts.push(turretCornice(o, a, b, parts[0].id));
  return parts;
}
function towerCap(o: TownOptions): Part['shapes'] {
  const profile =
    o.tower === 'pointed'
      ? [
          [1.42, 2.5],
          [0.02, 5.5],
        ]
      : [
          [1.42, 2.5],
          [1.32, 2.75],
          [0.82, 3.05],
          [0.65, 3.55],
          [0.82, 3.85],
          [0.76, 4.2],
          [0.38, 4.55],
          [0.03, 5.5],
        ];
  return profile.slice(1).flatMap(([r, z], level) => {
    const [br, bz] = profile[level],
      lower = ring(br, bz + 1.5 + towerLift(o)),
      upper = ring(r, z + 1.5 + towerLift(o));
    return lower.map((a, i) =>
      surface(
        [a, lower[(i + 1) % 8], upper[(i + 1) % 8], upper[i]],
        0x586967,
        'stationSlate',
      ),
    );
  });
}

function turretCornice(
  o: TownOptions,
  a: ReturnType<typeof point>,
  b: ReturnType<typeof point>,
  id: string,
): Part {
  return {
    id: id + ':cornice',
    parent: 'town:tower',
    origin: point(),
    shapes: [
      tube(
        point(a.x, a.y, towerLift(o) + 3.9),
        point(b.x, b.y, towerLift(o) + 3.9),
        0.085,
        TOWN_PALETTES[o.palette].trim,
        'platformStone',
      ),
    ],
  };
}

const towerLift = (o: TownOptions) => townHeight(o) + 0.15 - townLevel(1);
function towerWindows(o: TownOptions) {
  return [
    ...Array.from({ length: Number(o.floors) - 1 }, (_, i) => ({
      x: 0,
      z: 0.8 + i * 3.15,
      width: 0.56,
      height: 1.65,
    })),
    { x: 0, z: towerLift(o) + 1.9, width: 0.56, height: 1.24 },
  ];
}
