import type {
  Network,
  Portal,
  ServiceId,
  TravelDirection,
} from '../../shared/types';
import type { Connection, StationLinks } from './rail-network';
export const PORTAL_ZONE = 220;

function portal(n: Network, c: Connection): Portal {
  const { line, edge, direction, neighbour } = c;
  const distance = direction === 1 ? n.edges[edge].geometry.length : 0;
  return {
    id: line.id,
    name: 'Streckenende ' + line.name.replace('Strecke ', ''),
    position: { edgeId: edge, distance, direction },
    zone: PORTAL_ZONE,
    lineId: line.id,
    link: { kind: 'virtual', neighbourId: neighbour },
  };
}

export function portalsFor(
  n: Network,
  { connections, portalOrder }: StationLinks,
) {
  const ordered = portalOrder
    ? portalOrder.map((key) => connections.find((c) => c.line.id === key)!)
    : connections;
  return ordered.map((c) => portal(n, c));
}

export function linesFor({ connections }: StationLinks) {
  return connections.map((c) => structuredClone(c.line));
}

export function connectionForService(
  links: StationLinks,
  target: { side: TravelDirection } | { neighbour: string },
  running: 'inbound' | 'outbound',
  service?: ServiceId,
) {
  const available = links.connections.filter(
    (c) =>
      ('side' in target
        ? c.side === target.side
        : c.neighbour === target.neighbour) &&
      (!c.line.running || c.line.running === running),
  );
  const named = service
    ? available.filter((c) => c.services?.includes(service))
    : [];
  const matches = named.length ? named : available.filter((c) => !c.services);
  if (matches.length > 1 && service)
    throw Error(
      'Mehrdeutiger Streckenanschluss für ' +
        service +
        ' · ' +
        ('side' in target ? target.side : target.neighbour) +
        ' · ' +
        running,
    );
  return matches.length === 1 ? matches[0] : undefined;
}

export function directionalPortals(links: StationLinks) {
  function pair(side: TravelDirection) {
    const entry = connectionForService(links, { side }, 'inbound')?.line.id;
    const exit = connectionForService(links, { side }, 'outbound')?.line.id;
    if (entry && exit) return { entry, exit };
  }
  const west = pair('west'),
    east = pair('east');
  if (west && east && (west.entry !== west.exit || east.entry !== east.exit))
    return { west, east };
}
