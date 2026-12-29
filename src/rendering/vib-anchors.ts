import { VIB as g } from '../shared/vib-geometry';
import { T161 } from '../shared/t161-geometry';
import { point as p, type Vec3 } from './modular/assembly';
import { drive, sides } from './vic-gear';
import { runningPoints, vicLamp, doorOffset } from './vic-anchors';
export const vibDrive = {
  ...drive,
  radius: g.radius,
  axles: g.axles.slice(1, 4),
};
export const vibCrew = {
  'crew:driver': p(-2.92, 0.93, 1.77),
  'crew:driver-rest': p(-2.77, 1.44, 2.87),
  'crew:fireman': p(-3.31, -0.83, 1.77),
};
export const frontDeck = 1.52;
export const lampLift = (end: number, k: number) =>
  end < 0 ? 0 : k ? frontDeck - 1.506 : g.boilerZ - 2.85;
export const doorX = doorOffset - 0.36;
export const lampShift = (end: number, k: number) =>
  end < 0 ? g.cabOffset : k ? -g.cabOffset : -0.36;
export const waterHinge = (s: number) =>
  p(g.water(s).x, s * 0.936, g.water(s).z - 0.029);
function fittings(a: Record<string, Vec3>, s: number) {
  a['water:' + s] = g.water(s);
  a['hatch:water:' + s] = waterHinge(s);
  a['steam:' + s] = { ...g.cylinder, y: s * g.cylinder.y };
  for (const k of [-1, 0, 1]) {
    const lamp = vicLamp(s, k);
    lamp.x += lampShift(s, k);
    lamp.z += lampLift(s, k);
    a['lamp:' + s + ':' + k] = lamp;
    a['light:' + s + ':' + k] = { ...lamp, x: lamp.x + s * 0.134 };
    if (k) a['tail:' + s + ':' + k] = lamp;
  }
}
export function vibAnchors(phase = 0, chassis = false) {
  const a: Record<string, Vec3> = chassis
    ? {}
    : {
        ...vibCrew,
        chimney: g.chimney,
        'steam:valve': g.valve,
        coal: g.coal,
        sand: g.sand,
        'hatch:coal': p(-4.64, 0, g.coal.z - 0.057),
        'hatch:sand': p(g.sand.x - 0.108, 0, g.sand.z),
        'hinge:smokebox': p(
          T161.doorHinge.x + doorX,
          T161.doorHinge.y,
          g.boilerZ,
        ),
      };
  a['motion:drive-axle'] = p(vibDrive.axles[1], 0, g.radius);
  for (const s of sides) {
    runningPoints(a, s, phase, g, vibDrive);
    if (!chassis) fittings(a, s);
  }
  return a;
}
