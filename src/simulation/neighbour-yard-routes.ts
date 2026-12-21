import type { GameState, TransferTrip } from '../shared/types';
import { neighbourYard } from './neighbour-yard-layout';

import { virtualYard } from '../levels/network/virtual-yards';
import { connectionFor } from './world-portals';
export function arrivalRoute(
  s: GameState,
  trip: TransferTrip,
  trackId: string,
) {
  const track = neighbourYard(trip.neighbourId).find((g) => g.id === trackId);
  const yard = virtualYard(trip.neighbourId);
  const portal = s.network.portals.find((p) => p.id === trip.portalId);
  const link = portal && connectionFor(s.network, portal);
  const head = portal
    ? link?.neighbour === trip.neighbourId
      ? (link.entrance ?? yard?.head)
      : undefined
    : yard?.entrances?.[trip.portalId];
  return track?.roles.includes('receive') && head
    ? routeFree(s, trip.neighbourId, [head])
    : false;
}

export function shuntRoute(neighbourId: string, from: string, to: string) {
  const layout = neighbourYard(neighbourId);
  const start = layout.find((g) => g.id === from);
  const end = layout.find((g) => g.id === to);
  if (!start || !end) return null;
  if (from === to) return [];
  const yard = virtualYard(neighbourId)!;
  const route = yard.routes?.find(
    (r) => (r.from === from && r.to === to) || (r.from === to && r.to === from),
  );
  if (route) return [...route.sections];
  return [
    ...new Set([
      yard.head,
      ...(start.via ? [start.via] : []),
      ...(end.via ? [end.via] : []),
    ]),
  ];
}
export function routeFree(
  s: GameState,
  neighbourId: string,
  sections: string[],
) {
  return !s.transfers.parkedWagons.some((w) => {
    if (w.neighbourId !== neighbourId) return false;
    if (sections.includes(w.track)) return true;
    if (!w.move) return false;
    const locked = shuntRoute(neighbourId, w.track, w.move.to);
    return locked?.some((part) => sections.includes(part));
  });
}

export function yardRouteFree(
  s: GameState,
  neighbourId: string,
  from: string,
  to: string,
) {
  const sections = shuntRoute(neighbourId, from, to);
  return !!sections && routeFree(s, neighbourId, sections);
}
