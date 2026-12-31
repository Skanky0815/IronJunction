import type { Box, PlacedPart, Surface, Vec3 } from './assembly';
import {
  anchorFrame,
  anchorsOf,
  frameOf,
  gramOf,
  inverted,
  pointCount,
  writePoints,
} from './shape-frames';
import type { Anchors, Frame, Shape } from './shape-frames';

type RestShape = {
  shape: Shape;
  part: PlacedPart;
  bone: number;
  frame: Frame | null;
  inverse: number[] | null;
};
type RestPart = {
  shapes: [number, number];
  points: [number, number];
  loose: boolean;
  anchors: Anchors;
  inverse: number[] | null;
  gram: number[];
  bone: number;
};
export type RestPose = {
  parts: RestPart[];
  shapes: RestShape[];
  rest: Float64Array;
  now: Float64Array;
  bones: number;
  reach: number;
};
export type PoseResult = 'posed' | 'regroup' | 'rebuild';

export const POSE_FLOATS = 12;
const EPS = 1e-5;
const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const scratch = new Array<number>(9).fill(0);

function restPart(
  rest: Float64Array,
  shapes: [number, number],
  points: [number, number],
): RestPart {
  const anchors = anchorsOf(rest, points[0], points[1]),
    e = anchors.rank < 3 ? null : anchorFrame(rest, anchors, scratch),
    inverse = e && inverted(e);
  return {
    shapes,
    points,
    loose: !inverse,
    anchors,
    inverse,
    gram: e ? gramOf(e) : [],
    bone: 0,
  };
}

function number(pose: RestPose) {
  let bone = 0;
  for (const part of pose.parts) {
    if (!part.loose) part.bone = bone++;
    for (let i = part.shapes[0]; i < part.shapes[1]; i++)
      pose.shapes[i].bone = part.loose ? bone++ : part.bone;
  }
  pose.bones = bone;
}

export function restPose(placed: PlacedPart[]): RestPose {
  const shapes = placed.flatMap((part) =>
      part.shapes.map((shape): RestShape => ({
        shape,
        part,
        bone: 0,
        frame: null,
        inverse: null,
      })),
    ),
    count = shapes.reduce((sum, s) => sum + pointCount(s.shape), 0),
    rest = new Float64Array(count * 3),
    pose = { parts: [], shapes, rest, now: rest.slice(), bones: 0, reach: 0 };
  return measure(pose, placed);
}

const reachOf = (shape: Shape) =>
  shape.kind === 'tube'
    ? shape.radius
    : shape.kind === 'box'
      ? Math.hypot(shape.size.x, shape.size.y, shape.size.z)
      : 0;

function measure(pose: RestPose, placed: PlacedPart[]) {
  let shape = 0,
    at = 0;
  for (const part of placed) {
    const end = writePoints(part, pose.rest, at),
      shapes: [number, number] = [shape, shape + part.shapes.length];
    pose.parts.push(restPart(pose.rest, shapes, [at / 3, end / 3]));
    shape = shapes[1];
    at = end;
    for (const s of part.shapes) pose.reach = Math.max(pose.reach, reachOf(s));
  }
  number(pose);
  return pose;
}

const styles = (shape: Shape) =>
  shape.kind === 'box' && shape.faceStyles
    ? JSON.stringify(shape.faceStyles)
    : '';

function sameBuild(a: Shape, b: Shape) {
  if (a === b) return true;
  if (
    a.kind !== b.kind ||
    a.color !== b.color ||
    a.alpha !== b.alpha ||
    a.material !== b.material ||
    a.underlay !== b.underlay
  )
    return false;
  if (a.kind === 'tube')
    return (
      b.kind === 'tube' && a.radius === b.radius && a.flatRatio === b.flatRatio
    );
  if (a.kind === 'surface')
    return a.points.length === (b as Surface).points.length;
  const size = (b as Box).size;
  return (
    Math.abs(a.size.x - size.x) < EPS &&
    Math.abs(a.size.y - size.y) < EPS &&
    Math.abs(a.size.z - size.z) < EPS &&
    styles(a) === styles(b)
  );
}

function matrixOf(
  inv: number[],
  e: ArrayLike<number>,
  from: ArrayLike<number>,
  to: ArrayLike<number>,
  out: Float32Array,
  at: number,
) {
  for (let row = 0; row < 3; row++) {
    const k = at + row * 4,
      x = e[row],
      y = e[3 + row],
      z = e[6 + row],
      a = x * inv[0] + y * inv[3] + z * inv[6],
      b = x * inv[1] + y * inv[4] + z * inv[7],
      c = x * inv[2] + y * inv[5] + z * inv[8];
    out[k] = a;
    out[k + 1] = b;
    out[k + 2] = c;
    out[k + 3] = to[row] - (a * from[0] + b * from[1] + c * from[2]);
  }
}

