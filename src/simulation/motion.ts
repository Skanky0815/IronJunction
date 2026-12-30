import type { Consist, GameState } from '../shared/types';
import { steaming, winchAcceleration } from './locomotive-condition';
import { RESISTANCE, SERVICE_BRAKE } from './motion-constants';
export { RESISTANCE, SERVICE_BRAKE } from './motion-constants';
export { SHUNTING_LIMIT, speedLimit } from './speed-profile';
export function brakingDistance(speed: number) {
  return (speed * speed) / (2 * SERVICE_BRAKE);
}
const ADHESION_SHARE = 0.35;

export function hauledLoad(
  loco: { weight: number; power: number; tractiveEffort: number },
  speed: number,
  acceleration: number,
) {
  const force = Math.min(
    loco.tractiveEffort * 1000,
    (loco.power * 1000) / Math.max(speed, 1),
  );
  const total = (force * ADHESION_SHARE) / (acceleration + RESISTANCE) / 1000;
  return Math.max(0, total - loco.weight);
}

export function accelerationLimit(s: GameState, c: Consist) {
  const winch = winchAcceleration(s, c);
  if (winch) return winch;
  const vehicles = c.vehicleIds.map((id) => s.vehicles[id]);
  const mass = vehicles.reduce((sum, v) => sum + v.weight + v.load, 0) * 1000;
  const force = vehicles
    .filter((v) => v.kind === 'locomotive')
    .reduce(
      (sum, v) =>
        sum +
        steaming(v) *
          Math.min(
            v.tractiveEffort * 1000,
            (v.power * 1000) / Math.max(c.speed, 1),
          ),
      0,
    );
  return Math.max(
    0,
    Math.min(0.6, (force * ADHESION_SHARE) / mass - RESISTANCE),
  );
}
function finalBrakeStep(speed: number, remaining: number, dt: number) {
  const stopping = brakingDistance(speed);
  if (speed > 0 && speed <= SERVICE_BRAKE * dt && remaining <= stopping + 1e-8)
    return {
      distance: Math.min(remaining, stopping),
      speed: 0,
      acceleration: -SERVICE_BRAKE,
    };
  return null;
}
function safeNextSpeed(speed: number, remaining: number, dt: number) {
  const bdt = SERVICE_BRAKE * dt;
  const discriminant =
    bdt * bdt - 4 * bdt * speed + 8 * SERVICE_BRAKE * remaining;
  return Math.max(0, (-bdt + Math.sqrt(Math.max(0, discriminant))) / 2);
}
export function unguardedMotion(
  speed: number,
  remaining: number,
  limit: number,
  acceleration: number,
  dt: number,
) {
  const next = Math.max(0, Math.min(speed + acceleration * dt, limit));
  const distance = Math.min(remaining, ((speed + next) * dt) / 2);
  return { distance, speed: next, acceleration: (next - speed) / dt };
}
export function integrateMotion(
  speed: number,
  remaining: number,
  limit: number,
  acceleration: number,
  dt: number,
) {
  if (remaining <= 1e-9) return { distance: 0, speed: 0, acceleration: 0 };
  const finalStep = finalBrakeStep(speed, remaining, dt);
  if (finalStep) return finalStep;
  const safe = safeNextSpeed(speed, remaining, dt);
  const next = Math.max(0, Math.min(speed + acceleration * dt, limit, safe));
  const distance = ((speed + next) * dt) / 2;
  return {
    distance: Math.min(remaining, distance),
    speed: next,
    acceleration: (next - speed) / dt,
  };
}
