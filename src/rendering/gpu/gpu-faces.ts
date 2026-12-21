import { detailIndices, type DetailIndices } from './model-detail';
import earcut from 'earcut';
import type { Face } from '../modular/mesh';
import { paintedLight } from '../modular/painted-finish';
import {
  LOCOMOTIVE_TEXTURE_ALPHA,
  textureRepeatScale,
  textureTint,
} from '../modular/texture-style';
import type { MaterialKind, Vec3 } from '../modular/assembly';
import { CUTOUT_MATERIALS, SAMPLERS } from './gpu-shader';
import { packedValue } from './gpu-pack';

export type GpuFace = Face & { bias?: number; unlit?: boolean; bone?: number };
const rgb = (c: number) => [16, 8, 0].map((s) => ((c >> s) & 255) / 255);
const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;
const unit = (a: Vec3) => {
  const n = Math.hypot(a.x, a.y, a.z) || 1;
  return { x: a.x / n, y: a.y / n, z: a.z / n };
};
const cross = (a: Vec3, b: Vec3) => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});
function planar(face: Face) {
  const n = unit(face.normal),
    axis = Math.abs(n.z) < 0.9 ? { x: 0, y: 0, z: 1 } : { x: 1, y: 0, z: 0 };
  const u = unit(cross(axis, n)),
    v = cross(n, u),
    out: number[] = [];
  for (const p of face.points) out.push(dot(p, u), dot(p, v));
  return out;
}

export function triangulate(face: Face): number[] {
  const count = face.points.length;
  if (count === 3) return [0, 1, 2];
  if (count === 4 && convexQuad(face)) return [0, 1, 2, 0, 2, 3];
  const triangles = earcut(planar(face));
  if (triangles.length) return triangles;
  return Array.from({ length: count - 2 }, (_, i) => [0, i + 1, i + 2]).flat();
}

function convexQuad(face: Face) {
  const p = planar(face);
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = i * 2,
      b = ((i + 1) % 4) * 2,
      c = ((i + 2) % 4) * 2;
    const z =
      (p[b] - p[a]) * (p[c + 1] - p[b + 1]) -
      (p[b + 1] - p[a + 1]) * (p[c] - p[b]);
    if (Math.abs(z) < 1e-12) continue;
    if (sign && Math.sign(z) !== sign) return false;
    sign = Math.sign(z);
  }
  return true;
}

const SWAPPED = ['sawmillBoard', 'wagonCabWood', 'coachPaint', 'wagonWhite'];
const LIT_OVERLAY: Partial<Record<MaterialKind | string, number>> = {
  locomotivePaint: 1 - LOCOMOTIVE_TEXTURE_ALPHA,
  cargoWood: 0.67,
  coachPaint: 0.62,
  wagonWhite: 0.82,
  townPlaster: 0.72,
  townDoor: 0.62,
  townPaving: 0.72,
};
const OVERLAYS: Partial<Record<string, [number, number]>> = {
  coachRoof: [0xe4d3ad, 0.68],
  wagonInteriorWood: [0xa4a8a4, 0.52],
  wagonRoof: [0x9ba5a2, 0.68],
  quarryBallast: [0x969899, 0.28],
  stationOchreBrick: [0xd0b27a, 0.42],
  hutPlaster: [0xfffdf7, 0.65],
  platformWeatheredWood: [0xa29d94, 0.35],
};

export function materialGroups(
  faces: GpuFace[],
  materials: Partial<Record<MaterialKind, unknown>>,
) {
  const textured: MaterialKind[] = [];
  for (const f of faces)
    if (f.material && materials[f.material] && !textured.includes(f.material))
      textured.push(f.material);
  const groups = Array.from(
    { length: Math.max(1, Math.ceil(textured.length / SAMPLERS)) },
    (_, i) => ({
      slots: textured.slice(i * SAMPLERS, (i + 1) * SAMPLERS),
      faces: [] as GpuFace[],
    }),
  );
  for (const f of faces) {
    const index = f.material ? textured.indexOf(f.material) : -1;
    groups[index < 0 ? 0 : Math.floor(index / SAMPLERS)].faces.push(f);
  }
  return groups.filter((g) => g.faces.length);
}

