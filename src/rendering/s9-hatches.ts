import { S9_WATER_INLET } from '../shared/s9-geometry';
import { point, type Part, type Vec3 } from './modular/assembly';
import { boxFaces } from './p8-hatches';
import { S9_SAND_LID_Z } from './s9-boiler';
import type { S9Motion } from './s9-motion';
import { S9 } from './s9-spec';
import { S9_DECK_Z } from './s9-tender';

export const S9_SAND_HINGE = point(S9.sandX, -0.34, S9_SAND_LID_Z);
export const S9_WATER_HINGE = point(
  S9_WATER_INLET.x + 0.25,
  0,
  S9_DECK_Z + 0.04,
);
const OPEN = Math.PI * 0.48;

export function s9Hatches(parts: Part[], motion: S9Motion) {
  return parts.map((p) =>
    p.id === 's9:sand-lid'
      ? turned(p, S9_SAND_HINGE, clamp(motion.sand) * OPEN, 'x')
      : p.id === 's9:water-lid'
        ? turned(p, S9_WATER_HINGE, -clamp(motion.water) * OPEN, 'y')
        : p,
  );
}

const clamp = (v = 0) => Math.max(0, Math.min(1, v));

export function turned(
  part: Part,
  pivot: Vec3,
  angle: number,
  axis: 'x' | 'y',
) {
  if (!angle) return part;
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const at = (p: Vec3) => {
    const x = p.x - pivot.x,
      y = p.y - pivot.y,
      z = p.z - pivot.z;
    return axis === 'x'
      ? point(p.x, pivot.y + y * c - z * s, pivot.z + y * s + z * c)
      : point(pivot.x + x * c - z * s, p.y, pivot.z + x * s + z * c);
  };
  return {
    ...part,
    shapes: part.shapes
      .flatMap((shape) => (shape.kind === 'box' ? boxFaces(shape) : [shape]))
      .map((shape) =>
        shape.kind === 'surface'
          ? { ...shape, points: shape.points.map(at) }
          : shape.kind === 'tube'
            ? { ...shape, from: at(shape.from), to: at(shape.to) }
            : shape,
      ),
  };
}
