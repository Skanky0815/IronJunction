import type {
  Leg,
  Network,
  Point,
  Portal,
  TravelDirection,
} from '../shared/types';
import { stopBoard } from './stop-markers';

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

export function portalById(network: Network, id: string): Portal {
  const portal = network.portals.find((p) => p.id === id);
  if (!portal) throw Error(`Unbekanntes Portal ${id}.`);
  return portal;
}

export function inward(portal: Portal): 1 | -1 {
  return portal.position.direction === 1 ? -1 : 1;
}

export function zoneStart(portal: Portal) {
  return portal.position.distance - portal.position.direction * portal.zone;
}

export function withinZone(
  portal: Portal,
  part: { edgeId: string; low: number; high: number },
) {
  if (part.edgeId !== portal.position.edgeId) return false;
  return portal.position.direction === 1
    ? part.low >= zoneStart(portal) - 1e-6
    : part.high <= zoneStart(portal) + 1e-6;
}

export function portalOfLine(network: Network, lineId: string) {
  const portal = network.portals.find((p) => p.lineId === lineId);
  if (!portal) throw Error(`Kein Portal für Strecke ${lineId}.`);
  return portal;
}

export const ENTRY_HEAD = 130;

export function travelOf(
  direction: 'westbound' | 'eastbound',
): TravelDirection {
  return direction === 'westbound' ? 'west' : 'east';
}

export function offstageAt(portal: Portal, trainLength = 0) {
  if (trainLength > portal.zone)
    throw Error(`Zug passt nicht in Portal ${portal.id}.`);
  return {
    offstage: portal.id,
    path: [{ edgeId: portal.position.edgeId, direction: inward(portal) }],
    head: Math.min(Math.max(ENTRY_HEAD, trainLength), portal.zone),
  };
}

export function exitGoal(network: Network, portal: Portal) {
  const { edgeId, direction } = portal.position;
  const board = stopBoard(network, edgeId, direction, ['stop']);
  if (!board) throw Error(`Portal ${portal.id} ohne Streckengrenze.`);
  return { edgeId, distance: board.position.distance };
}

export function atExit(
  network: Network,
  portal: Portal,
  front: { edgeId: string; distance: number },
) {
  const goal = exitGoal(network, portal);
  return (
    front.edgeId === goal.edgeId && Math.abs(front.distance - goal.distance) < 1
  );
}

export function legTravel(network: Network, leg: Leg) {
  const portal = network.portals.find((p) => p.position.edgeId === leg.edgeId);
  return leg.direction === (portal?.position.direction ?? 1)
    ? 'outbound'
    : 'inbound';
}
