import type { T3Region } from '../shared/t3-regional';
import { t3Radius, t3Crank } from '../shared/t3-regional';
import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { T3 } from './t3-spec';

export const t3CrankPhase = (side: number, rotation = 0) =>
  0.65 + (side < 0 ? Math.PI / 2 : 0) + rotation;
export function t3CrankPin(
  x: number,
  side: number,
  rotation = 0,
  region?: T3Region,
): Vec3 {
  const phase = t3CrankPhase(side, rotation);
  return point(
    x + t3Crank(region) * Math.cos(phase),
    side * 1.025,
    t3Radius(region) + t3Crank(region) * Math.sin(phase),
  );
}
export function t3Crosshead(side: number, rotation: number, region?: T3Region) {
  const pin = t3CrankPin(T3.axles[1], side, rotation, region),
    length = 1.69 - T3.axles[1];
  return point(
    pin.x + Math.sqrt(length ** 2 - (0.64 - pin.z) ** 2),
    side * 1.09,
    0.64,
  );
}
export function t3ValveLink(side: number, rotation: number, region?: T3Region) {
  const phase = t3CrankPhase(side, rotation) + Math.PI / 2,
    eccentric = point(
      T3.axles[1] + 0.12 * Math.cos(phase),
      side * 1.14,
      t3Radius(region) + 0.12 * Math.sin(phase),
    ),
    pivot = point(T3.axles[1] + 0.97, side * 1.14, 1.52),
    end = controlLeverEnd(eccentric, pivot),
    fraction = 0.47 / 1.034,
    joint = point(
      pivot.x + (end.x - pivot.x) * fraction,
      pivot.y,
      pivot.z + (end.z - pivot.z) * fraction,
    );
  const slide = point(
    joint.x + Math.sqrt(1.3 ** 2 - (joint.z - 1.01) ** 2),
    pivot.y,
    1.01,
  );
  return { eccentric, pivot, joint, slide, end };
}
function controlLeverEnd(eccentric: Vec3, pivot: Vec3) {
  const dx = eccentric.x - pivot.x,
    dz = eccentric.z - pivot.z,
    distance = Math.hypot(dx, dz),
    radius = 1.034,
    rod = 0.97,
    along = (radius ** 2 - rod ** 2 + distance ** 2) / (2 * distance),
    height = Math.sqrt(radius ** 2 - along ** 2);
  return point(
    pivot.x + (along * dx - height * dz) / distance,
    pivot.y,
    pivot.z + (along * dz + height * dx) / distance,
  );
}
