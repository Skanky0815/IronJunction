import type { Point } from '../shared/types';
import type { TablePlan } from '../levels/depot';
export function bayAt(plan: TablePlan, angle: number) {
  const bay = plan.bays.find(
    (b) => b.angle === angle || b.angle + Math.PI === angle,
  );
  if (!bay) throw Error('Kein Anschluss in dieser Stellung.');
  return bay;
}
export function radial(center: Point, angle: number, r: number) {
  return {
    x: center.x - r * Math.cos(angle),
    y: center.y - r * Math.sin(angle),
  };
}
