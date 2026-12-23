import type { GameState, Vehicle } from '../shared/types';
import { T11 } from './t11-spec';
export type T11GameMotion = {
  phase: number;
  mileage: number;
  time: number | null;
  sand: number;
  water: number;
  coal: number;
  speed: number;
};
export const initialT11Motion = (v: Vehicle): T11GameMotion => ({
  phase: 0,
  mileage: v.mileage,
  time: null,
  sand: 0,
  water: 0,
  coal: 0,
  speed: 0,
});
const approach = (v: number, target: number, step: number) =>
  v + Math.sign(target - v) * Math.min(step, Math.abs(target - v));
export function t11GameMotion(
  old: T11GameMotion,
  v: Vehicle,
  s: GameState,
  radius = T11.radius,
): T11GameMotion {
  const c = s.consists.find((c) => c.vehicleIds.includes(v.id)),
    dt = s.paused || old.time === null ? 0 : Math.max(0, s.time - old.time),
    speed = (c?.speed ?? 0) * v.facing,
    phase =
      old.phase -
      ((Math.max(0, v.mileage - old.mileage) * 1000) / radius) * v.facing;
  const opening = !speed ? c?.service?.kind : undefined;
  return {
    phase,
    mileage: v.mileage,
    time: s.time,
    speed,
    sand: speed ? 0 : approach(old.sand, opening === 'sand' ? 1 : 0, dt / 2.5),
    water: speed
      ? 0
      : approach(old.water, opening === 'water' ? 1 : 0, dt / 2.5),
    coal: speed ? 0 : approach(old.coal, opening === 'coal' ? 1 : 0, dt / 2.5),
  };
}
