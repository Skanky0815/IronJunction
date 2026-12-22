import { ITV } from '../shared/itv-geometry';
import { piece, sides } from './itv-gear';
import { point as p, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { tiltT11Part } from './t11-hinge';
import { LOCO_PAINT as c } from './loco-paint';

export type ItvService = {
  coal?: number;
  water?: number;
  sand?: number;
  door?: number;
  cleaning?: number;
  remaining?: number | undefined;
};
const waterRadius = 0.252,
  sandRadius = 0.13;
export function serviceAnchors() {
  const a: Record<string, Vec3> = {
    'smokebox:hinge': ITV.doorHinge,
    coal: ITV.coal,
    'hatch:coal': ITV.coalHinge,
    sand: ITV.sand,
    'hatch:sand': hinge(ITV.sand, sandRadius),
    'steam:valve': ITV.valve,
    chimney: ITV.chimney,
  };
  for (const s of sides) {
    a['water:' + s] = ITV.water(s);
    a['hatch:water:' + s] = hinge(ITV.water(s), waterRadius);
    a['shunter:' + s] = { ...ITV.step, y: s * ITV.step.y };
  }
  return a;
}
function hinge(center: Vec3, r: number) {
  return { ...center, x: center.x - r };
}
function lid(id: string, center: Vec3, r: number, opening = 0) {
  return tiltT11Part(
    piece(
      'hatch:' + id,
      [
        tube(p(r), p(r, 0, 0.042), r, c.green, 'locomotivePaint'),
        tube(p(r, -0.07, 0.06), p(r, 0.07, 0.06), 0.022, c.black),
      ],
      hinge(center, r),
    ),
    'y',
    -opening * 1.45,
  );
}
function coverFittings(s: number) {
  return [
    tube(p(0, s * 0.91 - 0.085), p(0, s * 0.91 + 0.085), 0.034, c.black),
    box(-0.2, s * 0.91 - 0.035, 0.035, 0.2, 0.07, 0.012, c.darkRed),
    tube(p(-0.95, s * 0.83, 0.049), p(-0.95, s * 0.83, 0.104), 0.018, c.black),
    tube(p(-0.95, s * 0.83, 0.104), p(-0.82, s * 0.83, 0.104), 0.018, c.black),
    tube(p(-0.82, s * 0.83, 0.104), p(-0.82, s * 0.83, 0.049), 0.018, c.black),
  ];
}
function cover(opening = 0) {
  return tiltT11Part(
    piece(
      'hatch:coal',
      [
        box(-1.08, -1.364, 0, 1.08, 2.728, 0.035, c.black, 'cabMetal'),
        ...sides.flatMap(coverFittings),
      ],
      ITV.coalHinge,
    ),
    'y',
    opening * 1.35,
  );
}
export function itvLids(m: ItvService) {
  return [
    cover(m.coal),
    lid('sand', ITV.sand, sandRadius, m.sand),
    ...sides.map((s) => lid('water:' + s, ITV.water(s), waterRadius, m.water)),
  ];
}
