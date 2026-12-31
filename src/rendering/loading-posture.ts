import { personnelTorso, PERSONNEL_COLORS } from './personnel-clothing';
import { personnelOval } from './personnel-mesh';
import type { PersonnelPose } from './personnel-poses';
import { point, type Vec3 } from './modular/assembly';

export function elbow(p: PersonnelPose, side: number, hand: Vec3) {
  const a = point(p.shoulder.x, side * 0.19, p.shoulder.z - 0.035);
  const dx = hand.x - a.x,
    dy = hand.y - a.y,
    dz = hand.z - a.z;
  const d = Math.hypot(dx, dy, dz);
  const dot = (-0.45 * dx + side * 0.65 * dy - 0.65 * dz) / (d * d);
  const x = -0.45 - dx * dot,
    y = side * 0.65 - dy * dot,
    z = -0.65 - dz * dot;
  const k =
    Math.sqrt(Math.max(0, 0.335 ** 2 - (d * d) / 4)) / Math.hypot(x, y, z);
  return point(
    a.x + dx / 2 + x * k,
    a.y + dy / 2 + y * k,
    a.z + dz / 2 + z * k,
  );
}

export function jacket(p: PersonnelPose, role: 'fireman' | 'brakeman') {
  const tilt = Math.atan2(p.shoulder.x - p.hip.x, p.shoulder.z - p.hip.z);
  const rotate = (q: Vec3) =>
    point(
      p.hip.x + q.x * Math.cos(tilt) + q.z * Math.sin(tilt),
      q.y,
      p.hip.z + q.z * Math.cos(tilt) - q.x * Math.sin(tilt),
    );
  const upright = { ...p, hip: point(), shoulder: point(0, 0, 0.54) };
  return [
    ...personnelOval(
      p.hip,
      point(0.16, 0.194, 0.135),
      PERSONNEL_COLORS.trousers,
    ),
    ...personnelTorso(upright, role).map((s) =>
      s.kind === 'surface' ? { ...s, points: s.points.map(rotate) } : s,
    ),
  ];
}
