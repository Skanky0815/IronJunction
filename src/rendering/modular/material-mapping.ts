import { Matrix } from 'pixi.js';
import { point, project, transform } from './assembly';
import type { Vec3, PlacedPart } from './assembly';
const subtract = (a: Vec3, b: Vec3) => point(a.x - b.x, a.y - b.y, a.z - b.z);
const cross = (a: Vec3, b: Vec3) =>
  point(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;
const unit = (a: Vec3) => {
  const n = Math.hypot(a.x, a.y, a.z);
  return point(a.x / n, a.y / n, a.z / n);
};
export type MaterialFrame = {
  origin: { x: number; y: number };
  u: { x: number; y: number };
  v: { x: number; y: number };
};
export function materialFrame(
  local: Vec3[],
  part: PlacedPart,
  projection = project,
): MaterialFrame | null {
  const n = unit(
    cross(subtract(local[1], local[0]), subtract(local[2], local[0])),
  );
  const axis = Math.abs(n.z) < 0.1 ? point(0, 0, 1) : point(0, 1, 0);
  const u = unit(cross(axis, n)),
    v = unit(cross(n, u));
  const a = projection(transform(u, point(), part.angle)),
    b = projection(transform(v, point(), part.angle));
  if (Math.abs(a.x * b.y - a.y * b.x) < 1e-8) return null;
  const p = projection(transform(local[0], part.position, part.angle));
  const du = dot(local[0], u),
    dv = dot(local[0], v);
  return {
    origin: { x: p.x - a.x * du - b.x * dv, y: p.y - a.y * du - b.y * dv },
    u: a,
    v: b,
  };
}
export function materialMatrix(
  frame: MaterialFrame,
  textureWidth: number,
  textureHeight: number,
) {
  const sx = 2 / textureWidth,
    sy = 2 / textureHeight;
  return new Matrix(
    frame.u.x * sx,
    frame.u.y * sx,
    frame.v.x * sy,
    frame.v.y * sy,
    frame.origin.x,
    frame.origin.y,
  );
}
