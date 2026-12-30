import { wetGoods, goodsVariant } from '../shared/g9-geometry';
import type { GameState, Vehicle } from '../shared/types';
import { G81 } from './g81-spec';
export type G81GameMotion = {
  phase: number;
  mileage: number;
  time: number | null;
  speed: number;
};
export const initialG81Motion = (v: Vehicle): G81GameMotion => ({
  phase: 0,
  mileage: v.mileage,
  time: null,
  speed: 0,
});
export function g81GameMotion(
  old: G81GameMotion,
  v: Vehicle,
  s: GameState,
): G81GameMotion {
  const c = s.consists.find((c) => c.vehicleIds.includes(v.id)),
    speed = (c?.speed ?? 0) * v.facing,
    phase =
      old.phase -
      ((Math.max(0, v.mileage - old.mileage) * 1000) /
        (wetGoods(goodsVariant(v.model))?.radius ?? G81.radius)) *
        v.facing;
  return {
    phase,
    mileage: v.mileage,
    time: s.time,
    speed,
  };
}
