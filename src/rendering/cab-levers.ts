import type { Project, Target } from './cab-layout';
import { point as p, type Vec3 } from './modular/assembly';
import { axle, nickel, pipe } from './cab-hardware';
import { tube } from './platform-primitives';
export const regulatorAngle = (value: number) => -Math.PI / 2 - value * 0.0098;
export const drainAngle = (open: boolean) => (open ? 0.03 : 0.65);
export function lever(
  project: Project,
  kind: Target['kind'],
  origin: Vec3,
  points: Vec3[],
  angle: number,
): Target {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const path = points.map(({ x, y, z }) =>
    kind === 'brake' || kind === 'locoBrake'
      ? project(
          origin.x + x * c - y * s,
          origin.y + x * s + y * c,
          origin.z + z,
        )
      : project(
          origin.x + x,
          origin.y + y * c - z * s,
          origin.z + y * s + z * c,
        ),
  );
  return { kind, path, radius: kind === 'throttle' ? 16 : 14 };
}
export function handle(
  origin: Vec3,
  path: Vec3[],
  color: number,
  grip: number,
) {
  const pts = path.map(({ x, y, z }) =>
    p(origin.x + x, origin.y + y, origin.z + z),
  );
  const a = pts.at(-2)!,
    b = pts.at(-1)!;
  return [
    ...pipe(pts.slice(0, -1), 0.018, color),
    tube(a, b, 0.021, grip),
    axle(b.x, b.y, b.z, 0.023, 0.009, nickel),
  ];
}
