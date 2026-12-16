import { transferCrewCost } from '../simulation/transfer-crew-cost';
import type { GameState, TransferTrip } from '../shared/types';
import { transferFormation } from '../simulation/transfer-formation';

export function validTransferFormation(s: GameState, trip: TransferTrip) {
  const f = trip.formation;
  if (
    !f ||
    typeof f.key !== 'string' ||
    !f.key.length ||
    f.key.length > 100000 ||
    typeof f.acceptViolations !== 'boolean' ||
    typeof f.settled !== 'boolean' ||
    !Array.isArray(f.brakemen) ||
    f.crewCost !== transferCrewCost(f.brakemen) ||
    new Set(f.brakemen).size !== f.brakemen.length ||
    f.brakemen.some(
      (id) => typeof id !== 'string' || !id.length || id.length > 200,
    ) ||
    f.settled !==
      (trip.phase !== 'ordered' &&
        !(trip.phase === 'returning' && trip.draft && !trip.returnDeparted))
  )
    return false;
  if (trip.phase !== 'ordered') return true;
  const c = s.consists.find((c) => c.id === trip.consistId);
  if (!c) return false;
  const report = transferFormation(s, c, trip.neighbourId, f.brakemen);
  return report.key !== f.key || !report.fine || f.acceptViolations;
}
