import { craneLocations, craneBase } from './crane-sites';
import { vehiclePartPoses } from './vehicle-part-poses';
import type { GameState, Network, Point } from '../shared/types';
import { nearestWaterAnchor } from '../shared/vehicle-service-anchors';
import { sample } from './geometry';
import { vehiclePoses } from './track';
export const WATER_CRANE_REACH = 3.2;
export const PLATFORM_CRANE_REACH = 3.95;
export const WATER_CRANE_ALIGNMENT = 0.05;
export type WaterCraneSite = {
  id: string;
  kind: 'water';
  label?: string;
  apron?: boolean;
  z: number;
  secondEdgeId?: string;
  reach?: number;
  edgeId: string;
  distance: number;
  track: Point;
  ground: Point;
  restAngle: number;
};
export function waterCraneSites(network: Network): WaterCraneSite[] {
  return craneLocations(network).flatMap<WaterCraneSite>(
    ({ plan, ...site }) => {
      if (plan.kind !== 'water') return [];
      const secondEdgeId = plan.secondTrack;
      if (!secondEdgeId)
        return [{ ...site, kind: 'water', ground: craneBase(site, 3.8) }];
      const g = network.edges[secondEdgeId]?.geometry;
      if (!g || site.distance > g.length) return [];
      const other = sample(g, site.distance);
      return [
        {
          ...site,
          kind: 'water',
          secondEdgeId,
          reach: PLATFORM_CRANE_REACH,
          ground: {
            x: (site.track.x + other.x) / 2,
            y: (site.track.y + other.y) / 2,
          },
        },
      ];
    },
  );
}

export function craneStops(n: Network, site: WaterCraneSite): WaterCraneSite[] {
  const edgeId = site.secondEdgeId;
  if (!edgeId) return [site];
  const { x, y, angle } = sample(n.edges[edgeId].geometry, site.distance);
  return [site, { ...site, edgeId, track: { x, y }, restAngle: angle }];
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
    Math.abs(radius - (site.reach ?? WATER_CRANE_REACH)) > 0.6 + 1e-6
  )
    return null;
  return { x: p.x - site.ground.x, y: p.y - site.ground.y, z: p.z };
}

export function connectedWaterCrane(s: GameState, vehicleId: string) {
  for (const site of waterCraneSites(s.network)) {
    for (const stop of craneStops(s.network, site)) {
      const target = waterCraneConnection(s, vehicleId, stop);
      if (target) return { site, target };
    }
  }
}
