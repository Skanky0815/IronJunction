import type { GameState, TransferTrip } from '../shared/types';
import { neighbourYard } from './neighbour-yard-layout';

const entrances: Record<string, Record<string, string>> = {
  westhafen: { west: 'Ostkopf', Go: 'Ostkopf', Gw: 'Westkopf' },
  lindenau: { east: 'Westkopf' },
};

export function arrivalRoute(
  s: GameState,
  trip: TransferTrip,
  trackId: string,
) {
  const track = neighbourYard(trip.neighbourId).find((g) => g.id === trackId);
  const connected = s.network.portals.some(
    (p) =>
      p.id === trip.portalId &&
      p.link.kind === 'virtual' &&
      p.link.neighbourId === trip.neighbourId,
  );
  const head =
    entrances[trip.neighbourId]?.[trip.portalId] ??
    (connected ? 'Westkopf' : undefined);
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
  if (
    neighbourId === 'westhafen' &&
    [from, to].includes('K1') &&
    [from, to].includes('F1')
  )
    return ['SpH', 'Z1'];
  return start.via || end.via ? ['Westkopf', 'SpH'] : ['Westkopf'];
}

export function routeFree(
  s: GameState,
  neighbourId: string,
  sections: string[],
) {
  return !s.transfers.parkedWagons.some((w) => {
    if (w.neighbourId !== neighbourId) return false;
    if (w.track === 'Z1' && sections.includes('Z1')) return true;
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
