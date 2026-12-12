import { stationStopAhead } from './station-arrival';
import type {
  Consist,
  GameState,
  PassengerStop,
  PassengerTraffic,
} from '../shared/types';
import { book } from './ledger';
import { passengerTrack } from './passenger-crossings';
import { MISSED_STOP_PENALTY } from './prices';
import { driverCall, radio, voiced } from './radio';
import { platformStop } from './station-stops';
import { trainLabel } from './train-numbers';

const FROZEN = ['arriving', 'boarding', 'departing'];

export function plannedStop(s: GameState, p: PassengerTraffic): PassengerStop {
  const c = s.consists.find((c) => c.id === p.consistId)!;
  const marker =
    s.interlockingMode === 'manual' ? stationStopAhead(s, c) : undefined;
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
    voiced(driverCall(s, c), 'missed-stop', { track }),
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
