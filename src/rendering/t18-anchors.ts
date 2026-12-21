import { T18 } from '../shared/t18-geometry';
import { point as p, type Vec3 } from './modular/assembly';
import { COUPLING_PIN_Z, COUPLING_PIVOT_INSET } from './screw-coupling-model';
import { drive, sides } from './t18-gear';
import { coalHinge, waterHinge, sandHinge, doorOffset } from './t18-service';
import { T161 } from '../shared/t161-geometry';
import { t11CrankPin, t11Crosshead, t11ValveLink } from './t11-kinematics';

export const lampOffset = 0.9,
  rearLampOffset = 1.18,
  lampX = 6.55;
export function lampPosition(s: number, k: number) {
  const x = s > 0 ? (k ? lampX : 6.16) : k ? -6.96 : -5.82,
    y = k * (s > 0 ? lampOffset : rearLampOffset),
    h = k ? (s > 0 ? 1.87 : 1.89) : s > 0 ? 3.34 : 3.72;
  return p(x, y, h);
}
export const anchors = {
  chimney: T18.chimney,
  sand: T18.sand,
  coal: T18.coal,
  'water:-1': T18.water(-1),
  'water:1': T18.water(1),
  'hatch:water:-1': waterHinge(-1),
  'hatch:water:1': waterHinge(1),
  'hatch:coal': coalHinge,
  'hatch:sand': sandHinge,
  'hinge:smokebox': p(
    T161.doorHinge.x + doorOffset,
    T161.doorHinge.y,
    T161.boilerZ,
  ),
  'crew:driver': p(-3.39, 0.96, 1.71),
  'crew:driver-rest': p(-3.36, 1.45, 2.805),
  'crew:fireman': p(-3.76, -0.86, 1.71),
  'steam:valve': T18.valve,
};
type Points = Record<string, Vec3>;
function bodyPoints(a: Points, s: number) {
  a['steam:' + s] = { ...T18.cylinder, y: s * T18.cylinder.y };
  a['door:hinge:' + s] = p(-4.42, s * 1.425, 1.58);
  for (const k of [-1, 0, 1]) {
    const lamp = lampPosition(s, k);
    a['lamp:' + s + ':' + k] = lamp;
    a['light:' + s + ':' + k] = { ...lamp, x: lamp.x + s * 0.127 };
    if (k) a['tail:' + s + ':' + k] = lamp;
  }
}
function runningPoints(a: Points, s: number, phase: number) {
  a['coupling:' + s] = p(s * (7.4 - COUPLING_PIVOT_INSET), 0, COUPLING_PIN_Z);
  a['couplingTrigger:' + s] = p(s * 7.4, 0, COUPLING_PIN_Z);
  a['shunter:' + s] = { ...T18.shunter, y: s * T18.shunter.y };
  a['bogie:' + s] = p(s * 4.75, 0, 1.05);
  for (const k of sides)
    a['buffer:' + s + ':' + k] = p(s * 7.4, k * 0.875, 1.04);
  const axles = [-5.85, -3.65, ...drive.axles, 3.65, 5.85];
  axles.forEach((x, i) => {
    a['axle:' + i] = p(x, 0, drive.axles.includes(x) ? drive.radius : 0.5);
    a['wheel:' + i + ':' + s] = p(x, s * 0.7175, 0);
  });
  drive.axles.forEach((x, i) => {
    a['pin:' + i + ':' + s] = t11CrankPin(x, s, phase, drive);
  });
  a['cross:' + s] = t11Crosshead(s, phase, drive);
  for (const [key, value] of Object.entries(t11ValveLink(s, phase, drive)))
    a[key + ':' + s] = value;
}
export function t18Anchors(phase = 0, chassis = false) {
  const a: Points = chassis ? {} : { ...anchors };
  a['motion:drive-axle'] = p(0, 0, drive.radius);
  for (const s of sides) {
    runningPoints(a, s, phase);
    if (!chassis) bodyPoints(a, s);
  }
  return a;
}
