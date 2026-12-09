import type { Consist, Leg, Network } from '../shared/types';
import { SERVICE_BRAKE } from './speed-profile';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import { homeSignalOf } from './line-blocks';
import { portalById } from './portals';

export const ENTRY_WINDOW = 1;
const MARGIN = 0.9;

function roomAhead(network: Network, portalId: string, leg: Leg, head: number) {
  const edge = network.edges[leg.edgeId],
    length = edge.geometry.length,
    along = (d: number) => (leg.direction === 1 ? d : length - d);
  const signalId = homeSignalOf(network, portalById(network, portalId));
  const signal = network.signals.find((x) => x.id === signalId);
  const onEdge =
    signal?.position.edgeId === leg.edgeId &&
    signal.position.direction === leg.direction;
  const stop = onEdge
    ? along(signal.position.distance) - SIGNAL_STOP_DISTANCE
    : length;
  return { room: stop - head, limit: edge.speedLimit };
}

export function launchEntry(
  network: Network,
  c: Consist,
  portalId: string,
  wanted: number,
) {
  if (c.target === null || wanted <= 0) return;
  const ahead = roomAhead(network, portalId, c.path[0], c.head),
    room = Math.min(ahead.room, c.target - c.head);
  if (room <= 0) return;
  c.speed = Math.min(
    wanted,
    ahead.limit,
    Math.sqrt(2 * SERVICE_BRAKE * room) * MARGIN,
  );
}
