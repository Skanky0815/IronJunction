import { G71, G82, driverRadius } from '../shared/g9-geometry';
import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { G81 } from './g81-spec';

export const g81Phase = (side: number, rotation = 0) =>
  0.6 + (side < 0 ? Math.PI / 2 : 0) + rotation;
export function g81CrankPin(x: number, side: number, rotation = 0) {
  const a = g81Phase(side, rotation),
    throwRadius = G71.drivers.includes(x) ? 0.315 : 0.33;
  return point(
    x + throwRadius * Math.cos(a),
    side * 1.08,
    driverRadius(x, G81.radius) + throwRadius * Math.sin(a),
  );
}
export function g81Crosshead(side: number, rotation = 0, drive = G81.axles[1]) {
  const p = g81CrankPin(drive, side, rotation);
  const height = drive === G82.drivers[1] ? 0.76 : 0.95;
  const length = 3.04 + G81.axles[1] - drive;
  return point(
    p.x + Math.sqrt(length ** 2 - (height - p.z) ** 2),
    side * 1.14,
    height,
  );
}
export function g81ValvePoints(
  side: number,
  rotation = 0,
  drive = G81.axles[1],
) {
  const y = side * 1.24,
    eccentric = eccentricPoint(side, rotation, drive);
  const pivot = point(G81_GUIDE.rear, y, 1.3);
  const span = G81_GUIDE.rear - drive + 0.1;
  const bottom = circleJoint(pivot, 0.33, eccentric, span, false);
  const joint = point(
    pivot.x - (bottom.x - pivot.x) * 0.9,
    y,
    pivot.z - (bottom.z - pivot.z) * 0.9,
  );
  const cross = g81Crosshead(side, rotation, drive);
  const union = point(cross.x - 0.02, y, cross.z);
  return {
    eccentric,
    pivot,
    bottom,
    joint,
    union,
    ...combination(joint, union, 1.78 - cross.z),
    valve: point(7.1, y, 1.5),
  };
}
function combination(joint: Vec3, union: Vec3, leverLength: number) {
  const pose = (a: number) => {
    const upperZ = 1.5 + 0.12 * Math.cos(a);
    const x =
      joint.x +
      Math.sqrt((5.81 - G81_GUIDE.rear) ** 2 - (upperZ - joint.z) ** 2);
    const slide = point(x - 0.12 * Math.sin(a), joint.y, 1.5);
    return {
      upper: point(x, joint.y, upperZ),
      lower: point(
        slide.x - leverLength * Math.sin(a),
        joint.y,
        1.5 - leverLength * Math.cos(a),
      ),
      slide,
    };
  };
  const error = (a: number) => {
    const p = pose(a).lower;
    return Math.hypot(p.x - union.x, p.z - union.z) - 0.3;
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

export const G81_GUIDE = {
  rear: G81.axles[2],
  front: 6.86,
  bottom: 1.12,
  top: 1.25,
};
export function g81ReverserPoints(rotation = 0, drive = G81.axles[1]) {
  return {
    cab:
      drive === G82.drivers[1]
        ? point(0.38 - G82.gearShift, 0.99, 2.52)
        : point(-0.3, 0.9, 2.54),
    pivot: point(G81_GUIDE.rear, 0.9, 1.75),
    lever: point(G81_GUIDE.rear, 1.25, 1.75),
    lower: g81ValvePoints(1, rotation, drive).joint,
  };
}

function eccentricPoint(side: number, rotation: number, drive: number) {
  const a = g81Phase(side, rotation) + Math.PI / 3,
    y = side * 1.24;
  return point(
    drive + 0.18 * Math.cos(a),
    y,
    driverRadius(drive, G81.radius) + 0.18 * Math.sin(a),
  );
}
