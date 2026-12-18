import { vehiclePartPoses } from './vehicle-part-poses';
import type { GameState, Network, Point } from '../shared/types';
import { nearestWaterAnchor } from '../shared/vehicle-service-anchors';
import { sample } from './geometry';
import { vehiclePoses } from './track';
export const WATER_CRANE_REACH = 3.2;
export const PLATFORM_CRANE_REACH = 3.95;
export const WATER_CRANE_ALIGNMENT = 0.05;
export type WaterCraneSite = {
  id: 'platform' | 'depot';
  secondEdgeId?: string;
  reach?: number;
  edgeId: string;
  distance: number;
  track: Point;
  ground: Point;
  restAngle: number;
};
export function waterCraneSites(network: Network): WaterCraneSite[] {
  const edge = network.edges.shed ?? network.edges.depot;
  const sites: WaterCraneSite[] = [];
  if (edge) {
    const distance = edge.geometry.length - 53;
    const { x, y, angle } = sample(edge.geometry, distance);
    sites.push({
      id: 'depot',
      edgeId: edge.id,
      distance,
      track: { x, y },
      restAngle: angle,
      ground: { x: x + Math.sin(angle) * 3.8, y: y - Math.cos(angle) * 3.8 },
    });
  }
  if (network.platformCrane)
    sites.push(platformSite(network, network.platformCrane));
  return sites;
}

function platformSite(
  n: Network,
  {
    tracks: [edgeId, secondEdgeId],
    distance,
  }: NonNullable<Network['platformCrane']>,
): WaterCraneSite {
  const { x, y, angle } = sample(n.edges[edgeId].geometry, distance);
  const other = sample(n.edges[secondEdgeId].geometry, distance);
  return {
    id: 'platform',
    edgeId,
    secondEdgeId,
    distance,
    track: { x, y },
    restAngle: angle,
    reach: PLATFORM_CRANE_REACH,
    ground: { x: (x + other.x) / 2, y: (y + other.y) / 2 },
  };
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
