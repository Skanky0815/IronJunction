import type {
  Consist,
  GameState,
  Leg,
  PassengerStop,
  PassengerTraffic,
  StopMarker,
} from '../shared/types';
import { book } from './ledger';
import { passengerTrack } from './passenger-crossings';
import { MISSED_STOP_PENALTY } from './prices';
import { driverCall, radio } from './radio';
import { platformStop } from './station-stops';
import { locate } from './track';
import { trainLabel } from './train-numbers';

const FROZEN = ['arriving', 'boarding', 'departing'];

function routesAhead(s: GameState, c: Consist): Leg[] {
  const front = locate(s.network, c.path, c.head);
  const legs: Leg[] = [];
  const used = new Set<string>();
  let at: Leg = { edgeId: front.edgeId, direction: front.direction };
  for (;;) {
    const route = s.preparedRoutes.find(
      (r) =>
        !used.has(r.id) &&
        (!r.usedBy || r.usedBy === c.id) &&
        r.path[0]?.edgeId === at.edgeId &&
        r.path[0].direction === at.direction,
    );
    if (!route) return legs;
    used.add(route.id);
    legs.push(...route.path);
    at = route.path.at(-1)!;
  }
}

function firstStopMarker(s: GameState, legs: Leg[]): StopMarker | undefined {
  for (const leg of legs) {
    const marker = s.network.stopMarkers.find(
      (m) =>
        m.kind === 'stop' &&
        m.position.edgeId === leg.edgeId &&
        m.position.direction === leg.direction,
    );
    if (marker) return marker;
  }
}

export function plannedStop(s: GameState, p: PassengerTraffic): PassengerStop {
  const c = s.consists.find((c) => c.id === p.consistId)!;
  const marker = firstStopMarker(s, routesAhead(s, c));
  if (!marker) {
    const direction = p.direction === 'westbound' ? -1 : 1;
    const stop = platformStop(s.network, direction, passengerTrack(s, p));
    return { ...stop, platform: true };
  }
  const { edgeId, distance } = marker.position;
  return { edgeId, distance, platform: !!marker.platform };
}

export function passengerStop(s: GameState, p: PassengerTraffic) {
  return p.stop && FROZEN.includes(p.phase) ? p.stop : plannedStop(s, p);
}

export function retarget(c: Consist, stop: PassengerStop) {
  const j = c.journey;
  if (
    c.target === null &&
    j &&
    (j.edgeId !== stop.edgeId || j.distance !== stop.distance)
  )
    delete c.journey;
}

export function missStop(s: GameState, p: PassengerTraffic, c: Consist) {
  const track = s.network.edges[p.stop!.edgeId]?.name ?? p.stop!.edgeId;
  const train = trainLabel(c.train) || 'Personenzug';
  radio(
    s,
    driverCall(s, c),
    `Kein Bahnsteig an ${track}, planmäßiger Halt entfällt.`,
    'warning',
  );
  book(
    s,
    'Strafen',
    -MISSED_STOP_PENALTY,
    `${train} · Halt verfehlt`,
    `halt:${c.id}:${p.visit}`,
  );
}
