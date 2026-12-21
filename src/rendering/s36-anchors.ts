import { S36 } from '../shared/s36-geometry';
import {
  drive,
  sides,
  axles,
  radius,
  swivel,
  pivot,
  type Bogies,
} from './s36-gear';
import { point as p, type Vec3 } from './modular/assembly';
import { COUPLING_PIN_Z, COUPLING_PIVOT_INSET } from './screw-coupling-model';
import { t11CrankPin, t11Crosshead, t11ValveLink } from './t11-kinematics';
export function s36Lamp(end: number, k: number) {
  return p(
    end > 0 ? (k ? 9.72 : 9.58) : -10.143,
    k * 0.795,
    end > 0 ? (k ? 1.64 : 3.076) : 2.19,
  );
}
export const s36Crew = {
  'crew:driver': p(-1.85, 0.94, 1.685),
  'crew:driver-rest': p(-1.85, 1.45, 2.815),
  'crew:fireman': p(-1.65, -0.94, 1.685),
};
const anchors = {
  ...s36Crew,
  chimney: S36.chimney,
  sand: S36.sand,
  coal: S36.coal,
  'hatch:sand': S36.sandHinge,
  'hinge:smokebox': S36.doorHinge,
  'steam:valve': S36.valve,
};
type Points = Record<string, Vec3>;
function bodyPoints(a: Points, s: number) {
  a['water:' + s] = S36.water(s);
  a['hatch:water:' + s] = S36.waterHinge(s);
  a['steam:' + s] = { ...S36.cylinder, y: s * S36.cylinder.y };

  for (const k of [-1, 0, 1]) {
    if (s < 0 && !k) continue;
    const lamp = s36Lamp(s, k);
    a['lamp:' + s + ':' + k] = lamp;
    a['light:' + s + ':' + k] = { ...lamp, x: lamp.x + s * 0.14 };
    if (k) a['tail:' + s + ':' + k] = lamp;
  }
}
function runningPoints(a: Points, s: number, phase: number, m: Bogies) {
  a['coupling:' + s] = p(
    s * (S36.half - COUPLING_PIVOT_INSET),
    0,
    COUPLING_PIN_Z,
  );
  a['couplingTrigger:' + s] = p(s * S36.half, 0, COUPLING_PIN_Z);
  const step = s > 0 ? S36.frontStep : S36.rearStep;
  a['shunter:' + s] = { ...step, y: s * step.y };
  for (const k of sides) {
    a['buffer:' + s + ':' + k] = p(s * S36.half, k * 0.875, 1.04);
    a['step:' + s + ':' + k] = { ...step, y: k * step.y };
  }
  axles.forEach((x, i) => {
    a['axle:' + i] = swivel(p(x, 0, radius(x)), pivot(x), m);
    a['wheel:' + i + ':' + s] = swivel(p(x, s * 0.7175, 0), pivot(x), m);
  });
  drive.axles.forEach((x, i) => {
    a['pin:' + i + ':' + s] = t11CrankPin(x, s, phase, drive);
  });
  a['cross:' + s] = t11Crosshead(s, phase, drive);
  for (const [key, value] of Object.entries(t11ValveLink(s, phase, drive)))
    a[key + ':' + s] = value;
}
export function s36Anchors(phase: number, chassis: boolean, m: Bogies) {
  const a: Points = chassis ? {} : { ...anchors };
  a['motion:drive-axle'] = p(3.32, 0, drive.radius);
  for (const s of sides) {
    runningPoints(a, s, phase, m);
    if (!chassis) bodyPoints(a, s);
  }
  for (const x of [S36.rear, S36.front, S36.leading, S36.trailing])
    a['bogie:' + x] = swivel(p(x, 0, 1.05), x, m);
  a['drawbar:engine'] = p(S36.joint, 0, 1.1);
  a['drawbar:tender'] = p(S36.tenderFront, 0, 1.1);
  return a;
}