export function applyPose(m: ArrayLike<number>, at: number, p: Vec3): Vec3 {
  return {
    x: m[at] * p.x + m[at + 1] * p.y + m[at + 2] * p.z + m[at + 3],
    y: m[at + 4] * p.x + m[at + 5] * p.y + m[at + 6] * p.z + m[at + 7],
    z: m[at + 8] * p.x + m[at + 9] * p.y + m[at + 10] * p.z + m[at + 11],
  };
}

const near = (a: Vec3, b: Vec3) =>
  Math.abs(a.x - b.x) < EPS &&
  Math.abs(a.y - b.y) < EPS &&
  Math.abs(a.z - b.z) < EPS;

function restFrame(rest: RestShape) {
  if (!rest.frame) {
    rest.frame = frameOf(rest.shape, rest.part);
    rest.inverse = inverted(rest.frame.e);
  }
  return rest.frame;
}

function poseShape(
  rest: RestShape,
  part: PlacedPart,
  shape: Shape,
  out: Float32Array,
) {
  const at = rest.bone * POSE_FLOATS,
    now = frameOf(shape, part),
    from = restFrame(rest);
  if (!rest.inverse) {
    out.set(IDENTITY, at);
    return from.points.every((p, i) => near(p, now.points[i]));
  }
  const { o } = now;
  matrixOf(
    rest.inverse,
    now.e,
    [from.o.x, from.o.y, from.o.z],
    [o.x, o.y, o.z],
    out,
    at,
  );
  if (shape.kind === 'tube') return true;
  return from.points.every((p, i) =>
    near(applyPose(out, at, p), now.points[i]),
  );
}

function rigid(part: RestPart, e: number[]) {
  const gram = gramOf(e);
  for (let i = 0; i < gram.length; i++)
    if (Math.abs(gram[i] - part.gram[i]) > EPS) return false;
  return true;
}

function follows(pose: RestPose, part: RestPart, m: Float32Array, at: number) {
  const { rest, now } = pose;
  for (let i = part.points[0] * 3; i < part.points[1] * 3; i += 3)
    for (let row = 0; row < 3; row++) {
      const k = at + row * 4,
        moved =
          m[k] * rest[i] +
          m[k + 1] * rest[i + 1] +
          m[k + 2] * rest[i + 2] +
          m[k + 3];
      if (Math.abs(moved - now[i + row]) > EPS) return false;
    }
  return true;
}

function posePart(pose: RestPose, part: RestPart, out: Float32Array) {
  const e = anchorFrame(pose.now, part.anchors, scratch),
    at = part.bone * POSE_FLOATS,
    o = part.anchors.at[0] * 3;
  if (!rigid(part, e)) return false;
  matrixOf(
    part.inverse!,
    e,
    pose.rest.subarray(o, o + 3),
    pose.now.subarray(o, o + 3),
    out,
    at,
  );
  return follows(pose, part, out, at);
}

function bound(pose: RestPose, out: Float32Array) {
  const { now, reach } = pose,
    box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (let i = 0; i < now.length; i++) {
    const k = i % 3;
    if (now[i] < box[k]) box[k] = now[i];
    if (now[i] > box[k + 3]) box[k + 3] = now[i];
  }
  if (!now.length) return out.fill(0);
  for (let k = 0; k < 3; k++) out[k] = (box[k] + box[k + 3]) / 2;
  out[3] =
    Math.hypot(box[3] - box[0], box[4] - box[1], box[5] - box[2]) / 2 + reach;
  return out;
}

function matches(pose: RestPose, placed: PlacedPart[]) {
  if (placed.length !== pose.parts.length) return false;
  let index = 0,
    at = 0;
  for (let p = 0; p < placed.length; p++) {
    for (const shape of placed[p].shapes) {
      const known = pose.shapes[index++];
      if (!known || !sameBuild(known.shape, shape)) return false;
    }
    if (index !== pose.parts[p].shapes[1]) return false;
    at = writePoints(placed[p], pose.now, at);
  }
  return true;
}

function loosen(pose: RestPose, out: Float32Array) {
  let changed = false;
  for (const part of pose.parts) {
    if (part.loose || posePart(pose, part, out)) continue;
    part.loose = true;
    changed = true;
  }
  if (changed) number(pose);
  return changed;
}

export function writePose(
  pose: RestPose,
  placed: PlacedPart[],
  out: Float32Array,
  bounds: Float32Array,
): PoseResult {
  if (!matches(pose, placed)) return 'rebuild';
  if (loosen(pose, out)) return 'regroup';
  for (let p = 0; p < placed.length; p++) {
    const part = pose.parts[p];
    if (!part.loose) continue;
    for (let i = part.shapes[0]; i < part.shapes[1]; i++) {
      const shape = placed[p].shapes[i - part.shapes[0]];
      if (!poseShape(pose.shapes[i], placed[p], shape, out)) return 'rebuild';
    }
  }
  bound(pose, bounds);
  return 'posed';
}
