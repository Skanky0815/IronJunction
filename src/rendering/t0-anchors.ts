import { point as p, type Vec3 } from './modular/assembly';
import { cityLayouts } from './t11-layout';
import { t0Sand, t0Inlets } from '../shared/t11-geometry';
const g = cityLayouts.t0;
const rear = g.axles[0],
  front = g.leadingAxle,
  r = g.radius,
  sides = [-1, 1];
export function omnibusAnchors() {
  const a: Record<string, Vec3> = {
    'smoke:chimney': p(g.chimney, 0, g.height),
    'motion:drive-axle': p(rear, 0, r),
    'crew:driver-rest': p(-1.88, 0.8, 1.205),
    'crew:driver': p(-1.61, 0.71, 1.205),
    'crew:fireman': p(-1.61, -0.71, 1.205),
    'coal:fill': t0Inlets.coal,
    'water:right': t0Inlets.water,
  };
  for (const s of sides) {
    a['coupling:' + s] = p(s * 3, 0, 1.04);
    a['couplingTrigger:' + s] = p(s * 3.2, 0, 1.04);
    a['wheel:0:' + s] = p(rear, s * 0.7175, 0);
    a['wheel:1:' + s] = p(front, s * 0.7175, 0);
    a['sand:' + s] = t0Sand(s);
    a['crew:' + s] = p(-2.04, s * 1.35, 1.205);

    for (const d of sides) {
      a['buffer:' + s + ':' + d] = p(s * 3.2, d * 0.875, 1.04);
      a['lamp:' + s + ':' + d] = lamp(s, d);
      a['light:' + s + ':' + d] = p(lamp(s, d).x + 0.11 * s, d * 0.99, 1.41);
    }
  }
  return a;
}
export function lamp(end: number, s: number) {
  return p(end === 1 ? 2.48 : -2.89, s * 0.99, 1.41);
}
