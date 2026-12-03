import { mastRust, jibRust, huntWear } from './coal-weathering';
import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import {
  coalBox as box,
  coalTube as tube,
  tipPoint,
} from './coal-bunker-geometry';
type Shapes = Part['shapes'];
const IRON = 0x50534f,
  EDGE = 0xaaa593;
function wheel(center: Vec3, radius: number, axis: 'x' | 'y'): Shapes {
  const p = (a: number) =>
    point(
      center.x + (axis === 'y' ? radius * Math.cos(a) : 0),
      center.y + (axis === 'x' ? radius * Math.cos(a) : 0),
      center.z + radius * Math.sin(a),
    );
  const parts: Shapes = Array.from({ length: 16 }, (_, i) =>
    tube(p((i * Math.PI) / 8), p(((i + 1) * Math.PI) / 8), 0.025, EDGE),
  );
  for (let i = 0; i < 4; i++)
    parts.push(tube(center, p((i * Math.PI) / 2), 0.014, IRON, 'iron'));
  const delta = axis === 'x' ? point(0.07, 0, 0) : point(0, 0.07, 0);
  parts.push(
    tube(
      point(center.x - delta.x, center.y - delta.y, center.z),
      point(center.x + delta.x, center.y + delta.y, center.z),
      radius * 0.28,
      EDGE,
    ),
  );
  return parts;
}
export function mastDetails(): Shapes {
  return [
    box(-0.15, -0.15, 0, 0.3, 0.3, 0.1, IRON, 'iron'),
    ...[0.2, 1.4, 2.5, 3.8].map((z) =>
      tube(point(0, 0, z), point(0, 0, z + 0.055), 0.165, EDGE),
    ),
    tube(point(-0.34, 0, 0.05), point(0.15, 0, 0.05), 0.14, IRON, 'iron'),
    ...wheel(point(-0.38, 0, 0.05), 0.27, 'x'),
    ...mastRust(),
    tube(point(0.13, -0.02, 0.16), point(0, -0.02, 4.05), 0.014, 0x9b947d),
    box(-0.15, -0.2, 3.85, 0.3, 0.4, 0.2, IRON, 'iron'),
  ];
}
export function winchCrank(turn: number): Shapes {
  const end = point(-0.44, Math.cos(turn) * 0.23, 0.05 + Math.sin(turn) * 0.23);
  return [
    tube(point(-0.44, 0, 0.05), end, 0.025, EDGE),
    tube(end, point(-0.63, end.y, end.z), 0.045, 0x8d6d43, 'timber'),
  ];
}
export function jibDetails(reach: number): Shapes {
  const shapes: Shapes = [
    ...wheel(point(reach - 0.19, 0, 0), 0.19, 'y'),
    tube(point(0, 0, 0.025), point(reach, 0, 0.025), 0.014, 0x9b947d),
  ];
  shapes.push(...jibWeb(reach), ...jibRust());
  for (const x of [0, 1.2, 2.4, 3.6])
    shapes.push(tube(point(x, -0.15, 0), point(x, 0.15, 0), 0.025, EDGE));
  shapes.push(box(-0.2, -0.25, -0.13, 0.4, 0.5, 0.26, IRON, 'iron'));
  shapes.push(
    tube(
      point(0.1, -0.185, 0.045),
      point(reach - 0.2, -0.185, 0.045),
      0.009,
      0x939d87,
    ),
  );
  for (const x of [0.15, 1.2, 2.4, 3.6])
    shapes.push(
      tube(point(x, -0.18, 0.04), point(x, -0.2, 0.04), 0.019, 0xb7af91),
    );
  return shapes;
}
export function huntDetails(tilt: number): Shapes {
  const p = (x: number, y: number, z: number) => tipPoint(point(x, y, z), tilt);
  const shapes: Shapes = huntWear(tilt);
  for (const y of [-0.4, 0.4]) {
    shapes.push(
      tube(p(-0.55, y, -0.1), p(0.55, y, -0.1), 0.023, EDGE),
      tube(p(0, y, 0), p(0, y, -0.15), 0.026, IRON, 'iron'),
    );
    for (const x of [-0.35, 0, 0.35])
      shapes.push(
        tube(p(x, y - 0.02, -0.25), p(x, y + 0.02, -0.25), 0.019, 0xa49d82),
      );
  }
  for (const x of [-0.55, 0.55])
    shapes.push(tube(p(x, -0.4, -0.1), p(x, 0.4, -0.1), 0.023, EDGE));
  for (const x of [-0.32, 0.32])
    shapes.push(
      tube(p(x, -0.44, -0.74), p(x, 0.44, -0.74), 0.028, IRON, 'iron'),
    );
  return shapes;
}

function jibWeb(reach: number): Shapes {
  const shapes: Shapes = [];
  for (const y of [-0.15, 0.15]) {
    shapes.push(
      box(0, y - 0.025, -0.04, reach, 0.05, 0.08, IRON, 'iron'),
      tube(point(-1.2, y, -0.7), point(reach, y, 0), 0.035, IRON, 'iron'),
    );
    for (let x = 0; x < reach - 0.5; x += 0.6)
      shapes.push(
        tube(
          point(x, y, 0),
          point(x + 0.6, y, -0.7 + (0.7 * (x + 1.8)) / (reach + 1.2)),
          0.022,
          EDGE,
        ),
      );
  }
  return shapes;
}
