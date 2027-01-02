import { craneLocations, craneBase } from './crane-sites';
import { loadingSection } from './loading-siding';
import type { GameState, Network } from '../shared/types';
import { nearestCoalAnchor } from '../shared/coal-service-anchors';
import { nearest } from './geometry';
import { vehiclePoses } from './track';
import { vehiclePartPoses } from './vehicle-part-poses';

export const COAL_CRANE_REACH = 4.2;
export type CoalCraneSite = ReturnType<typeof coalCraneSites>[number];
export function coalCraneSites(network: Network) {
  return craneLocations(network).flatMap(({ plan, ...site }) =>
    plan.kind === 'coal'
      ? [
          {
            ...site,
            store: plan.store,
            bunkerOffset: plan.bunkerOffset ?? { x: 0, y: 0 },
            focus: plan.focus,
            ground: craneBase(site, COAL_CRANE_REACH),
          },
        ]
      : [],
  );
}
export function connectedCoalCrane(s: GameState, vehicleId: string) {
  return coalCraneSites(s.network).find((site) =>
    coalCraneConnection(s, vehicleId, site),
  );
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

export function coalDeliveryZone(network: Network, edgeId?: string) {
  if (edgeId === undefined) {
    const tracks = Object.keys(network.edges).filter(
      (edge) => loadingSection(edge, network)?.bounds.kind === 'crane',
    );
    if (tracks.length !== 1) throw Error('Kohle-Ladegleis auswählen.');
    edgeId = tracks[0];
  }
  const bounds = loadingSection(edgeId, network)?.bounds;
  const site =
    bounds?.kind === 'crane' &&
    coalCraneSites(network).find((c) => c.id === bounds.crane);
  if (!site || !network.edges[edgeId])
    throw Error('Kein Bekohlungskran für ' + edgeId);
  const middle = nearest(network.edges[edgeId].geometry, {
    x: site.ground.x - Math.cos(site.restAngle) * 4.5,
    y: site.ground.y - Math.sin(site.restAngle) * 4.5,
  }).distance;
  return { low: middle - 8, high: middle + 8 };
}
