import type { Matrix4, Sphere } from 'three';
import { lightAxes } from './shadow-fit';
import type { ShadowFit, Vec3 } from './shadow-fit';

type Ball = { center: Vec3; radius: number };
export type ShadowBox = {
  x: Vec3;
  y: Vec3;
  u: number;
  v: number;
  half: number;
};

const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;

export function worldSphere(target: Sphere, local: Sphere, matrix: Matrix4) {
  return target.copy(local).applyMatrix4(matrix);
}

export function shadowBox(fit: ShadowFit): ShadowBox {
  const { x, y } = lightAxes(fit.direction);
  return { x, y, u: dot(fit.center, x), v: dot(fit.center, y), half: fit.half };
}

export function inShadowBox(box: ShadowBox, { center, radius }: Ball) {
  const reach = box.half + radius;
  return (
    Math.abs(dot(center, box.x) - box.u) <= reach &&
    Math.abs(dot(center, box.y) - box.v) <= reach
  );
}

export function sameMatrix(a: Matrix4, b: Matrix4) {
  const p = a.elements,
    q = b.elements;
  for (let i = 0; i < 16; i++) if (Math.abs(p[i] - q[i]) > 1e-9) return false;
  return true;
}
