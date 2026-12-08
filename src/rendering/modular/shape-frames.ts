import { transform } from './assembly';
import type { Box, PlacedPart, Surface, Tube, Vec3 } from './assembly';

export type Shape = Tube | Box | Surface;
export type Frame = { e: number[]; o: Vec3; points: Vec3[] };
export type Anchors = { rank: number; at: number[] };

const SPREAD = 0.01;

function turned(v: Vec3, angle: number) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return [v.x * c - v.y * s, v.x * s + v.y * c, v.z];
}

function tubeFrame(shape: Tube, part: PlacedPart): Frame {
  const { from, to } = shape,
    a = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z },
    length = Math.hypot(a.x, a.y, a.z) || 1,
    n = { x: a.x / length, y: a.y / length, z: a.z / length },
    flat = Math.abs(n.z) < 0.9,
    raw = flat ? { x: n.y, y: -n.x, z: 0 } : { x: 0, y: n.z, z: -n.y },
    size = Math.hypot(raw.x, raw.y, raw.z) || 1,
    u = { x: raw.x / size, y: raw.y / size, z: raw.z / size },
    v = {
      x: n.y * u.z - n.z * u.y,
      y: n.z * u.x - n.x * u.z,
      z: n.x * u.y - n.y * u.x,
    };
  return {
    e: [a, u, v].flatMap((axis) => turned(axis, part.angle)),
    o: transform(from, part.position, part.angle),
    points: [from, to].map((p) => transform(p, part.position, part.angle)),
  };
}

function boxFrame({ from, size }: Box, part: PlacedPart): Frame {
  const far = { x: from.x + size.x, y: from.y + size.y, z: from.z + size.z };
  return {
    e: [
      { x: size.x || 1, y: 0, z: 0 },
      { x: 0, y: size.y || 1, z: 0 },
      { x: 0, y: 0, z: size.z || 1 },
    ].flatMap((axis) => turned(axis, part.angle)),
    o: transform(from, part.position, part.angle),
    points: [from, far].map((p) => transform(p, part.position, part.angle)),
  };
}

function surfaceFrame(shape: Surface, part: PlacedPart): Frame {
  const points = shape.points.map((p) =>
      transform(p, part.position, part.angle),
    ),
    [o, p, q] = points,
    a = [p.x - o.x, p.y - o.y, p.z - o.z],
    b = [q.x - o.x, q.y - o.y, q.z - o.z],
    n = [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ],
    length = Math.hypot(n[0], n[1], n[2]) || 1;
  return { e: [...a, ...b, ...n.map((c) => c / length)], o, points };
}

export const frameOf = (shape: Shape, part: PlacedPart) =>
  shape.kind === 'tube'
    ? tubeFrame(shape, part)
    : shape.kind === 'box'
      ? boxFrame(shape, part)
      : surfaceFrame(shape, part);

export function determinant(e: ArrayLike<number>) {
  const [a, b, c, d, f, g, h, i, j] = e as number[];
  return a * (f * j - g * i) - d * (b * j - c * i) + h * (b * g - c * f);
}

export function inverted(e: ArrayLike<number>) {
  const [a, b, c, d, f, g, h, i, j] = e as number[],
    det = determinant(e);
  if (!Number.isFinite(det) || Math.abs(det) < 1e-12) return null;
  return [
    (f * j - g * i) / det,
    (h * g - d * j) / det,
    (d * i - h * f) / det,
    (c * i - b * j) / det,
    (a * j - h * c) / det,
    (h * b - a * i) / det,
    (b * g - c * f) / det,
    (d * c - a * g) / det,
    (a * f - d * b) / det,
  ];
}

export const pointCount = (shape: Shape) =>
  shape.kind === 'tube' ? 2 : shape.kind === 'box' ? 4 : shape.points.length;

export function writePoints(part: PlacedPart, out: Float64Array, at: number) {
  const c = Math.cos(part.angle),
    s = Math.sin(part.angle),
    { x: px, y: py, z: pz } = part.position;
  const put = (x: number, y: number, z: number) => {
    out[at++] = px + x * c - y * s;
    out[at++] = py + x * s + y * c;
    out[at++] = pz + z;
  };
  for (const shape of part.shapes) {
    if (shape.kind === 'surface') {
      for (const p of shape.points) put(p.x, p.y, p.z);
      continue;
    }
    const { x, y, z } = shape.from;
    put(x, y, z);
    if (shape.kind === 'tube') {
      put(shape.to.x, shape.to.y, shape.to.z);
      continue;
    }
    put(x + shape.size.x, y, z);
    put(x, y + shape.size.y, z);
    put(x, y, z + shape.size.z);
  }
  return at;
}

function farthest(from: number, to: number, distance: (i: number) => number) {
  let best = from,
    reach = 0;
  for (let i = from; i < to; i++) {
    const d = distance(i);
    if (d > reach) {
      reach = d;
      best = i;
    }
  }
  return reach > SPREAD ? best : -1;
}

export function anchorsOf(p: Float64Array, from: number, to: number): Anchors {
  const at = [from],
    e = new Array<number>(9).fill(0);
  if (to <= from) return { rank: 0, at };
  const offset = (i: number, k: number) => p[i * 3 + k] - p[from * 3 + k];
  const tries = [
    (i: number) => Math.hypot(offset(i, 0), offset(i, 1), offset(i, 2)),
    (i: number) => {
      const x = offset(i, 0),
        y = offset(i, 1),
        z = offset(i, 2),
        along =
          (x * e[0] + y * e[1] + z * e[2]) /
          (e[0] ** 2 + e[1] ** 2 + e[2] ** 2);
      return Math.hypot(x - along * e[0], y - along * e[1], z - along * e[2]);
    },
    (i: number) =>
      Math.abs(offset(i, 0) * e[6] + offset(i, 1) * e[7] + offset(i, 2) * e[8]),
  ];
  for (const distance of tries) {
    const next = farthest(from, to, distance);
    if (next < 0) break;
    at.push(next);
    anchorFrame(p, { rank: 3, at: [...at, from, from] }, e);
  }
  return { rank: at.length, at };
}

export function anchorFrame(
  p: ArrayLike<number>,
  { rank, at }: Anchors,
  e: number[],
) {
  const o = at[0] * 3;
  for (let k = 0; k < 3; k++) {
    e[k] = p[at[1] * 3 + k] - p[o + k];
    e[3 + k] = p[at[2] * 3 + k] - p[o + k];
    e[6 + k] = rank > 3 ? p[at[3] * 3 + k] - p[o + k] : 0;
  }
  if (rank > 3) return e;
  const n = [
      e[1] * e[5] - e[2] * e[4],
      e[2] * e[3] - e[0] * e[5],
      e[0] * e[4] - e[1] * e[3],
    ],
    length = Math.hypot(n[0], n[1], n[2]) || 1;
  for (let k = 0; k < 3; k++) e[6 + k] = n[k] / length;
  return e;
}

export function gramOf(e: ArrayLike<number>) {
  const dot = (a: number, b: number) =>
    e[a] * e[b] + e[a + 1] * e[b + 1] + e[a + 2] * e[b + 2];
  return [
    dot(0, 0),
    dot(3, 3),
    dot(6, 6),
    dot(0, 3),
    dot(0, 6),
    dot(3, 6),
    determinant(e),
  ];
}
