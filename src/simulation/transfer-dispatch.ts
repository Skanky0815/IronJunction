import { blockConflict } from './block-form-a';
import { transferTrackChoice } from './neighbour-yard';
import { matchesWagonNote, wagonNote } from './transfer-wagon-note';
import { departures } from './service-dispatch';
import { locate, routeTo } from './track';
import type {
  Consist,
  GameState,
  TransferTrip,
  Leg,
  RouteReservation,
  LineBlockState,
} from '../shared/types';
import { lineStatus } from './line-blocks';
import { voiceText } from '../shared/voice-lines';
import { checkTransferFormation } from './transfer-formation-departure';
import {
  acceptTrain,
  neighbourOf,
  neighbourRefusal,
  orderedDepartures,
} from './neighbours';
import { dispatcherCall, radio, voiced } from './radio';
import { trainLabel } from './train-numbers';
import { lineOfPortal, virtualConflict } from './virtual-line-dispatch';

export function offeredRouteOwner(
  s: GameState,
  line: LineBlockState,
  r: RouteReservation,
  path?: Leg[],
) {
  if (
    !path ||
    !line.accepted.length ||
    s.interlockingMode !== 'manual' ||
    s.consists.some((c) => c.id === r.consistId)
  )
    return r.consistId;
  const start = locate(s.network, path, r.start);
  const match = [
    ...orderedDepartures(s, line.id),
    ...departures(s, line.id),
  ].find((t) => {
    if (!line.accepted.includes(t.consistId)) return false;
    const c = s.consists.find((c) => c.id === t.consistId);
    if (!c || c.offstage) return false;
    const front = locate(s.network, c.path, c.head);
    const approach = routeTo(s.network, front, start.edgeId, start.distance);
    return approach?.legs.at(-1)?.direction === start.direction;
  });
  return match?.consistId ?? r.consistId;
}

function dispatchHold(s: GameState, trip: TransferTrip) {
  const line = lineOfPortal(s, trip.portalId);
  const name = neighbourOf(s.network, line.id).name;
  const c = s.consists.find((other) => other.id === trip.consistId);
  if (c && trip.note && !matchesWagonNote(s, trip, c)) return CHANGED_NOTE;
  if (!line.accepted.includes(trip.consistId))
    return trip.offered
      ? `Wartet auf Zusage aus ${name}.`
      : `Im Stellwerk bei ${name} anfragen.`;
  const conflict = blockConflict(line, 'outbound', trip.consistId);
  if (conflict) return conflict;
  if (s.interlockingMode === 'manual' && !line.block)
    return `${name} hat zugesagt. Ausfahrterlaubnis anfragen.`;
  return virtualConflict(s, line, 'outbound', trip.consistId);
}

export function transferHold(s: GameState, consistId: string) {
  const trip = s.transfers.trips.find(
    (t) => t.phase === 'ordered' && t.consistId === consistId,
  );
  return trip && (s.interlockingMode === 'manual' || trip.draft || trip.link)
    ? dispatchHold(s, trip)
    : null;
}

function response(s: GameState, trip: TransferTrip, line: LineBlockState) {
  if (neighbourRefusal(s, line, trip.consistId)) return 'station-full';
  if (
    line.trains.length ||
    virtualConflict(s, line, 'outbound', trip.consistId)
  )
    return 'line-busy';
  const status = lineStatus(s, line.id);
  if (status.consistIds.some((id) => id !== trip.consistId)) return 'line-busy';
  if (status.routeIds.length && line.direction !== 'outbound')
    return 'line-busy';
  if (
    s.reservations.some(
      (r) => status.routeIds.includes(r.id) && r.consistId !== trip.consistId,
    )
  )
    return 'line-busy';
  return 'train-accepted';
}

function requestPlace(s: GameState, trip: TransferTrip, c: Consist) {
  const line = lineOfPortal(s, trip.portalId);
  if (!trip.offered || line.accepted.includes(c.id)) return null;
  if (trip.link && !trip.link.accepted) return trip.link.wait;
  if (trip.note && !matchesWagonNote(s, trip, c)) return CHANGED_NOTE;
  if (trip.note) return requestTrackPlace(s, trip, line, c);
  const result = response(s, trip, line);
  const neighbour = neighbourOf(s.network, line.id).name;
  const reason =
    result === 'station-full'
      ? `${neighbour}: alle Gleise belegt.`
      : result === 'line-busy'
        ? `Strecke nach ${neighbour} noch belegt oder gesperrt.`
        : null;
  if (reason && reason === trip.waitReason) return reason;
  if (!reason) acceptTrain(s, line, c.id);
  const call = voiced(dispatcherCall(s, trip.neighbourId, c), result, {
    neighbour,
    train: trainLabel(trip.train),
  });
  radio(
    s,
    call,
    voiceText(call.line, call.speaker, 'standard')!,
    reason ? 'info' : 'success',
  );
  return reason;
}

const CHANGED_NOTE =
  'Güterwagenzettel geändert. Übergabe abmelden und erneut anbieten.';

function requestTrackPlace(
  s: GameState,
  trip: TransferTrip,
  line: LineBlockState,
  c: Consist,
) {
  const choice = transferTrackChoice(s, trip, c);
  const station = neighbourOf(s.network, line.id).name;
  if (choice === 'no-set-out-track')
    return `${station}: Kein Platz zum Absetzen.`;
  if (choice === 'no-receiving-track')
    return `${station}: Kein freies Aufnahmegleis für diesen Zug.`;
  trip.tracks = choice;
  const message = acceptTrain(s, line, c.id);
  if (message)
    radio(
      s,
      dispatcherCall(s, trip.neighbourId, c),
      `${message} Aufnahme ${choice.receiving}${choice.setOut ? ` · Absetzen ${choice.setOut}` : ''}.`,
      'success',
    );
  return null;
}

export function offerTransfer(s: GameState, tripId: string) {
  const trip = s.transfers.trips.find(
    (t) => t.id === tripId && t.phase === 'ordered',
  );
  if (s.interlockingMode !== 'manual' && !trip?.link)
    throw Error('Die Automatik übernimmt die Zugmeldung.');
  if (!trip) throw Error('Diese Fahrt ist nicht mehr angemeldet.');
  const c = s.consists.find((c) => c.id === trip.consistId);
  if (
    !c ||
    c.offstage ||
    trip.offered ||
    lineOfPortal(s, trip.portalId).accepted.includes(c.id)
  )
    throw Error('Die Fahrt kann nicht erneut angeboten werden.');
  if (!checkTransferFormation(s, trip, c)) return;
  if (trip.draft) trip.note = wagonNote(s, c, trip.neighbourId);
  trip.offered = true;
  dispatchTransfer(s, trip, c);
}

export function dispatchTransfer(s: GameState, trip: TransferTrip, c: Consist) {
  const reason =
    trip.note && !matchesWagonNote(s, trip, c)
      ? CHANGED_NOTE
      : s.interlockingMode === 'manual' || trip.draft || trip.link
        ? (requestPlace(s, trip, c) ?? dispatchHold(s, trip))
        : null;
  if (reason || (trip.waitReason && c.status === trip.waitReason))
    c.status = reason ?? 'Fahrauftrag erteilt';
  trip.waitReason = reason ?? '';
  return !reason;
}
