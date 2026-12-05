import { point, transform } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { EXPRESS as E } from './express-coach-spec';
export type GangwayConnection = { seam: Vec3; angle: number };
export type ExpressGangways = Partial<Record<number, GangwayConnection>>;
export const expressIsGangway = (p: { id: string }) =>
  p.id.startsWith('express:gangway:');
export function expressGangway(end: number, connection?: GangwayConnection) {
  const rings = Array.from({ length: 9 }, (_, i) => ring(end, i, connection));
  return [
    ...rings
      .slice(1)
      .flatMap((b, i) =>
        b.map((p, j) =>
          surface(
            [rings[i][j], p, b[(j + 1) % 4], rings[i][(j + 1) % 4]],
            i % 2 ? 0x343b34 : 0x242b26,
          ),
        ),
      ),
    ...(connection
      ? bridge(end, connection)
      : [
          box(
            end * (E.bodyEnd + 0.1) - 0.02,
            -0.54,
            E.floor + 0.04,
            0.04,
            1.08,
            0.68,
            E.black,
          ),
        ]),
  ];
}
function ring(end: number, i: number, connection?: GangwayConnection) {
  const t = i / 8,
    start = end * (E.bodyEnd + 0.03);
  const seam = connection?.seam ?? point(end * (E.bodyEnd + 0.43));
  const angle = (connection?.angle ?? 0) * t;
  const x = start + (seam.x - start) * t,
    y = seam.y * t;
  const width = i === 8 && connection ? 0.61 : 0.585 + (i % 2) * 0.025;
  return [
    [-width, 1.34],
    [-width, 3.41],
    [width, 3.41],
    [width, 1.34],
  ].map(([side, z]) =>
    point(x - Math.sin(angle) * side, y + Math.cos(angle) * side, z),
  );
}
function bridge(end: number, connection: GangwayConnection) {
  const start = end * (E.bodyEnd + 0.03),
    { seam, angle } = connection;
  const a = point(start, -0.54, 1.345),
    b = point(start, 0.54, 1.345);
  const c = point(
    seam.x - Math.sin(angle) * 0.54,
    seam.y + Math.cos(angle) * 0.54,
    1.345,
  );
  const d = point(
    seam.x + Math.sin(angle) * 0.54,
    seam.y - Math.cos(angle) * 0.54,
    1.345,
  );
  return [
    surface([a, b, c, d], 0x41483e),
    surface(
      [a, d, c, b].map((p) => ({ ...p, z: p.z - 0.025 })),
      E.black,
    ),
  ];
}
export type ExpressConsistPose = {
  x: number;
  y: number;
  angle: number;
  facing: number;
};
export function connectedExpressGangways(poses: ExpressConsistPose[]) {
  const result: ExpressGangways[] = poses.map(() => ({}));
  for (let i = 1; i < poses.length; i++) {
    const a = poses[i - 1],
      b = poses[i];
    const ea = -a.facing,
      eb = b.facing;
    const ap = transform(point((ea * E.length) / 2), point(a.x, a.y), a.angle);
    const bp = transform(point((eb * E.length) / 2), point(b.x, b.y), b.angle);
    if (Math.hypot(ap.x - bp.x, ap.y - bp.y) > 0.65) continue;
    const seam = point((ap.x + bp.x) / 2, (ap.y + bp.y) / 2);
    const yaw = Math.atan2(
      Math.sin(a.angle) * a.facing + Math.sin(b.angle) * b.facing,
      Math.cos(a.angle) * a.facing + Math.cos(b.angle) * b.facing,
    );
    result[i - 1][ea] = localConnection(a, seam, yaw);
    result[i][eb] = localConnection(b, seam, yaw);
  }
  return result;
}
function localConnection(
  p: ExpressConsistPose,
  seam: Vec3,
  yaw: number,
): GangwayConnection {
  let angle = Math.atan2(Math.sin(yaw - p.angle), Math.cos(yaw - p.angle));
  if (Math.abs(angle) > Math.PI / 2) angle -= Math.sign(angle) * Math.PI;
  return {
    seam: transform(point(seam.x - p.x, seam.y - p.y), point(), -p.angle),
    angle,
  };
}
