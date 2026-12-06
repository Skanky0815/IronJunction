import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 } from './t11-spec';

export const T11_CROSSHEAD = {
  bottom: T11.crossheadGuideBottom,
  top: T11.crossheadGuideTop,
  rear: T11.crossheadGuideRear,
  front: T11.crossheadGuideFront,
  deck: T11.cylinderDeckZ,
  piston: 0.82,
  red: T11.red,
  green: T11.green,
  steel: T11.gearSteel,
};
export type CrossheadProfile = typeof T11_CROSSHEAD;
export function t11CrossheadShoe(p: Vec3, spec = T11_CROSSHEAD) {
  const x = p.x - 0.12,
    z = spec.bottom;
  return [
    box(x, p.y - 0.11, spec.piston, 0.24, 0.22, z - spec.piston, spec.steel),
    ...shoeSides(p, spec),
    box(x - 0.025, p.y - 0.11, spec.top + 0.02, 0.29, 0.22, 0.04, spec.steel),
    tube(
      point(p.x, p.y - 0.13, p.z),
      point(p.x, p.y + 0.13, p.z),
      0.075,
      spec.steel,
    ),
  ];
}
export function t11CrossheadGuide(side: number, spec = T11_CROSSHEAD) {
  const y = side * 1.14,
    rear = spec.rear,
    front = spec.front;
  const bottom = spec.bottom,
    top = spec.top;
  return [
    box(rear, y - 0.06, bottom, front - rear, 0.12, top - bottom, spec.red),
    box(rear, y - 0.062, top - 0.015, front - rear, 0.124, 0.015, spec.steel),
    box(rear, y - 0.062, bottom, front - rear, 0.124, 0.015, spec.steel),
    ...guideMounts(side, spec),
  ];
}

function shoeSides(p: Vec3, spec: CrossheadProfile) {
  const x = p.x - 0.12,
    z = spec.bottom;
  return [-1, 1].map((s) =>
    box(x - 0.025, p.y + s * 0.0875 - 0.0225, z, 0.29, 0.045, 0.16, spec.steel),
  );
}

function guideMounts(side: number, spec: CrossheadProfile) {
  const y = side * 1.14,
    rear = spec.rear,
    front = spec.front;
  const top = spec.top,
    bottom = spec.bottom;
  return [
    box(rear - 0.06, y - 0.085, top, 0.14, 0.17, spec.deck - top, spec.red),
    box(
      front - 0.08,
      y - 0.09,
      bottom - 0.02,
      0.16,
      0.18,
      top - bottom + 0.07,
      spec.green,
    ),
  ];
}
