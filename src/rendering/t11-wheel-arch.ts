import { point as p } from './modular/assembly';
import { surface } from './platform-primitives';
import { T11 as c } from './t11-spec';

export const wheelClearance = c.leadingRadius + 0.08;
export function wheelArch(
  y: number,
  axle: number,
  archTop: number,
  radius: number = c.leadingRadius,
) {
  const arc = archPoints(axle, radius);
  const face = (x: number, z: number, depth: number) => p(x, y + depth, z);
  return arc.slice(1).flatMap(([x, z], i) => {
    const [a, b] = arc[i];
    const edge = (depth: number) => [
      face(a, b, depth),
      face(x, z, depth),
      face(x, archTop, depth),
      face(a, archTop, depth),
    ];
    return [
      surface(edge(0), c.red),
      surface(edge(0.14).reverse(), c.red),
      surface(
        [face(a, b, 0), face(a, b, 0.14), face(x, z, 0.14), face(x, z, 0)],
        c.red,
      ),
    ];
  });
}
function archPoints(axle: number, radius: number) {
  const clearance = radius + 0.08;
  return Array.from({ length: 15 }, (_, i) => {
    const angle = (Math.PI * i) / 14;
    return [
      axle - clearance * Math.cos(angle),
      radius + clearance * Math.sin(angle),
    ];
  });
}
