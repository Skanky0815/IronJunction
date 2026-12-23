import { point as p, type Vec3 } from './modular/assembly';
import { line } from './coupled-motion';
import { G81 } from './g81-spec';
export function prussianLine(points: Vec3[]) {
  return line(points, G81.lining, 0.013);
}
export function lining(
  x: number,
  end: number,
  y: number,
  z: number,
  top: number,
) {
  const d = 0.109;
  return prussianLine(
    [
      [x + d, z],
      [end - d, z],
      [end, z + d],
      [end, top - d],
      [end - d, top],
      [x + d, top],
      [x, top - d],
      [x, z + d],
      [x + d, z],
    ].map(([u, v]) => p(u, y, v)),
  );
}
