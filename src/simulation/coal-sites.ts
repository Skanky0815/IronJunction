import type { GameState, Network } from '../shared/types';
import { nearestCoalAnchor } from '../shared/coal-service-anchors';
import { sample, nearest } from './geometry';
import { vehiclePoses } from './track';
import { vehiclePartPoses } from './vehicle-part-poses';

export const COAL_CRANE_REACH = 4.2;
export type CoalCraneSite = ReturnType<typeof coalCraneSites>[number];
export function coalCraneSites(network: Network) {
  const edgeId = 'shed';
  if (!network.edges[edgeId]) return [];
  const distance = network.edges[edgeId].geometry.length - 63;
  const p = sample(network.edges[edgeId].geometry, distance);
  return [
    {
      id: 'bw',
      edgeId,
      distance,
      track: { x: p.x, y: p.y },
      restAngle: p.angle,
      ground: {
        x: p.x + Math.sin(p.angle) * 4.2,
        y: p.y - Math.cos(p.angle) * 4.2,
      },
    },
  ];
}

export function coalCraneConnection(
  s: GameState,
  vehicleId: string,
  site: CoalCraneSite,
) {
  const v = s.vehicles[vehicleId],
    pose = vehiclePoses(s).find((p) => p.id === vehicleId && !p.offstage);
  if (!v || !pose || pose.edgeId !== site.edgeId) return null;
  const parts = Object.fromEntries(
    vehiclePartPoses(s, vehicleId).map((p) => [p.partId, p]),
  );
  const anchor = nearestCoalAnchor(v.model, pose, site.ground, parts);
  if (!anchor) return null;
  const dx = anchor.position.x - site.ground.x,
    dy = anchor.position.y - site.ground.y;
  const x = dx * Math.cos(site.restAngle) + dy * Math.sin(site.restAngle);
  const y = -dx * Math.sin(site.restAngle) + dy * Math.cos(site.restAngle);
  if (Math.abs(Math.hypot(x, y) - COAL_CRANE_REACH) > 0.05) return null;
  return { x, y, z: anchor.position.z };
}

export function coalDeliveryZone(network: Network) {
  const site = coalCraneSites(network)[0];
  const middle = nearest(network.edges.coal.geometry, {
    x: site.ground.x - Math.cos(site.restAngle) * 4.5,
    y: site.ground.y,
  }).distance;
  return { low: middle - 8, high: middle + 8 };
}
