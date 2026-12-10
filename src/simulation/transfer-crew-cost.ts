import type { GameState, TransferTrip } from '../shared/types';
import { book } from './ledger';
import { trainLabel } from './train-numbers';

export const TRANSFER_BRAKEMAN_COST = 5;
export const transferCrewCost = (brakemen: string[]) =>
  brakemen.length * TRANSFER_BRAKEMAN_COST;

export function settleTransferCrew(
  s: GameState,
  trip: TransferTrip,
  brakemen: string[],
) {
  const cost = transferCrewCost(brakemen);
  if (cost > 0)
    book(
      s,
      'Personal',
      -cost,
      `${trainLabel(trip.train)} · ${brakemen.length} Bremser × ${TRANSFER_BRAKEMAN_COST} M`,
      `bremser:${trip.id}:${trip.train.number}`,
    );
}
