import { VIC } from '../shared/vic-geometry';
import { T161 } from '../shared/t161-geometry';
import { point as p, type Vec3 } from './modular/assembly';
import { COUPLING_PIN_Z, COUPLING_PIVOT_INSET } from './screw-coupling-model';
import { drive, sides } from './vic-gear';
import { t11Crosshead, t11CrankPin, t11ValveLink } from './t11-kinematics';

export const vicCrew = {
  'crew:driver': p(-3.39, 0.93, 1.77),
  'crew:driver-rest': p(-3.24, 1.44, 2.87),
  'crew:fireman': p(-3.78, -0.83, 1.77),
};
export const doorOffset = -0.49;
export const coalHinge = p(-5.11, 0, 3.001);
export const sandHinge = p(VIC.sand.x - 0.108, 0, VIC.sand.z);
export const waterHinge = (s: number) =>
  p(VIC.water(s).x, s * 0.936, VIC.water(s).z - 0.029);
export function vicLamp(end: number, k: number) {
  if (end < 0) return p(-6.145, k * 1.05, k ? 2.14 : 3);
  return k ? p(5.59, k * 1.05, 1.83) : p(4.94, 0, VIC.boilerZ + 0.772);
}
type Points = Record<string, Vec3>;
function bodyPoints(a: Points, s: number) {
  a['water:' + s] = VIC.water(s);
  a['hatch:water:' + s] = waterHinge(s);
  a['steam:' + s] = { ...VIC.cylinder, y: s * VIC.cylinder.y };
  for (const k of [-1, 0, 1]) {
    const lamp = vicLamp(s, k);
    a['lamp:' + s + ':' + k] = lamp;
    a['light:' + s + ':' + k] = { ...lamp, x: lamp.x + s * 0.134 };
    if (k) a['tail:' + s + ':' + k] = lamp;
  }
}
const baden = { ...VIC, runner: 0.495, axles: [-4.2, ...drive.axles, 4.7] };
export function runningPoints(
  a: Points,
  s: number,
  phase: number,
  g: Pick<typeof baden, 'length' | 'axles' | 'runner' | 'step'> = baden,
  profile = drive,
) {
  const half = g.length / 2;
  a['coupling:' + s] = p(s * (half - COUPLING_PIVOT_INSET), 0, COUPLING_PIN_Z);
  a['couplingTrigger:' + s] = p(s * half, 0, COUPLING_PIN_Z);
  a['shunter:' + s] = { ...g.step, y: s * g.step.y };
  for (const k of sides)
    a['buffer:' + s + ':' + k] = p(s * half, k * 0.875, 1.05);
  g.axles.forEach((x, i) => {
    a['axle:' + i] = p(
      x,
      0,
      profile.axles.includes(x) ? profile.radius : g.runner,
    );
    a['wheel:' + i + ':' + s] = p(x, s * 0.7175, 0);
  });
  profile.axles.forEach((x, i) => {
    a['pin:' + i + ':' + s] = t11CrankPin(x, s, phase, profile);
  });
  a['cross:' + s] = t11Crosshead(s, phase, profile);
  for (const [key, value] of Object.entries(t11ValveLink(s, phase, profile)))
    a[key + ':' + s] = value;
}
export function vicAnchors(phase = 0, chassis = false) {
  const a: Points = chassis
    ? {}
    : {
        ...vicCrew,
        chimney: VIC.chimney,
        'steam:valve': VIC.valve,
        coal: VIC.coal,
        sand: VIC.sand,
        'hatch:coal': coalHinge,
        'hatch:sand': sandHinge,
        'hinge:smokebox': p(
          T161.doorHinge.x + doorOffset,
          T161.doorHinge.y,
          VIC.boilerZ,
        ),
      };
  a['motion:drive-axle'] = p(drive.axles[1], 0, drive.radius);
  for (const s of sides) {
    runningPoints(a, s, phase);
    if (!chassis) bodyPoints(a, s);
  }
  return a;
}
