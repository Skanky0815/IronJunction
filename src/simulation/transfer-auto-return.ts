import type { Consist, GameState, TransferTrip } from '../shared/types';
import { manBrakesUpTo } from './brake-manning';
import { applyCommand } from './engine';
import { neighbourWait } from './industries';
import { providePickupWagons } from './transfer-pickup';
import { returnFormation, transferBrakeRule } from './transfer-formation';
import { returnReason } from './transfer-return';
import { dayOf, inServiceHours } from './service-day';
import { wagonsForNeed } from './transfer-wagon-need';
import { wagonClass } from './wagon-classes';
import { returnYardTime } from './transfer-time-forecast';
import { trainLabel } from './train-numbers';

function returnWagons(s: GameState, trip: TransferTrip, c: Consist) {
  const retained = c.vehicleIds.filter((id) => {
    const wagon = s.vehicles[id];
    const key = wagonClass(wagon.model)?.key ?? '';
    const order = s.orders.find((o) => o.vehicleId === id);
    return (
      ['pwg', 'bay243', 'pw', 'pw3', 'mffepw3'].includes(key) ||
      (wagon.kind === 'wagon' &&
        wagon.load > 0 &&
        order?.from === trip.neighbourId)
    );
  });
  const need = trip.draft?.need;
  if (!need) return retained;
  if (!neighbourWait(trip.neighbourId, s.time, s)) providePickupWagons(s, trip);
  const required = wagonsForNeed(s, trip, need);
  if (required.length < need.count) return null;
  return [...retained, ...required.filter((id) => !retained.includes(id))];
}

function waiting(trip: TransferTrip, c: Consist, reason: string) {
  trip.waitReason = reason;
  c.status = reason;
}

export function tryPlannedReturn(s: GameState, trip: TransferTrip, c: Consist) {
  const due = trip.draft?.returnDeparture;
  if (
    due == null ||
    dayOf(due) !== dayOf(s.time) ||
    !inServiceHours(s.time) ||
    s.time < (trip.nextPickupCheck ?? 0)
  )
    return;
  trip.nextPickupCheck = s.time + 30;
  const ids = returnWagons(s, trip, c);
  if (!ids)
    return waiting(
      trip,
      c,
      'Wartet auf die angeforderten Wagen für die Rückfahrt.',
    );
  const readyAt = (trip.arrivedAt ?? s.time) + returnYardTime(trip);
  if (s.time < readyAt) {
    trip.nextPickupCheck = Math.min(readyAt, trip.nextPickupCheck);
    return waiting(trip, c, 'Rangierarbeit für die Rückfahrt läuft.');
  }
  const reason = returnReason(s, trip, ids);
  if (reason) return waiting(trip, c, reason);
  offerReturn(s, trip, c, ids);
}

function offerReturn(
  s: GameState,
  trip: TransferTrip,
  c: Consist,
  ids: string[],
) {
  const fleet = [trip.locomotiveId, ...ids].map((id) => s.vehicles[id]);
  const brakemen =
    manBrakesUpTo(fleet, transferBrakeRule(s, trip.neighbourId, 'inbound')) ??
    [];
  const report = returnFormation(s, trip, ids, brakemen);
  if (report.violations.length)
    return waiting(
      trip,
      c,
      `${trainLabel(trip.train)} · Zugbildung für die Rückfahrt prüfen.`,
    );
  applyCommand(s, {
    type: 'returnTransfer',
    locomotiveId: trip.locomotiveId,
    wagonIds: ids,
    formation: {
      key: report.key,
      brakemen: report.brakemen,
      acceptViolations: false,
    },
  });
}
