import { panelContour, panelFrame } from './prussian-panel';
import { point as p, type Part, type Vec3 } from './modular/assembly';
import { line } from './coupled-motion';
import { G81 } from './g81-spec';
export function prussianLine(points: Vec3[], single = false): Part['shapes'] {
  const first = points[0],
    last = points[points.length - 1];
  if (
    !single &&
    points.length > 3 &&
    first.x === last.x &&
    first.z === last.z &&
    points.every((q) => q.y === first.y)
  )
    return panelContour(
      points.slice(0, -1).map((q) => [q.x, q.z]),
      first.y,
    );
  return line(points, G81.lining, 0.013);
}
export function lining(
  x: number,
  end: number,
  y: number,
  z: number,
  top: number,
  single = false,
) {
  if (!single) return panelFrame(x, end, y, z, top);
  return cylinderLining(x, end, y, z, top, single);
}
export function cylinderLining(
  x: number,
  end: number,
  y: number,
  z: number,
  top: number,
  single = false,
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
    single,
  );
}
