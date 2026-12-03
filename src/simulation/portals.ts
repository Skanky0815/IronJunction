import type { Network, Point, Portal } from '../shared/types';

const EPS = 1e-6;

export function portalNodeId(network: Network, portal: Portal) {
  const edge = network.edges[portal.position.edgeId];
  return portal.position.distance > EPS ? edge.to : edge.from;
}

export function portalPoint(network: Network, portal: Portal): Point {
  return network.nodes[portalNodeId(network, portal)].point;
}

function degree(network: Network, nodeId: string) {
  return Object.values(network.edges).filter(
    (e) => e.from === nodeId || e.to === nodeId,
  ).length;
}

function atOuterEnd(network: Network, portal: Portal) {
  const edge = network.edges[portal.position.edgeId];
  if (!edge) return false;
  const { distance, direction } = portal.position;
  const atEnd = Math.abs(distance - edge.geometry.length) < EPS;
  const atStart = Math.abs(distance) < EPS;
  return (atEnd && direction === 1) || (atStart && direction === -1);
}

export function portalIssues(network: Network, lineIds: string[]) {
  const issues: string[] = [];
  const ids = new Set<string>();
  for (const portal of network.portals) {
    if (ids.has(portal.id)) issues.push(`Portal ${portal.id} doppelt.`);
    ids.add(portal.id);
    if (!atOuterEnd(network, portal))
      issues.push(`Portal ${portal.id} liegt nicht an einem Gleisende.`);
    else if (degree(network, portalNodeId(network, portal)) !== 1)
      issues.push(`Portal ${portal.id} liegt nicht an einem freien Gleisende.`);
    if (!lineIds.includes(portal.lineId))
      issues.push(`Portal ${portal.id}: unbekannter Streckenblock.`);
    if (portal.zone <= 0) issues.push(`Portal ${portal.id}: ungültige Zone.`);
  }
  return issues;
}
