import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 } from './t11-spec';

export function t11CrossheadShoe(p: Vec3) {
  const x = p.x - 0.12,
    z = T11.crossheadGuideBottom;
  return [
    box(x, p.y - 0.11, 0.82, 0.24, 0.22, z - 0.82, T11.gearSteel),
    ...shoeSides(p),
    box(
      x - 0.025,
      p.y - 0.11,
      T11.crossheadGuideTop + 0.02,
      0.29,
      0.22,
      0.04,
      T11.gearSteel,
    ),
    tube(
      point(p.x, p.y - 0.13, p.z),
      point(p.x, p.y + 0.13, p.z),
      0.075,
      T11.gearSteel,
    ),
  ];
}
export function t11CrossheadGuide(side: number) {
  const y = side * 1.14,
    rear = T11.crossheadGuideRear,
    front = T11.crossheadGuideFront;
  const bottom = T11.crossheadGuideBottom,
    top = T11.crossheadGuideTop;
  return [
    box(rear, y - 0.06, bottom, front - rear, 0.12, top - bottom, T11.red),
    box(
      rear,
      y - 0.062,
      top - 0.015,
      front - rear,
      0.124,
      0.015,
      T11.gearSteel,
    ),
    box(rear, y - 0.062, bottom, front - rear, 0.124, 0.015, T11.gearSteel),
    ...guideMounts(side),
  ];
}

function shoeSides(p: Vec3) {
  const x = p.x - 0.12,
    z = T11.crossheadGuideBottom;
  return [-1, 1].map((s) =>
    box(
      x - 0.025,
      p.y + s * 0.0875 - 0.0225,
      z,
      0.29,
      0.045,
      0.16,
      T11.gearSteel,
    ),
  );
}

function guideMounts(side: number) {
  const y = side * 1.14,
    rear = T11.crossheadGuideRear,
    front = T11.crossheadGuideFront;
  const top = T11.crossheadGuideTop,
    bottom = T11.crossheadGuideBottom;
  return [
    box(
      rear - 0.06,
      y - 0.085,
      top,
      0.14,
      0.17,
      T11.cylinderDeckZ - top,
      T11.red,
    ),
    box(
      front - 0.08,
      y - 0.09,
      bottom - 0.02,
      0.16,
      0.18,
      top - bottom + 0.07,
      T11.green,
    ),
  ];
}
