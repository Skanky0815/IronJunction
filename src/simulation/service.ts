import type { Consist, GameState, ServiceKind } from '../shared/types';
import { vehiclePoses } from './track';

export const COAL_CAPACITY = 1000;
export const WATER_CAPACITY = 4000;
export const SERVICE_DURATION: Record<ServiceKind, number> = {
  coal: 30,
  water: 45,
  repair: 120,
};
function atPlatformWaterCrane(s: GameState, c: Consist) {
  const locomotive = c.vehicleIds.find(
    (id) => s.vehicles[id].kind === 'locomotive',
  );
  const pose = vehiclePoses(s).find((p) => p.id === locomotive);
  return pose?.edgeId === 'g1' && Math.abs(pose.distance - 300) <= 6;
}
function inDepot(s: GameState, c: Consist) {
  const pose = vehiclePoses(s).find((p) => p.id === c.vehicleIds[0])!;
  const length = s.vehicles[pose.id].length;
  const edge = s.network.edges.depot;
  return (
    pose.edgeId === 'depot' &&
    pose.distance - length / 2 >= edge.geometry.length - 60 &&
    pose.distance + length / 2 <= edge.geometry.length
  );
}
export function canService(
  s: GameState,
  c: Consist,
  kind: ServiceKind = 'coal',
): string | null {
  if (c.service) return 'Lokdienst läuft bereits.';
  if (
    c.speed !== 0 ||
    c.target !== null ||
    s.reservations.some((r) => r.consistId === c.id)
  )
    return c.journey
      ? 'Ankunft am Versorgungsstand abwarten. Der Fahrweg wird am Halt automatisch freigegeben.'
      : 'Anhalten und Fahrstraße auflösen.';
  if (kind === 'water' && atPlatformWaterCrane(s, c)) return null;
  if (
    c.vehicleIds.length !== 1 ||
    s.vehicles[c.vehicleIds[0]].kind !== 'locomotive'
  )
    return 'Lok allein ohne Wagen in den Schuppen fahren.';
  if (!inDepot(s, c))
    return kind === 'water'
      ? 'Lok am Bahnsteig-Wasserkran (Gleis 1, 300 m ab Westweiche) oder im Lokschuppen abstellen.'
      : 'Lok vollständig in den letzten 60 m des Lokschuppengleises abstellen.';
  return null;
}
