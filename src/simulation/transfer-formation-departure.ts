import { settleTransferFine } from './transfer-formation-notice';
import { settleTransferCrew } from './transfer-crew-cost';
import { wagonReason, routeReason } from './transfer-depart';
import type { Consist, GameState, TransferTrip } from '../shared/types';
import { applyCommand } from './engine';
import { emit } from './engine-events';
import { transferFormation } from './transfer-formation';

export const FORMATION_REVIEW_WAIT =
  'Zugbildung geändert. Übergabe anhalten und erneut prüfen.';

export function checkTransferFormation(
  s: GameState,
  trip: TransferTrip,
  c: Consist,
) {
  if (trip.train.category === 'Dg' && c.vehicleIds[0] !== trip.locomotiveId)
    return holdFormation(s, trip, c);
  const report = transferFormation(
    s,
    c,
    trip.neighbourId,
    trip.formation.brakemen,
  );
  if (wagonReason(s, c) || routeReason(s, c, trip.neighbourId))
    return holdFormation(s, trip, c);
  if (report.key === trip.formation.key) return true;
  if (!report.violations.length && report.crewCost <= trip.formation.crewCost) {
    trip.formation = {
      key: report.key,
      crewCost: report.crewCost,
      brakemen: report.brakemen,
      acceptViolations: false,
      settled: false,
    };
    trip.waitReason = '';
    return true;
  }
  return holdFormation(s, trip, c);
}

function holdFormation(s: GameState, trip: TransferTrip, c: Consist) {
  if (c.stopReason !== 'manual' && (c.journey || c.target !== null))
    applyCommand(s, { type: 'stop', consistId: c.id }, true);
  if (trip.waitReason !== FORMATION_REVIEW_WAIT) {
    trip.waitReason = FORMATION_REVIEW_WAIT;
    emit(s, FORMATION_REVIEW_WAIT, 'warning');
  }
  return false;
}

export function settleTransferFormation(
  s: GameState,
  trip: TransferTrip,
  c: Consist,
) {
  if (trip.formation.settled) return;
  const report = transferFormation(
    s,
    c,
    trip.neighbourId,
    trip.formation.brakemen,
  );
  if (
    report.key !== trip.formation.key ||
    (report.fine && !trip.formation.acceptViolations)
  )
    throw Error('Zugbildung vor Übergabe erneut prüfen.');
  settleTransferFine(s, trip, report);
  settleTransferCrew(s, trip, report.brakemen);
  trip.formation.settled = true;
}