function uvBasis(face: Face) {
  const n = unit(face.normal),
    axis = Math.abs(n.z) < 0.1 ? { x: 0, y: 0, z: 1 } : { x: 0, y: 1, z: 0 };
  const u = unit(cross(axis, n)),
    v = cross(n, u),
    scale = 2 * textureRepeatScale(face.material);
  return { u, v, scale, swap: SWAPPED.includes(face.material ?? '') };
}

function lightModel(face: Face) {
  const probe = (light: number) =>
    paintedLight({ material: face.material, light } as Face);
  const base = probe(0.72);
  return [base, probe(1) - base];
}

function overlay(face: Face, textured: boolean) {
  const lit = LIT_OVERLAY[face.material ?? ''];
  if (lit) return [...rgb(face.color), lit];
  const entry = textured ? OVERLAYS[face.material ?? ''] : undefined;
  return entry ? [...rgb(entry[0]), entry[1]] : [0, 0, 0, 0];
}

function faceStyle(face: GpuFace, slots: MaterialKind[]) {
  const slot = face.material ? slots.indexOf(face.material) + 1 : 0,
    textured = slot > 0,
    cut = textured && CUTOUT_MATERIALS.includes(face.material!) ? SAMPLERS : 0;
  const base = textured
    ? face.material === 'cabMetal' ||
      face.material === 'locomotivePaint' ||
      face.material === 'cabWood' ||
      face.material === 'wagonWhite' ||
      face.material === 'coachPaint' ||
      face.material === 'foliage' ||
      face.material === 'townPlaster' ||
      face.material === 'townDoor' ||
      face.material === 'townPaving'
      ? face.color
      : textureTint(face.material)
    : face.color;
  const [light, gain] = face.unlit ? [1, 0] : lightModel(face);
  return {
    color: rgb(base),
    material: [slot + cut - 0.5 + face.alpha / 2, light, gain, face.bias ?? 0],
    overlay: overlay(face, textured),
  };
}

export type ModelArrays = {
  position: Float32Array;
  normal: Int8Array;
  color: Uint8Array;
  uv: Float32Array;
  material: Float32Array;
  overlay: Uint8Array;
  glow: Float32Array;
  bone: Float32Array;
  index: Uint32Array;
  detail?: DetailIndices;
};

function dimensions(faces: GpuFace[], triangles: number[][]) {
  let vertices = 0,
    indices = 0,
    far = 0,
    mid = 0;
  faces.forEach((face, i) => {
    vertices += face.points.length;
    const n = triangles[i].length;
    indices += n;
    if (!face.detail) far += n;
    else if (face.detail === 1) mid += n;
  });
  return { vertices, indices, far, mid };
}

function allocate(
  faces: GpuFace[],
  triangles: number[][],
  glow: boolean,
): ModelArrays {
  const posed = faces[0]?.bone !== undefined;
  const { vertices, indices, far, mid } = dimensions(faces, triangles);
  return {
    position: new Float32Array(vertices * 3),
    normal: new Int8Array(vertices * 4),
    color: new Uint8Array(vertices * 4),
    uv: new Float32Array(vertices * 2),
    material: new Float32Array(vertices * 4),
    overlay: new Uint8Array(vertices * 4),
    glow: new Float32Array(glow ? vertices * 4 : 0),
    bone: new Float32Array(posed ? vertices : 0),
    index: new Uint32Array(indices),
    ...(!glow &&
      faces[0]?.alpha >= 1 &&
      far < indices && {
        detail: { reduced: new Uint32Array(far + mid), far },
      }),
  };
}

export function modelArrays(
  faces: GpuFace[],
  slots: MaterialKind[],
  glow = false,
) {
  const triangles = faces.map(triangulate),
    out = allocate(faces, triangles, glow),
    cursor = { vertex: 0, index: 0 };
  faces.forEach((face, i) => writeFace(out, cursor, face, slots, triangles[i]));
  if (out.detail) detailIndices(faces, triangles, out.index, out.detail);
  return out;
}

function writeStyle(
  out: ModelArrays,
  v: number,
  { color, material, overlay }: ReturnType<typeof faceStyle>,
) {
  for (let k = 0; k < 3; k++) out.color[v * 4 + k] = packedValue(color[k], 255);
  for (let k = 0; k < 4; k++) {
    out.material[v * 4 + k] = material[k];
    out.overlay[v * 4 + k] = packedValue(overlay[k], 255);
  }
}

