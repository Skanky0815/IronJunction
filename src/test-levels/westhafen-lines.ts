import { PORTAL_ZONE } from '../simulation/world-portals';
import type { Network, Portal, TrackLine } from '../shared/types';

type LineRow = [
  id: string,
  name: string,
  edgeId: string,
  box: string,
  running: 'inbound' | 'outbound',
  neighbourId: string,
  homeSignal?: string,
];

const ROWS: LineRow[] = [
  [
    'west-in',
    'Strecke Großstadt · Einfahrgleis',
    'p2w',
    'Ww',
    'inbound',
    'grossstadt',
    'A',
  ],
  [
    'west-out',
    'Strecke Großstadt · Ausfahrgleis',
    'p1w',
    'Ww',
    'outbound',
    'grossstadt',
  ],
  [
    'east-in',
    'Strecke Falkenried · Einfahrgleis',
    'p1e',
    'Wo',
    'inbound',
    'falkenried',
    'B',
  ],
  [
    'east-out',
    'Strecke Falkenried · Ausfahrgleis',
    'p2e',
    'Wo',
    'outbound',
    'falkenried',
  ],
];

export function westhafenLines(): TrackLine[] {
  return ROWS.map(([id, name, edgeId, box, running, , homeSignal]) => ({
    id,
    name,
    interlockingId: box,
    running,
    edges: [edgeId],
    ...(homeSignal ? { homeSignal } : {}),
  }));
}

function outerEnd(n: Network, edgeId: string) {
  const distance = n.edges[edgeId].geometry.length;
  return { edgeId, distance, direction: 1 as const };
}

export function westhafenPortals(n: Network): Portal[] {
  return ROWS.map(([id, name, edgeId, , , neighbourId]) => ({
    id,
    name: `Streckenende ${name.replace('Strecke ', '')}`,
    position: outerEnd(n, edgeId),
    zone: PORTAL_ZONE,
    lineId: id,
    link: { kind: 'virtual', neighbourId },
  }));
}
