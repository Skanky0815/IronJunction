import type { Connection } from '../levels/network/rail-network';
import type { Network, Portal } from '../shared/types';
import { networkLevel } from '../levels/catalog';
export { PORTAL_ZONE } from '../levels/network/connections';
export function connectionFor(n: Network, p: Portal) {
  if (p.id === p.lineId) return lineConnection(n, p);
}
export function lineConnection(n: Network, p: Portal) {
  const link = p.link;
  if (link.kind !== 'virtual') return;
  return networkLevel(n)?.links.connections.find(
    (c) => c.line.id === p.lineId && c.neighbour === link.neighbourId,
  );
}

export function portalForConnection(n: Network, link: Connection) {
  const portals = n.portals.filter(
    (p) =>
      p.lineId === link.line.id &&
      p.link.kind === 'virtual' &&
      p.link.neighbourId === link.neighbour,
  );
  if (portals.length > 1)
    throw Error('Mehrdeutiges Portal für ' + link.line.id);
  return portals[0];
}
