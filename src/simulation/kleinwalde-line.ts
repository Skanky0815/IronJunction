import type { GameState, Network } from '../shared/types';
import { locate } from './track';
import { PORTAL_ZONE } from './world-portals';

export const KW_LINE = 'kw-lindenau';

export function kleinwaldeLine(n: Network) {
  n.lines = [
    {
      id: KW_LINE,
      name: 'Strecke Lindenau',
      homeSignal: 'A',
      interlockingId: 'Kwf',
      edges: ['line'],
    },
  ];
  n.portals = [
    {
      id: KW_LINE,
      lineId: KW_LINE,
      name: 'Streckenende Lindenau',
      position: { edgeId: 'line', distance: 0, direction: -1 },
      zone: PORTAL_ZONE,
      link: { kind: 'virtual', neighbourId: 'lindenau' },
    },
  ];
}

export function kleinwaldeDeparture(s: GameState) {
  const c = s.consists.find((c) => c.vehicleIds.includes('t11-01'));
  if (!c || c.offstage || c.movementMode !== 'train') return [];
  const p = locate(s.network, c.path, c.head);
  if (p.edgeId !== 'platform' || p.direction !== -1) return [];
  return [{ lineId: KW_LINE, consistId: c.id, visit: 1 }];
}
