import { useState } from 'react';
import type { AppCtx, VehicleProps } from '../app/derive';
import type { TransferTrip } from '../../shared/types';
import { FormationReview } from './FormationReview';
import { neighbourStations } from '../../simulation/neighbour-stock';
import { openTrip } from '../../simulation/transfer-depart';
import { tripText } from './trip-text';
import { CoalPurchase } from './CoalPurchase';
import { ReturnForm } from './ReturnForm';

type TripProps = { ctx: AppCtx; trip: TransferTrip; review: () => void };
function TripStatus({ ctx, trip, review }: TripProps) {
  return (
    <>
      <p role="status">{tripText(ctx.state, trip)}</p>
      {trip.phase === 'ordered' && (
        <div className="button-row">
          <button className="secondary" onClick={review}>
            Zugbildung erneut prüfen
          </button>
          <button
            className="danger transfer-cancel"
            onClick={() => cancel(ctx, trip)}
          >
            Übergabe abmelden
          </button>
        </div>
      )}
      {trip.phase === 'arrived' && <CoalPurchase ctx={ctx} trip={trip} />}
      {trip.phase === 'arrived' && <ReturnForm ctx={ctx} trip={trip} />}
    </>
  );
}

type DestinationProps = {
  ctx: AppCtx;
  value: string;
  change: (id: string) => void;
};
function DestinationChoice({ ctx, value, change }: DestinationProps) {
  return (
    <fieldset className="transfer-destination">
      <legend>Zielbahnhof</legend>
      {neighbourStations(ctx.state.network).map((station) => (
        <label
          key={station.id}
          className={value === station.id ? 'is-selected' : undefined}
        >
          <input
            type="radio"
            name="transfer-destination"
            aria-label={station.name}
            value={station.id}
            checked={value === station.id}
            onChange={() => change(station.id)}
          />
          {station.name}
        </label>
      ))}
    </fieldset>
  );
}

export function TransferActions({ ctx, vehicle, consist }: VehicleProps) {
  const { trip, destination, setDestination } = useDestination(ctx, vehicle.id);
  const [review, setReview] = useState(false);
  const neighbourId = trip?.neighbourId ?? destination;
  return (
    <section className="transfer-actions" aria-label="Übergabeprüfung">
      {trip && !review ? (
        <TripStatus ctx={ctx} trip={trip} review={() => setReview(true)} />
      ) : (
        <>
          {!trip && (
            <DestinationChoice
              ctx={ctx}
              value={destination}
              change={setDestination}
            />
          )}
          {neighbourId && (
            <FormationReview
              ctx={ctx}
              consist={consist}
              neighbourId={neighbourId}
              onClose={() => ctx.ui.panels.setServiceDialog(null)}
            />
          )}
        </>
      )}
    </section>
  );
}

function cancel(ctx: AppCtx, trip: TransferTrip) {
  ctx.command({ type: 'cancelTransfer', locomotiveId: trip.locomotiveId });
  ctx.ui.panels.setServiceDialog(null);
}

function useDestination(ctx: AppCtx, locomotiveId: string) {
  const trip = openTrip(ctx.state, locomotiveId);
  const [destination, setDestination] = useState(
    () => neighbourStations(ctx.state.network)[0]?.id ?? '',
  );
  return { trip, destination, setDestination };
}
