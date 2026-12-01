import type { Consist, GameState } from '../shared/types';
import { consistLength } from './track';
export const SERVICE_BRAKE = 0.65;
export const SHUNTING_LIMIT = 5;
export function brakingDistance(speed: number) {
  return (speed * speed) / (2 * SERVICE_BRAKE);
}
export function accelerationLimit(s: GameState, c: Consist) {
  const vehicles = c.vehicleIds.map((id) => s.vehicles[id]);
  const mass = vehicles.reduce((sum, v) => sum + v.weight + v.load, 0) * 1000;
  const force = vehicles
    .filter((v) => v.kind === 'locomotive')
    .reduce(
      (sum, v) =>
        sum +
        Math.min(
          v.tractiveEffort * 1000,
          (v.power * 1000) / Math.max(c.speed, 1),
        ),
      0,
    );
  return Math.max(0, Math.min(0.6, (force * 0.35) / mass - 0.01));
}
export function speedLimit(s: GameState, c: Consist) {
  let limit = Math.min(
    c.movementMode === 'train' ? 8 : SHUNTING_LIMIT,
    ...c.vehicleIds.map((id) => s.vehicles[id].maxSpeed / 3.6),
  );
  const rear = c.head - consistLength(s, c);
  let start = 0;
  for (const leg of c.path) {
    const e = s.network.edges[leg.edgeId];
    if (start + e.geometry.length > rear && start < (c.target ?? c.head))
      limit = Math.min(limit, e.speedLimit);
    start += e.geometry.length;
  }
  return limit;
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
