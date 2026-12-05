import type { Consist, GameState } from '../shared/types';
export function pushedShunter(s: GameState, c: Consist) {
  if (c.offstage || c.movementMode !== 'shunt' || c.speed <= 1e-6) return null;
  const front = s.vehicles[c.vehicleIds[0]];
  if (!front || front.kind === 'locomotive') return null;
  if (
    !c.vehicleIds.slice(1).some((id) => s.vehicles[id]?.kind === 'locomotive')
  )
    return null;
  return { vehicleId: front.id, end: front.facing };
}
