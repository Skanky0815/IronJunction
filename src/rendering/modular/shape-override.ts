import type { Box, Surface, Tube, Vec3 } from './assembly';

export type Shape = Box | Tube | Surface;
export type OverrideBox = {
  x: number;
  y: number;
  z: number;
  length: number;
  width: number;
  height: number;
};
export type PartOverride = { shift?: Vec3; box?: OverrideBox };
type Axis = 'x' | 'y' | 'z';
type Span = { min: Vec3; max: Vec3 };
const AXES: Axis[] = ['x', 'y', 'z'];
const vec = (x: number, y: number, z: number): Vec3 => ({ x, y, z });

export function dominantAxis(from: Vec3, to: Vec3): Axis {
  const d = AXES.map((a) => Math.abs(to[a] - from[a]));
  return AXES[d.indexOf(Math.max(...d))];
}

function tubePoints(t: Tube): Vec3[] {
  const along = dominantAxis(t.from, t.to);
  const pad = (s: number) =>
    vec(
      along === 'x' ? 0 : s * t.radius,
      along === 'y' ? 0 : s * t.radius * (t.flatRatio ?? 1),
      along === 'z' ? 0 : s * t.radius,
    );
  return [t.from, t.to].flatMap((p) =>
    [pad(-1), pad(1)].map((d) => vec(p.x + d.x, p.y + d.y, p.z + d.z)),
  );
}

export function shapePoints(s: Shape): Vec3[] {
  if (s.kind === 'surface') return s.points;
  if (s.kind === 'tube') return tubePoints(s);
  const f = s.from;
  return [f, vec(f.x + s.size.x, f.y + s.size.y, f.z + s.size.z)];
}

export function shapeSpan(shapes: Shape[]): Span {
  const min = vec(Infinity, Infinity, Infinity),
    max = vec(-Infinity, -Infinity, -Infinity);
  for (const p of shapes.flatMap(shapePoints))
    for (const a of AXES) {
      min[a] = Math.min(min[a], p[a]);
      max[a] = Math.max(max[a], p[a]);
    }
  return min.x <= max.x
    ? { min, max }
    : { min: vec(0, 0, 0), max: vec(0, 0, 0) };
}

export const spanBox = ({ min, max }: Span): OverrideBox => ({
  ...min,
  length: max.x - min.x,
  width: max.y - min.y,
  height: max.z - min.z,
});
