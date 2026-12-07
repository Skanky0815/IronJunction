import type { GameState } from '../shared/types';

const lastTravel = new Map<string, 1 | -1>();

export function crewToward(s: GameState, vehicleId: string): 1 | -1 {
  const v = s.vehicles[vehicleId];
  const c = s.consists.find((c) => c.vehicleIds.includes(vehicleId));
  const known = lastTravel.get(vehicleId);
  if (!c || (c.speed <= 0 && known)) return known ?? v.facing;
  lastTravel.set(vehicleId, v.facing);
  return v.facing;
}

export function forgetCrews(s: GameState) {
  for (const id of lastTravel.keys())
    if (!s.vehicles[id]) lastTravel.delete(id);
}