function writeFace(
  out: ModelArrays,
  cursor: { vertex: number; index: number },
  face: GpuFace,
  slots: MaterialKind[],
  triangles: number[],
) {
  const start = cursor.vertex,
    style = faceStyle(face, slots),
    { u, v, scale, swap } = uvBasis(face),
    n = face.normal,
    normal = [n.x, n.y, n.z].map((c) => packedValue(c, 127)),
    glow = out.glow.length ? glowAnchor(face) : null;
  face.points.forEach((p, i) => {
    const at = cursor.vertex++,
      a = face.uv ? face.uv[i][0] : dot(p, u) / scale,
      b = face.uv ? face.uv[i][1] : dot(p, v) / scale;
    out.position[at * 3] = p.x;
    out.position[at * 3 + 1] = p.y;
    out.position[at * 3 + 2] = p.z;
    for (let k = 0; k < 3; k++) out.normal[at * 4 + k] = normal[k];
    out.uv[at * 2] = swap ? b : a;
    out.uv[at * 2 + 1] = swap ? a : b;
    writeStyle(out, at, style);
    if (glow) out.glow.set(glow, at * 4);
    if (out.bone.length) out.bone[at] = face.bone ?? 0;
  });
  for (const i of triangles) out.index[cursor.index++] = start + i;
}

const GLOW: Partial<Record<string, number>> = {
  windowGlass: 1,
  lampGlass: 2,
  litGlass: 3,
  shedGlass: 4,
};
export const glows = (face: Face) => !!GLOW[face.material ?? ''];

function glowAnchor(face: Face) {
  if (!glows(face)) return [0, 0, 0, 0];
  const kind = GLOW[face.material ?? ''] ?? 0;
  if (face.glowAt) return [face.glowAt.x, face.glowAt.y, face.glowAt.z, kind];
  const n = face.points.length,
    sum = face.points.reduce(
      (a, p) => ({ x: a.x + p.x, y: a.y + p.y, z: a.z + p.z }),
      { x: 0, y: 0, z: 0 },
    );
  return [sum.x / n, sum.y / n, sum.z / n, kind];
}

export function meshLayers(faces: GpuFace[]) {
  return [
    {
      write: true,
      glow: false,
      pick: (f: GpuFace) => f.alpha >= 1 && !glows(f),
    },
    { write: true, glow: true, pick: (f: GpuFace) => f.alpha >= 1 && glows(f) },
    {
      write: false,
      glow: false,
      pick: (f: GpuFace) => f.alpha < 1 && !glows(f),
    },
    { write: false, glow: true, pick: (f: GpuFace) => f.alpha < 1 && glows(f) },
  ].flatMap(({ write, glow, pick }) => {
    const selected = faces.filter(pick);
    return selected.length ? [{ faces: selected, write, glow }] : [];
  });
}

const PLANE_STEP = 0.002,
  PLANE_RANKS = 15;
function planeKey(face: Face) {
  const raw = unit(face.normal),
    sign =
      Math.abs(raw.x) > 1e-6
        ? Math.sign(raw.x)
        : Math.abs(raw.y) > 1e-6
          ? Math.sign(raw.y)
          : Math.sign(raw.z) || 1;
  const n = { x: raw.x * sign, y: raw.y * sign, z: raw.z * sign },
    d = dot(n, face.points[0]);
  const r = (v: number, s: number) => Math.round(v / s) + 0;
  const axis = (r(n.x, 0.01) * 203 + r(n.y, 0.01)) * 203 + r(n.z, 0.01);
  return axis * 1e8 + r(d, 0.002);
}

export function layerCoplanar(faces: GpuFace[]): GpuFace[] {
  const ranks = new Map<number, number>();
  return faces.map((face) => {
    const key = planeKey(face),
      rank = ranks.get(key) ?? 0;
    ranks.set(key, rank + 1);
    if (!rank) return face;
    const lift = Math.min(rank, PLANE_RANKS) * PLANE_STEP;
    return { ...face, bias: (face.bias ?? 0) + lift };
  });
}
