import type { Frustum, Matrix4, Sphere } from 'three';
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

export type CasterFilter = (ball: Ball) => boolean;

export function shadowCasterFilter(
  fit: ShadowFit,
  view?: Frustum,
): CasterFilter {
  const box = shadowBox(fit);
  if (!view) return (ball: Ball) => inShadowBox(box, ball);
  const step = fit.half / 16;
  const planes = view.planes.map(({ normal, constant }) => ({
    normal,
    offset: Math.ceil(constant / step) * step + 6 * fit.texel,
    speed: -dot(normal, fit.direction),
  }));
  return (ball: Ball) => {
    if (!inShadowBox(box, ball)) return false;
    let enter = 0,
      exit = Infinity;
    for (const { normal, offset, speed } of planes) {
      const distance = dot(normal, ball.center) + offset + ball.radius;
      if (speed > 0) enter = Math.max(enter, -distance / speed);
      else if (speed < 0) exit = Math.min(exit, -distance / speed);
      else if (distance < 0) return false;
      if (enter > exit) return false;
    }
    return true;
  };
}
