import { signalName } from '../shared/signal-labels';
import type { Consist, GameState, TransferTrip } from '../shared/types';
import { driverCall, radio, voiced } from './radio';
import { cancelReservation } from './signalling';
import { recordArrival } from './timetable';

function rescueTripOf(s: GameState, c: Consist) {
  return s.transfers.trips.find(
    (t) => t.consistId === c.id && s.vehicles[t.locomotiveId].loan,
  );
}

export function rescueWaits(s: GameState, c: Consist, id: string) {
  return (
    !!s.vehicles[id]?.loan &&
    !c.offstage &&
    !c.speed &&
    c.target === null &&
    rescueTripOf(s, c)?.phase === 'entering'
  );
}

export function acceptRescue(s: GameState, c: Consist) {
  recordArrival(s, 'freight', c);
  cancelReservation(s, c);
  s.transfers.trips = s.transfers.trips.filter((t) => t.consistId !== c.id);
  delete c.train;
  delete c.journey;
  delete c.signalWait;
  delete c.plan;
  c.movementMode = 'shunt';
  c.status = 'Abschlepplok bereit';
}

export function blockedRescue(s: GameState, trip: TransferTrip, c: Consist) {
  if (!s.vehicles[trip.locomotiveId].loan || !c.journey) return false;
  delete c.journey;
  delete c.signalWait;
  delete c.plan;
  return true;
}

export function handOverAtSignal(
  s: GameState,
  trip: TransferTrip,
  c: Consist,
  signalId: string,
) {
  if (!s.vehicles[trip.locomotiveId].loan) return false;
  const signal = signalName(s.network, signalId);
  const call = voiced(driverCall(s, c), 'transfer-signal', { signal });
  acceptRescue(s, c);
  radio(
    s,
    call,
    `Stehe vor Signal ${signal} und warte auf deine Anweisungen.`,
    'success',
  );
  return true;
}
