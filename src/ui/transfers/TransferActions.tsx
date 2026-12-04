import type { AppCtx, VehicleProps } from '../app/derive';
import { neighbourStations } from '../../simulation/neighbour-stock';
import { ownVehicle } from '../../simulation/prices';
import { openTrip, transferReason } from '../../simulation/transfer-depart';
import { tripText } from './trip-text';

function TripStatus({
  ctx,
  locomotiveId,
}: {
  ctx: AppCtx;
  locomotiveId: string;
}) {
  const trip = openTrip(ctx.state, locomotiveId)!;
  return (
    <>
      <p role="status">{tripText(ctx.state, trip)}</p>
      {trip.phase === 'ordered' && (
        <button
          className="secondary"
          onClick={() => ctx.command({ type: 'cancelTransfer', locomotiveId })}
        >
          Übergabe abmelden
        </button>
      )}
    </>
  );
}

function DepartButtons({ ctx, consist }: Omit<VehicleProps, 'vehicle'>) {
  return (
    <div className="button-row">
      {neighbourStations(ctx.state.network).map((station) => {
        const reason = transferReason(ctx.state, consist, station.id);
        return (
          <button
            key={station.id}
            className="secondary"
            disabled={!!reason}
            title={reason ?? undefined}
            onClick={() =>
              ctx.command({
                type: 'departTransfer',
                consistId: consist.id,
                neighbourId: station.id,
              })
            }
          >
            Übergabe nach {station.name}
          </button>
        );
      })}
    </div>
  );
}

export function TransferActions({ ctx, vehicle, consist }: VehicleProps) {
  if (vehicle.kind !== 'locomotive' || !ownVehicle(vehicle)) return null;
  return (
    <section className="depot-service transfer-actions" aria-label="Übergabe">
      <div className="section-title">ÜBERGABE</div>
      {openTrip(ctx.state, vehicle.id) ? (
        <TripStatus ctx={ctx} locomotiveId={vehicle.id} />
      ) : (
        <DepartButtons ctx={ctx} consist={consist} />
      )}
    </section>
  );
}
