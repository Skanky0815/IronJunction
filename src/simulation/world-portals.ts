import type { Network, Portal } from '../shared/types';

export const PORTAL_ZONE = 220;

function outerEnd(network: Network, edgeId: string) {
  return {
    edgeId,
    distance: network.edges[edgeId].geometry.length,
    direction: 1 as const,
  };
}

export function buildPortals(network: Network): Portal[] {
  return [
    {
      id: 'west',
      name: 'Streckenende Westhafen',
      position: outerEnd(network, 'lead'),
      zone: PORTAL_ZONE,
      heading: 'west',
      lineId: 'west',
      link: { kind: 'virtual', neighbourId: 'westhafen' },
    },
    {
      id: 'east',
      name: 'Streckenende Lindenau',
      position: outerEnd(network, 'approachEast'),
      zone: PORTAL_ZONE,
      heading: 'east',
      lineId: 'east',
      link: { kind: 'virtual', neighbourId: 'lindenau' },
    },
  ];
}
