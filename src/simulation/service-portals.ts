import { adjacentStops } from '../levels/network/timetable';
import type { LevelData } from '../levels/catalog';
import type { Guide } from './level-services';
import type { Network, ServiceId, TravelDirection } from '../shared/types';
import { networkLevel } from '../levels/catalog';
import { connectionForService } from '../levels/network/connections';
import { portalById } from './portals';
import { networkLine, serviceLines } from './train-services';
import { lineConnection, portalForConnection } from './world-portals';

export function opposite(direction: TravelDirection): TravelDirection {
  return direction === 'west' ? 'east' : 'west';
}

function routeLinks(
  level: LevelData,
  service: ServiceId,
  side: TravelDirection,
) {
  const route =
    service === 'freight'
      ? undefined
      : (level.timetable[service] ??
        (service === 'passenger' ? level.timetable.manual : undefined));
  if (!route) return level.links;
  const { previous, next } = adjacentStops(route, level.id);
  const connections = level.links.connections.filter(
    (c) =>
      c.side === side && (c.neighbour === previous || c.neighbour === next),
  );
  return { connections };
}

function servicePortal(
  n: Network,
  service: ServiceId,
  side: TravelDirection,
  running: 'inbound' | 'outbound',
) {
  const level = networkLevel(n);
  if (!level)
    return portalById(
      n,
      n.stations?.[0]?.servicePortals?.[side][
        running === 'inbound' ? 'entry' : 'exit'
      ] ?? networkLine(n, service).ends[side],
    );
  const link = connectionForService(
    routeLinks(level, service, side),
    { side },
    running,
    service,
  );
  if (!link)
    throw Error(
      'Kein Streckenanschluss für ' + service + ' · ' + side + ' · ' + running,
    );
  const portal = portalForConnection(n, link);
  if (!portal) throw Error('Fehlendes Portal für ' + link.line.id);
  return portal;
}

export function serviceEntry(
  network: Network,
  service: ServiceId,
  direction: TravelDirection,
) {
  return servicePortal(network, service, opposite(direction), 'inbound');
}
export function serviceExit(
  network: Network,
  service: ServiceId,
  direction: TravelDirection,
) {
  return servicePortal(network, service, direction, 'outbound');
}

export function inboundDirection(
  service: ServiceId,
  portalId: string,
  network?: Network,
): TravelDirection {
  if (network && networkLevel(network)) {
    const portal = portalById(network, portalId);
    const link = lineConnection(network, portal);
    if (!link || link.line.running === 'outbound')
      throw Error('Ungültiger Einfahranschluss ' + portalId);
    return opposite(link.side);
  }
  const east =
    network?.stations?.[0]?.servicePortals?.east.entry ??
    (network ? networkLine(network, service) : serviceLines[service]).ends.east;
  return east === portalId ? 'west' : 'east';
}

export function manualExitPortal(n: Network, guide: Guide) {
  const direction = inboundDirection('passenger', guide.portal, n);
  return serviceExit(n, 'passenger', opposite(direction));
}
