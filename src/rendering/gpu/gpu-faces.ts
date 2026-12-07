import { earcut } from 'pixi.js';
import type { MaterialPalette } from '../coal-materials';
import type { Face } from '../modular/mesh';
import { paintedLight } from '../modular/painted-finish';
import { textureRepeatScale, textureTint } from '../modular/drawing';
import type { MaterialKind, Vec3 } from '../modular/assembly';
import { SAMPLERS } from './gpu-shader';

export type GpuFace = Face & { bias?: number; unlit?: boolean };
export type ModelBuffers = {
  position: number[];
  normal: number[];
  color: number[];
  uv: number[];
  material: number[];
  overlay: number[];
  index: number[];
};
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

const SWAPPED = ['sawmillBoard', 'wagonCabWood', 'coachPaint'];
const LIT_OVERLAY: Partial<Record<MaterialKind | string, number>> = {
  coachPaint: 0.62,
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

export function materialGroups(faces: GpuFace[], materials: MaterialPalette) {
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
    textured = slot > 0;
  const base = textured
    ? face.material === 'coachPaint' ||
      face.material === 'townPlaster' ||
      face.material === 'townDoor' ||
      face.material === 'townPaving'
      ? face.color
      : textureTint(face.material)
    : face.color;
  const [light, gain] = face.unlit ? [1, 0] : lightModel(face);
  return {
    color: rgb(base),
    material: [slot - 0.5 + face.alpha / 2, light, gain, face.bias ?? 0],
    overlay: overlay(face, textured),
  };
}

export function modelBuffers(faces: GpuFace[], slots: MaterialKind[]) {
  const out: ModelBuffers = {
    position: [],
    normal: [],
    color: [],
    uv: [],
    material: [],
    overlay: [],
    index: [],
  };
  for (const face of faces) appendFace(out, face, slots);
  return out;
}

function appendFace(out: ModelBuffers, face: GpuFace, slots: MaterialKind[]) {
  const start = out.position.length / 3,
    { color, material, overlay } = faceStyle(face, slots),
    { u, v, scale, swap } = uvBasis(face),
    n = face.normal;
  for (const p of face.points) {
    const a = dot(p, u) / scale,
      b = dot(p, v) / scale;
    out.position.push(p.x, p.y, p.z);
    out.normal.push(n.x, n.y, n.z);
    out.color.push(color[0], color[1], color[2]);
    out.uv.push(swap ? b : a, swap ? a : b);
    out.material.push(material[0], material[1], material[2], material[3]);
    out.overlay.push(overlay[0], overlay[1], overlay[2], overlay[3]);
  }
  for (const i of triangulate(face)) out.index.push(start + i);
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
  const r = (v: number, s: number) => Math.round(v / s);
  return `${r(n.x, 0.01)}/${r(n.y, 0.01)}/${r(n.z, 0.01)}/${r(d, 0.002)}`;
}

export function layerCoplanar(faces: GpuFace[]): GpuFace[] {
  const ranks = new Map<string, number>();
  return faces.map((face) => {
    const key = planeKey(face),
      rank = ranks.get(key) ?? 0;
    ranks.set(key, rank + 1);
    if (!rank) return face;
    const lift = Math.min(rank, PLANE_RANKS) * PLANE_STEP;
    return { ...face, bias: (face.bias ?? 0) + lift };
  });
}
