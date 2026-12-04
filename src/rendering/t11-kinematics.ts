import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { T11 } from './t11-spec';

export const t11Phase = (side: number, rotation = 0) =>
  0.6 + (side < 0 ? Math.PI / 2 : 0) + rotation;
export function t11CrankPin(x: number, side: number, rotation = 0) {
  const a = t11Phase(side, rotation);
  return point(
    x + 0.315 * Math.cos(a),
    side * 1.04,
    T11.radius + 0.315 * Math.sin(a),
  );
}
export function t11Crosshead(side: number, rotation: number) {
  const p = t11CrankPin(T11.axles[1], side, rotation);
  const length = 2.2;
  return point(
    p.x + Math.sqrt(length ** 2 - (0.94 - p.z) ** 2),
    side * 1.14,
    0.94,
  );
}
export function t11ValveLink(side: number, rotation: number) {
  const a = t11Phase(side, rotation) + Math.PI / 2,
    y = side * 1.2;
  const eccentric = point(
    T11.axles[1] + 0.18 * Math.cos(a),
    y,
    T11.radius + 0.18 * Math.sin(a),
  );
  const pivot = point(T11.valvePivotX, y, T11.valvePivotZ);
  const bottom = circleJoint(pivot, 0.4, eccentric, 1.2, false);
  const joint = point(
    pivot.x - (bottom.x - pivot.x) * 0.6,
    y,
    pivot.z - (bottom.z - pivot.z) * 0.6,
  );
  const cross = t11Crosshead(side, rotation);
  const union = point(cross.x - 0.26, y, 0.9);
  return {
    eccentric,
    pivot,
    bottom,
    joint,
    union,
    ...combination(joint, union),
  };
}
function combination(joint: Vec3, union: Vec3) {
  const pose = (a: number) => {
    const upperZ = 1.49 + 0.12 * Math.cos(a);
    const x = joint.x + Math.sqrt(1.3 ** 2 - (upperZ - joint.z) ** 2);
    const slide = point(x - 0.12 * Math.sin(a), joint.y, 1.49);
    return {
      upper: point(x, joint.y, upperZ),
      lower: point(
        slide.x - 0.52 * Math.sin(a),
        joint.y,
        1.49 - 0.52 * Math.cos(a),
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

function circleJoint(a: Vec3, ra: number, b: Vec3, rb: number, high: boolean) {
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
