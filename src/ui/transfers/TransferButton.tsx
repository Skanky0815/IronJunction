import type { DistrictTrain } from '../../shared/district-freight';
import {
  depotTasks,
  districtDuty,
  returnNumber,
} from '../../simulation/district-duty';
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
  const duty = districtDuty(ctx.state, vehicle.id);
  if (duty)
    return (
      <DistrictButton
        ctx={ctx}
        vehicle={vehicle}
        consist={consist}
        duty={duty}
      />
    );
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

type DistrictProps = VehicleProps & { duty: DistrictTrain };
function DistrictButton({ ctx, vehicle, consist, duty }: DistrictProps) {
  const trip = openTrip(ctx.state, vehicle.id);

  if (duty.arrived === undefined || trip?.phase === 'departed') return null;
  const tasks = depotTasks(ctx.state, duty);
  if (tasks.length)
    return (
      <p role="status">
        Dg {returnNumber(ctx.state, duty)} · {tasks.join(' · ')}
      </p>
    );
  if (!trip && !transferStaged(ctx.state, consist))
    return (
      <p>
        Rückfahrt nach {duty.calls[0].name} · Zug auf einem Gütergleis bilden.
      </p>
    );
  return (
    <button
      className="primary full"
      onClick={() => openTransfer(ctx, vehicle.id)}
    >
      <ArrowLeftRight size={16} aria-hidden="true" />
      Dg {returnNumber(ctx.state, duty)} · Rückfahrt{' '}
      {trip ? 'öffnen' : 'vorbereiten'}
    </button>
  );
}
