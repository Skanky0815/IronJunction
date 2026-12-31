import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { T11 } from './t11-spec';

export const T11_MOTION = {
  axles: T11.axles,
  radius: T11.radius,
  pivotX: T11.valvePivotX,
  pivotZ: T11.valvePivotZ,
  connectingLength: 2.2,
  pistonZ: 0.94,
  unionZ: 0.9,
  slideZ: 1.49,
  eccentricLength: 1.2,
  combinationLength: 1.3,
};
export type HeusingerProfile = typeof T11_MOTION & {
  returnCrankAdvance?: number;
  crankSeparation?: number;
  crankRadius?: number;
};
export const t11Phase = (
  side: number,
  rotation = 0,
  separation = Math.PI / 2,
) => 0.6 + (side < 0 ? separation : 0) + rotation;
export function t11CrankPin(
  x: number,
  side: number,
  rotation = 0,
  spec: HeusingerProfile = T11_MOTION,
) {
  const a = t11Phase(side, rotation, spec.crankSeparation);
  return point(
    x + (spec.crankRadius ?? 0.315) * Math.cos(a),
    side * 1.04,
    spec.radius + (spec.crankRadius ?? 0.315) * Math.sin(a),
  );
}
export function t11Crosshead(
  side: number,
  rotation: number,
  spec: HeusingerProfile = T11_MOTION,
) {
  const p = t11CrankPin(spec.axles[1], side, rotation, spec);
  const length = spec.connectingLength;
  return point(
    p.x + Math.sqrt(length ** 2 - (spec.pistonZ - p.z) ** 2),
    side * 1.14,
    spec.pistonZ,
  );
}
export function t11ValveLink(
  side: number,
  rotation: number,
  spec: HeusingerProfile = T11_MOTION,
) {
  const { eccentric, pivot, bottom, joint } = valveOscillator(
    side,
    rotation,
    spec,
  );
  const y = side * 1.2;
  const cross = t11Crosshead(side, rotation, spec);
  const union = point(cross.x - 0.26, y, spec.unionZ);
  return {
    eccentric,
    pivot,
    bottom,
    joint,
    union,
    ...combination(joint, union, spec),
  };
}
function valveOscillator(
  side: number,
  rotation: number,
  spec: HeusingerProfile,
) {
  const advance = spec.returnCrankAdvance ?? Math.PI / 2;
  const a = t11Phase(side, rotation, spec.crankSeparation) + advance,
    y = side * 1.2;
  const eccentric = point(
    spec.axles[1] + 0.18 * Math.cos(a),
    y,
    spec.radius + 0.18 * Math.sin(a),
  );
  const pivot = point(spec.pivotX, y, spec.pivotZ);
  const bottom = circleJoint(
    pivot,
    0.4,
    eccentric,
    spec.eccentricLength,
    false,
  );
  const joint = point(
    pivot.x - (bottom.x - pivot.x) * 0.6,
    y,
    pivot.z - (bottom.z - pivot.z) * 0.6,
  );
  return { eccentric, pivot, bottom, joint };
}
export function combination(
  joint: Vec3,
  union: Vec3,
  spec: Pick<HeusingerProfile, 'slideZ' | 'combinationLength'>,
) {
  const pose = (a: number) => {
    const upperZ = spec.slideZ + 0.12 * Math.cos(a);
    const x =
      joint.x +
      Math.sqrt(spec.combinationLength ** 2 - (upperZ - joint.z) ** 2);
    const slide = point(x - 0.12 * Math.sin(a), joint.y, spec.slideZ);
    return {
      upper: point(x, joint.y, upperZ),
      lower: point(
        slide.x - 0.52 * Math.sin(a),
        joint.y,
        spec.slideZ - 0.52 * Math.cos(a),
      ),
      slide,
    };
  };
  const error = (a: number) => {
    const p = pose(a).lower;
    return Math.hypot(p.x - union.x, p.z - union.z) - 0.5;
  };
  return pose(linkAngle(error));
}
function linkAngle(error: (angle: number) => number) {
  let lo = -1.4,
    hi = lo;
  for (let i = 1; i <= 56; i++) {
    hi = -1.4 + i * 0.05;
    if (error(lo) >= 0 && error(hi) <= 0) break;
    lo = hi;
  }
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    if (error(mid) > 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export function circleJoint(
  a: Vec3,
  ra: number,
  b: Vec3,
  rb: number,
  high: boolean,
) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    d = Math.hypot(dx, dz);
  const along = (ra ** 2 - rb ** 2 + d ** 2) / (2 * d);
  const height = Math.sqrt(Math.max(0, ra ** 2 - along ** 2));
  const candidates = [-1, 1].map((s) =>
    point(
      a.x + (along * dx - s * height * dz) / d,
      a.y,
      a.z + (along * dz + s * height * dx) / d,
    ),
  );
  return candidates.sort((p, q) => (high ? q.z - p.z : p.z - q.z))[0];
}
