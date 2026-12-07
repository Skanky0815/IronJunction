import { Matrix } from 'pixi.js';
import type { Container } from 'pixi.js';
import { point, transform } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { gpuView, liveProject } from './gpu/gpu-model';
import { currentLift } from './gpu/gpu-routing';

export type DecalSpec = {
  anchor: Vec3;
  along: number;
  normal: number;
  kx: number;
  kz: number;
};
type Decal = DecalSpec & {
  text: Container;
  yaw: number;
  key: string;
  lift: number;
};
const decals = new Set<Decal>();
const byText = new WeakMap<Container, Decal>();
export const decalOf = (text: Container) => byText.get(text);

function place(d: Decal) {
  const { sin, cos, slant } = gpuView();
  const key = `${sin}/${cos}/${slant}/${d.yaw}`;
  if (key === d.key) return false;
  d.key = key;
  const normal = d.normal + d.yaw,
    along = d.along + d.yaw;
  const facing = -Math.sin(normal) * sin + Math.cos(normal) * cos;
  d.text.visible = facing > 0.05;
  const p = transform(d.anchor, point(), d.yaw),
    q = liveProject({ ...p, z: p.z + d.lift });
  d.text.setFromMatrix(
    new Matrix(
      Math.cos(along) * d.kx,
      Math.sin(along) * d.kx,
      sin * slant * d.kz,
      cos * slant * d.kz,
      q.x,
      q.y,
    ),
  );
  return true;
}

export function liveDecal(text: Container, spec: DecalSpec, yaw = 0) {
  const decal: Decal = { ...spec, text, yaw, key: '', lift: currentLift() };
  decals.add(decal);
  byText.set(text, decal);
  place(decal);
  return decal;
}

export function turnDecals(list: Decal[], yaw: number) {
  let changed = false;
  for (const d of list) {
    d.yaw = yaw;
    changed = place(d) || changed;
  }
  return changed;
}

export function updateDecals() {
  let changed = false;
  for (const d of decals) {
    if (d.text.destroyed) decals.delete(d);
    else changed = place(d) || changed;
  }
  return changed;
}

export function wallSpec(
  local: Vec3,
  angle: number,
  side: number,
  kx: number,
  kz = kx,
): DecalSpec {
  const yaw = angle + (side < 0 ? Math.PI : 0);
  return {
    anchor: transform(local, point(), angle),
    along: yaw,
    normal: yaw,
    kx,
    kz,
  };
}
