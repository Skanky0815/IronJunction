import { ArrowLeftRight } from 'lucide-react';
import type { VehicleProps } from '../app/derive';
import { ownVehicle } from '../../simulation/prices';
import { openTrip, transferReason } from '../../simulation/transfer-depart';
import { neighbourStations } from '../../simulation/neighbour-stock';
import { transferStaged } from '../../simulation/transfer-staging';
import { openTransfer } from './open-transfer';

export function TransferButton({ ctx, vehicle, consist }: VehicleProps) {
  if (vehicle.kind !== 'locomotive' || !ownVehicle(vehicle)) return null;
  const trip = openTrip(ctx.state, vehicle.id);
  if (!trip && !transferStaged(ctx.state, consist)) return null;
  const stations = neighbourStations(ctx.state.network);
  const station = stations.find((x) => x.id === vehicle.loan) ?? stations[0];
  if (!station) return null;
  const reason = trip ? null : transferReason(ctx.state, consist, station.id);
  return (
    <button
      className="primary full"
      disabled={!!reason}
      title={reason ?? undefined}
      onClick={() => openTransfer(ctx, vehicle.id)}
    >
      <ArrowLeftRight size={16} aria-hidden="true" />
      {trip ? 'Übergabe öffnen' : 'Übergabe vorbereiten'}
    </button>
  );
}
