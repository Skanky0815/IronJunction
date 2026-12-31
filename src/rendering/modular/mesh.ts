import { shapeDetail, type DetailLevel } from './shape-detail';
import { materialFrame } from './material-frame';
import type { MaterialFrame } from './material-frame';
import { point, transform, viewDepth } from './assembly';
import type {
  Box,
  PlacedPart,
  Surface,
  Tube,
  Vec3,
  MaterialKind,
} from './assembly';
export type Face = {
  portraitOffset?: number;
  detail?: DetailLevel;
  points: Vec3[];
  color: number;
  alpha: number;
  underlay: boolean;
  light: number;
  normal: Vec3;
  outlined?: boolean;
  depth: number;
  material?: MaterialKind;
  mapping?: MaterialFrame | null;
  uv?: [number, number][];
  glowAt?: Vec3;
};
const subtract = (a: Vec3, b: Vec3) => point(a.x - b.x, a.y - b.y, a.z - b.z);
const cross = (a: Vec3, b: Vec3) =>
  point(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const unit = (p: Vec3) => {
  const length = Math.hypot(p.x, p.y, p.z);
  return point(p.x / length, p.y / length, p.z / length);
};

export const faceLight = (n: Vec3) =>
  0.72 + 0.28 * Math.max(0, -n.x * 0.4 - n.y * 0.5 + n.z * 0.76);

function face(
  local: Vec3[],
  part: PlacedPart,
  color: number,
  material?: MaterialKind,
  alpha = 1,
  underlay = false,
): Face {
  const points = local.map((p) => transform(p, part.position, part.angle));
  const n = unit(
    cross(subtract(points[1], points[0]), subtract(points[2], points[0])),
  );
  const light = faceLight(n);
  const depth =
    points.reduce((sum, p) => sum + viewDepth(p), 0) / points.length;
  return {
    points,
    color,
    alpha,
    underlay,
    light,
    normal: n,
    depth,
    material,
    mapping: material ? materialFrame(local, part) : null,
  };
}

export function tubeSides(radius: number) {
  if (radius < 0.015) return 6;
  if (radius < 0.04) return 8;
  if (radius < 0.08) return 12;
  if (radius < 0.3) return 16;
  return 32;
}

function rectangle(center: Vec3, u: Vec3, v: Vec3, w: number, h: number) {
  return [
    [-w, -h],
    [w, -h],
    [w, h],
    [-w, h],
  ].map(([x, y]) =>
    point(
      center.x + x * u.x + y * v.x,
      center.y + x * u.y + y * v.y,
      center.z + x * u.z + y * v.z,
    ),
  );
}

function ring(shape: Tube, center: Vec3) {
  const axis = unit(subtract(shape.to, shape.from));
  const u = unit(
    cross(axis, Math.abs(axis.z) < 0.9 ? point(0, 0, 1) : point(1, 0, 0)),
  );
  const v = cross(axis, u);
  if (shape.flatRatio)
    return rectangle(
      center,
      u,
      v,
      shape.radius * shape.flatRatio,
      shape.radius,
    );
  const sides = tubeSides(shape.radius);
  return Array.from({ length: sides }, (_, i) => {
    const a = (i * 2 * Math.PI) / sides,
      r = shape.radius;
    return point(
      center.x + r * (u.x * Math.cos(a) + v.x * Math.sin(a)),
      center.y + r * (u.y * Math.cos(a) + v.y * Math.sin(a)),
      center.z + r * (u.z * Math.cos(a) + v.z * Math.sin(a)),
    );
  });
}

function tubeFaces(shape: Tube, part: PlacedPart) {
  const a = ring(shape, shape.from),
    b = ring(shape, shape.to);
  const sides = a.map((p, i) =>
    face(
      [p, a[(i + 1) % a.length], b[(i + 1) % b.length], b[i]],
      part,
      shape.color,
      shape.material,
      shape.alpha,
      shape.underlay,
    ),
  );
  return [
    ...sides,
    face(
      [...a].reverse(),
      part,
      shape.color,
      shape.material,
      shape.alpha,
      shape.underlay,
    ),
    face(b, part, shape.color, shape.material, shape.alpha, shape.underlay),
  ];
}

function boxFaces(shape: Box, part: PlacedPart) {
  const { from: a, size: s } = shape;
  const p = (x: number, y: number, z: number) =>
    point(a.x + s.x * x, a.y + s.y * y, a.z + s.z * z);
  return [
    [p(0, 0, 0), p(0, 1, 0), p(1, 1, 0), p(1, 0, 0)],
    [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)],
    [p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)],
    [p(1, 1, 0), p(0, 1, 0), p(0, 1, 1), p(1, 1, 1)],
    [p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)],
    [p(0, 1, 0), p(0, 0, 0), p(0, 0, 1), p(0, 1, 1)],
  ].map((points, index) => styledBoxFace(points, part, shape, index));
}

const BOX_FACES = ['zMin', 'zMax', 'yMin', 'yMax', 'xMax', 'xMin'] as const;
function styledBoxFace(
  points: Vec3[],
  part: PlacedPart,
  shape: Box,
  index: number,
) {
  const style = shape.faceStyles?.[BOX_FACES[index]];
  return {
    ...face(
      points,
      part,
      style?.color ?? shape.color,
      style ? style.material : shape.material,
      shape.alpha,
      shape.underlay,
    ),
    outlined: true,
  };
}

function surfaceFace(
  shape: Surface,
  part: PlacedPart,
  detail: DetailLevel,
): Face {
  const { points, color, material, alpha, underlay, uv, glowAt } = shape;
  return {
    ...face(points, part, color, material, alpha, underlay),
    uv,
    detail,
    ...(shape.portraitOffset && { portraitOffset: shape.portraitOffset }),
    ...(glowAt && { glowAt: transform(glowAt, part.position, part.angle) }),
  };
}

function shapeFaces(part: PlacedPart, shape: Box | Tube | Surface) {
  const detail = shapeDetail(shape);
  if (shape.kind === 'surface') return [surfaceFace(shape, part, detail)];
  const faces =
    shape.kind === 'tube' ? tubeFaces(shape, part) : boxFaces(shape, part);
  for (const face of faces) face.detail = detail;
  return faces;
}

const byDepth = (a: Face, b: Face) =>
  Number(b.underlay) - Number(a.underlay) || a.depth - b.depth;

export function assemblyFaces(parts: PlacedPart[]) {
  return parts
    .flatMap((part) => part.shapes.flatMap((shape) => shapeFaces(part, shape)))
    .sort(byDepth);
}

export const portraitDepth = (f: Face) =>
  (f.portraitOffset ?? 0) +
  f.points.reduce((sum, p) => sum + p.y, 0) / f.points.length;

export function litColor(color: number, light: number) {
  return [16, 8, 0].reduce(
    (sum, shift) =>
      sum |
      (Math.max(
        0,
        Math.min(255, Math.round(((color >> shift) & 255) * light)),
      ) <<
        shift),
    0,
  );
}

export const ORDERED_BIAS = 0.02;
export function orderedFaces(parts: PlacedPart[]) {
  return parts
    .flatMap((part) =>
      part.shapes.flatMap((shape) => shapeFaces(part, shape).sort(byDepth)),
    )
    .map((face) => ({ ...face, bias: ORDERED_BIAS }));
}
