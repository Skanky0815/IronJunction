import { signalName } from '../shared/signal-labels';
import { switchLabel } from '../shared/switch-labels';
import type { GameState, Network, RouteReservation } from '../shared/types';
import type { TrackBlock } from './blocks';

function shortNumber(number: string) {
  return number.replace(/^K\.P\.E\.V\.\s*/, '');
}
export function consistLabel(s: GameState, consistId: string) {
  const c = s.consists.find((c) => c.id === consistId);
  if (!c || !c.vehicleIds.length) return consistId;
  const vehicles = c.vehicleIds.map((id) => s.vehicles[id]);
  const lead = vehicles.find((v) => v.kind === 'locomotive') ?? vehicles[0];
  const others = vehicles.length - 1;
  return others > 0
    ? `${shortNumber(lead.number)} + ${others} ${others === 1 ? 'Fahrzeug' : 'Fahrzeuge'}`
    : shortNumber(lead.number);
}
export function routeLabel(s: GameState, r: RouteReservation) {
  const prepared = s.preparedRoutes.find((p) => p.reservation === r);
  if (prepared)
    return `${r.id} (Signal ${signalName(s.network, prepared.signalId)} → ${s.network.edges[prepared.edgeId].name}${prepared.usedBy ? ', befahren' : ''})`;
  return `${r.id} (${consistLabel(s, r.consistId)})`;
}
export function occupantsLabel(s: GameState, consistIds: string[]) {
  return [...new Set(consistIds)].map((id) => consistLabel(s, id)).join(', ');
}
const SHORT_TRACKS: Record<string, string> = {
  g0: 'Gl1',
  g1: 'Gl2',
  g2: 'Gl3',
  g3: 'Gl4',
  g4: 'Gl5',
  lead: 'Strecke W',
  approachEast: 'Strecke O',
  east: 'Strecke O',
  west: 'Zufahrt W',
  de: 'Zufahrt O',
  ab: 'Harfe W1',
  ab2: 'Harfe W2',
  cd2: 'Harfe O1',
  cd: 'Harfe O2',
  ef: 'Nordweiche',
  bwLead: 'Bw',
  g2w: 'Gl3 W',
  ekwLead: 'EKW',
  ekwSlip: 'EKW',
  g1x: 'Zufahrt W',
  shed: 'Schuppen',
  coal: 'Kohle',
  saw: 'Säge',
  mine: 'Werk',
};
export function blockShortLabel(
  network: Network,
  block: TrackBlock,
  blocks: TrackBlock[],
) {
  if (block.kind === 'switch')
    return switchLabel(network, block.id.replace(/^block-/, ''));
  const main = block.ranges.reduce((a, b) =>
    b.high - b.low > a.high - a.low ? b : a,
  ).edgeId;
  const base = SHORT_TRACKS[main] ?? network.edges[main].name.split(' · ')[0];
  const shared = blocks.filter(
    (b) =>
      b.kind === 'track' &&
      b !== block &&
      b.ranges.some((r) => r.edgeId === main),
  );
  return shared.length && block.signalIds.length
    ? `${base} ${block.signalIds.map((id) => signalName(network, id)).join('/')}`
    : base;
}
