import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { WATER_TOWER, TOWER_IRON, towerRing } from './water-tower-layout';

const SLATE = 0x5d6869;
const COURSES = 7;

export function towerRoof() {
  const { roofApothem, housingTop, roofTop } = WATER_TOWER,
    eave = towerRing(roofApothem, housingTop - 0.15),
    apex = point(0, 0, roofTop);
  return [
    ...eave.flatMap((p, i) => roofFace(p, eave[(i + 1) % eave.length], apex)),
    ...eave.map((p) => tube(p, apex, 0.05, 0x4a5354, 'stationSlate')),
    ...eaveBoards(eave),
    ...finial(roofTop),
  ];
}

function roofFace(a: Vec3, b: Vec3, apex: Vec3) {
  const at = (p: Vec3, t: number, lift = 0) =>
    point(
      p.x + (apex.x - p.x) * t,
      p.y + (apex.y - p.y) * t,
      p.z + (apex.z - p.z) * t + lift,
    );
  return [
    surface([a, b, apex], SLATE, 'stationSlate'),
    ...Array.from({ length: COURSES - 1 }, (_, i) => {
      const t = (i + 1) / COURSES;
      return surface(
        [
          at(a, t, 0.012),
          at(b, t, 0.012),
          at(b, t + 0.012, 0.012),
          at(a, t + 0.012, 0.012),
        ],
        0x434d4e,
      );
    }),
  ];
}

function eaveBoards(eave: Vec3[]) {
  return eave.map((p, i) => {
    const q = eave[(i + 1) % eave.length];
    return surface(
      [p, q, point(q.x, q.y, q.z - 0.22), point(p.x, p.y, p.z - 0.22)],
      0x5a4734,
      'hutTimber',
    );
  });
}

function finial(top: number) {
  return [
    tube(
      point(0, 0, top - 0.2),
      point(0, 0, top + 0.5),
      0.12,
      TOWER_IRON,
      'platformIron',
    ),
    tube(
      point(0, 0, top + 0.5),
      point(0, 0, top + 0.62),
      0.2,
      TOWER_IRON,
      'platformIron',
    ),
    tube(
      point(0, 0, top + 0.62),
      point(0, 0, top + 1.2),
      0.03,
      TOWER_IRON,
      'platformIron',
    ),
  ];
}
