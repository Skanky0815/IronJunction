import { openTrip } from '../../simulation/transfer-depart';
import { ReturnPlan } from './ReturnForm';
import { TransferConsist } from './TransferConsist';
import type { AppCtx } from '../app/derive';
import { TransferActions } from './TransferActions';

export function TransferDeparture({ ctx }: { ctx: AppCtx }) {
  const id = ctx.ui.panels.transferLocomotiveId;
  const vehicle = id ? ctx.state.vehicles[id] : undefined;
  const consist =
    vehicle &&
    ctx.state.consists.find((c) => c.vehicleIds.includes(vehicle.id));
  if (!vehicle || !consist)
    return <p>Der ausgewählte Zug ist nicht mehr verfügbar.</p>;
  const trip = openTrip(ctx.state, vehicle.id);
  return (
    <section aria-label={`Übergabe ${vehicle.number}`}>
      {trip?.phase === 'arrived' ? (
        <ReturnPlan key={trip.id} {...{ ctx, vehicle, consist, trip }} />
      ) : (
        <>
          <TransferConsist {...{ ctx, vehicle, consist }} />
          <TransferActions key={vehicle.id} {...{ ctx, vehicle, consist }} />
        </>
      )}
    </section>
  );
}
