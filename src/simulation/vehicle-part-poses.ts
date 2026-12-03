import type { GameState } from '../shared/types';
import { vehicleParts } from '../shared/vehicle-parts';
import { locate } from './track';
import { sample } from './geometry';
export function vehiclePartPoses(s: GameState, vehicleId: string) {
  const c = s.consists.find((c) => c.vehicleIds.includes(vehicleId)),
    v = s.vehicles[vehicleId];
  if (!c || !v) return [];
  const index = c.vehicleIds.indexOf(vehicleId);
  const offset = c.vehicleIds
    .slice(0, index)
    .reduce((sum, id) => sum + s.vehicles[id].length, 0);
  const center = c.head - offset - v.length / 2;
  return vehicleParts(v.model, v.length).map((part) => {
    const p = locate(s.network, c.path, center + v.facing * part.center);
    const q = sample(s.network.edges[p.edgeId].geometry, p.distance);
    return {
      ...part,
      ...p,
      ...q,
      id: vehicleId,
      partId: part.id,
      offstage: !!c.offstage,
      angle: q.angle + (p.direction * v.facing === -1 ? Math.PI : 0),
    };
  });
}
