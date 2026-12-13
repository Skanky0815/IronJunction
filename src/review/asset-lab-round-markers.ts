import type { Container } from '../rendering/scene';
import { createClearanceMarker } from '../rendering/clearance-marker-drawing';
import { createZoneMarker } from '../rendering/zone-markers';

const ROUND_MARKERS: Partial<Record<string, (yaw: number) => Container>> = {
  clearance: createClearanceMarker,
  zoneStone: createZoneMarker,
};

export function addRoundMarker(car: Container, kind: string, angle: number) {
  const create = ROUND_MARKERS[kind];
  if (create) car.addChild(create(angle));
  return !!create;
}
