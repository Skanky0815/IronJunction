import { vehiclePartPoses } from './vehicle-part-poses';
import type { GameState, Network, Point } from '../shared/types';
import { nearestWaterAnchor } from '../shared/vehicle-service-anchors';
import { sample } from './geometry';
import { vehiclePoses } from './track';
export const WATER_CRANE_REACH = 3.2;
export const WATER_CRANE_ALIGNMENT = 0.05;
export type WaterCraneSite = {
  id: 'platform' | 'depot';
  edgeId: string;
  distance: number;
  track: Point;
  ground: Point;
  restAngle: number;
};
export function waterCraneSites(network: Network): WaterCraneSite[] {
  const locations: [WaterCraneSite['id'], string, number][] = [
    [
      'depot',
      network.edges.shed ? 'shed' : 'depot',
      (network.edges.shed ?? network.edges.depot).geometry.length - 48,
    ],
  ];
  return locations.map(([id, edgeId, distance]) => {
    const p = sample(network.edges[edgeId].geometry, distance);
    return {
      id,
      edgeId,
      distance,
      track: { x: p.x, y: p.y },
      restAngle: p.angle,
      ground: {
        x: p.x + Math.sin(p.angle) * 3.8,
        y: p.y - Math.cos(p.angle) * 3.8,
      },
    };
  });
}
export function waterCraneConnection(
  s: GameState,
  vehicleId: string,
  site: WaterCraneSite,
) {
  const v = s.vehicles[vehicleId],
    pose = vehiclePoses(s).find((p) => p.id === vehicleId && !p.offstage);
  if (!v || !pose || pose.edgeId !== site.edgeId) return null;
  const parts = Object.fromEntries(
    vehiclePartPoses(s, vehicleId).map((p) => [p.partId, p]),
  );
  const anchor = nearestWaterAnchor(v.model, pose, site.ground, parts);
  if (!anchor) return null;
  const p = anchor.position,
    dx = p.x - site.track.x,
    dy = p.y - site.track.y;
  const along = dx * Math.cos(site.restAngle) + dy * Math.sin(site.restAngle);
  const radius = Math.hypot(p.x - site.ground.x, p.y - site.ground.y);
  if (
    Math.abs(along) > WATER_CRANE_ALIGNMENT ||
    Math.abs(radius - WATER_CRANE_REACH) > 0.6 + 1e-6
  )
    return null;
  return { x: p.x - site.ground.x, y: p.y - site.ground.y, z: p.z };
}
