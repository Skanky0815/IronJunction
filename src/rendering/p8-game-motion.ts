import type { GameState, Vehicle } from '../shared/types';
import { P8 } from './p8-spec';
export type P8GameMotion = {
  phase: number;
  mileage: number;
  time: number | null;
  speed: number;
  water: number;
};
export const initialP8Motion = (v: Vehicle): P8GameMotion => ({
  phase: 0,
  mileage: v.mileage,
  time: null,
  speed: 0,
  water: 0,
});
export function p8GameMotion(
  old: P8GameMotion,
  v: Vehicle,
  s: GameState,
  radius = P8.radius,
): P8GameMotion {
  const c = s.consists.find((c) => c.vehicleIds.includes(v.id)),
    speed = (c?.speed ?? 0) * v.facing,
    phase =
      old.phase -
      ((Math.max(0, v.mileage - old.mileage) * 1000) / radius) * v.facing;
  return {
    phase,
    water: speed
      ? 0
      : approach(
          old.water,
          c?.service?.kind === 'water' ? 1 : 0,
          s.paused || old.time === null
            ? 0
            : Math.max(0, s.time - old.time) / 2.5,
        ),
    mileage: v.mileage,
    time: s.time,
    speed,
  };
}

const approach = (value: number, target: number, step: number) =>
  value + Math.sign(target - value) * Math.min(step, Math.abs(target - value));
