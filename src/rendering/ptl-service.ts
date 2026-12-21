import { PTL } from '../shared/ptl-geometry';
import { point as p, type PlacedPart, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { part, black, sides } from './ptl-gear';
import { BAVARIAN_LOCO_PAINT as colors } from './bavarian-loco-paint';
import { tiltT11Part } from './t11-hinge';
import {
  exposedChamber,
  swivelDoor,
  workshopMotion,
  workshopParts,
} from './workshop-model';
export const closed = { water: 0, coal: 0, sand: 0, door: 0, cleaning: 0 };
export type PtlService = typeof closed & { remaining?: number | undefined };
function motion(m: PtlService) {
  return workshopMotion(m.cleaning, m.remaining ?? 11 - m.cleaning);
}

function coalLid(open: number) {
  const lid = part(
    'hatch:coal',
    [
      box(-0.74, -0.52, 0, 0.74, 1.04, 0.018, black, 'cabMetal'),
      ...sides.map((s) =>
        tube(
          p(-0.38, s * 0.05, 0.018),
          p(-0.38, s * 0.05, 0.075),
          0.018,
          black,
        ),
      ),
      tube(p(-0.38, -0.066, 0.075), p(-0.38, 0.066, 0.075), 0.018, black),
    ],
    PTL.coalHinge,
  );
  return tiltT11Part(lid, 'y', open * 1.41);
}
function roundLid(
  id: string,
  hinge: Vec3,
  r: number,
  height: number,
  opening: number,
) {
  return tiltT11Part(
    part(
      'hatch:' + id,
      [
        tube(p(r), p(r, 0, height), r, black),
        tube(p(0, -0.05), p(0, 0.05), 0.017, black),
      ],
      hinge,
    ),
    'y',
    -opening * 1.42,
  );
}
function frontRail(m: PtlService) {
  const open = m.cleaning ? motion(m).opening : m.door;
  const z = 2.16 - 0.49 * Math.min(1, open * 3);
  return part('hatch:rail', [
    tube(p(2.89, -0.44, z), p(2.89, 0.44, z), 0.024, black),
  ]);
}
export function serviceParts(m: PtlService, roof: boolean) {
  const door = part('smokebox-door', [
    tube(p(1.87, 0, 2.065), p(1.925, 0, 2.065), 0.46, colors.iron),
    tube(p(1.925, 0, 2.065), p(2, 0, 2.065), 0.395, black),
    tube(p(1.99, 0, 2.065), p(2.07, 0, 2.065), 0.065, colors.gold),
    tube(p(2.07, -0.19, 2.065), p(2.07, 0.19, 2.065), 0.022, black),
  ]);
  door.anchors = { hinge: PTL.doorHinge };
  return [
    door,
    frontRail(m),
    coalLid(m.coal),
    ...sides.map((s) =>
      roundLid('water:' + s, PTL.waterHinge(s), 0.19, 0.025, m.water),
    ),
    ...(roof ? [roundLid('sand', PTL.sandHinge, 0.165, 0.045, m.sand)] : []),
  ];
}
export function servicePose(parts: PlacedPart[], m: PtlService) {
  if (!m.door && !m.cleaning) return parts;
  return parts.flatMap((q) => {
    if (q.id !== 'ptl:smokebox-door') return [q];
    if (m.cleaning) return workshopParts(q, motion(m));
    return [swivelDoor(q, m.door), exposedChamber(q)];
  });
}
