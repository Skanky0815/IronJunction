import { connectionForService } from '../levels/network/connections';
import { networkLevel } from '../levels/catalog';
import { lineConnection, portalForConnection } from './world-portals';
import { portalPoint } from './portals';
import type {
  Network,
  Portal,
  TravelDirection,
  ServiceId,
} from '../shared/types';

export type Running = 'inbound' | 'outbound';
export function neighbourPortal(
  network: Network,
  id: string,
  running: Running,
  service: ServiceId = 'freight',
) {
  const level = networkLevel(network);
  if (level) {
    const link = connectionForService(
      level.links,
      { neighbour: id },
      running,
      service,
    );
    if (!link) return;
    return portalForConnection(network, link);
  }
  return network.portals.find((p) => {
    if (p.link.kind !== 'virtual' || p.link.neighbourId !== id) return false;
    const line = network.lines.find((l) => l.id === p.lineId);
    return !!line && (!line.running || line.running === running);
  });
}

export function requireNeighbourPortal(
  network: Network,
  id: string,
  running: Running,
) {
  const portal = neighbourPortal(network, id, running);
  if (!portal)
    throw Error('Kein passender Streckenanschluss für die Übergabe.');
  return portal;
}

export function portalSide(network: Network, portal: Portal): TravelDirection {
  const connection = lineConnection(network, portal);
  if (connection) return connection.side;
  if (networkLevel(network))
    throw Error('Unbekannter Streckenanschluss der Übergabe.');
  const xs = network.portals.map((p) => portalPoint(network, p).x);
  const middle = (Math.min(...xs) + Math.max(...xs)) / 2;
  return portalPoint(network, portal).x < middle ? 'west' : 'east';
}
